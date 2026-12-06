import { copyFile, mkdir, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';

const name = 'animal-island-html';
const repo = new URL('../', import.meta.url);
const sourceFolder = 'skills/' + name;
const source = (file) => new URL(file, repo);
const projectJson = async (name) => JSON.parse(await readFile(source('design-kit/project/' + name), 'utf8'));

async function bundle() {
    const [design, index, tokens] = await Promise.all([
        readFile(source('DESIGN.md'), 'utf8'),
        projectJson('design-system.json'),
        projectJson('tokens.json'),
    ]);
    const runtimePaths = [
        'render.mjs',
        'website.css',
        'slides.css',
        'slides.js',
        'examples/website.json',
        'examples/slides.json',
        'project/design-system.json',
        'project/tokens.json',
        'project/OFL-Nunito.txt',
        'project/components/bundle.css',
        'project/assets/Illustrations/MIT.txt',
        'project/assets/Illustrations/README.md',
        ...tokens.type.fonts.map(({ file }) => 'project/' + file),
        ...Object.values(index.assetGroups.Illustrations.files).map(
            ({ blob, name }) => 'project/_blobs/' + blob + extname(name)
        ),
    ];
    const ref = tokens.meta.ref.split('@').at(-1);
    const upstream = 'https://github.com/' + tokens.meta.repo + '/blob/' + ref + '/';
    const reference = design
        .replaceAll('(./design-kit/', '(../assets/design-kit/')
        .replaceAll('(./docs/', '(' + upstream + 'docs/')
        .replaceAll('(./skills/', '(' + upstream + 'skills/')
        .replace(' · [元件資料夾](../assets/design-kit/project/components/)', '')
        .replace('共用 HTML 元件樣式與預覽', '共用 HTML 元件樣式');
    return new Map([
        ['SKILL.md', source(sourceFolder + '/SKILL.md')],
        ['agents/openai.yaml', source(sourceFolder + '/agents/openai.yaml')],
        ['references/DESIGN.md', reference],
        ...runtimePaths.map((path) => ['assets/design-kit/' + path, source('design-kit/' + path)]),
    ]);
}

async function install() {
    const [, , directory, ...extraArgs] = process.argv;
    if (extraArgs.length) throw new Error('用法：node design-kit/install-skill.mjs [Codex skills 資料夾]');
    const requested = resolve(directory ?? join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills'));
    await mkdir(requested, { recursive: true });
    const skills = await realpath(requested);
    const destination = join(skills, name);
    const files = await bundle();
    const existing = await stat(destination).then(
        () => true,
        (error) => {
            if (error.code === 'ENOENT') return false;
            throw error;
        }
    );

    if (existing) {
        for (const [path, contents] of files) {
            const current = await readFile(join(destination, path)).catch((error) => {
                if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
                throw error;
            });
            const expected = contents instanceof URL ? await readFile(contents) : Buffer.from(contents);
            if (!current?.equals(expected)) {
                throw new Error('已有不同的 Skill：' + destination + '。請指定另一個 skills 資料夾來安裝此版本。');
            }
        }
        console.log(join(destination, 'SKILL.md'));
        return;
    }

    const temporary = await mkdtemp(join(skills, '.' + name + '-'));
    if (dirname(temporary) !== skills) throw new Error('暫存位置超出 skills 資料夾');
    try {
        for (const [path, contents] of files) {
            const target = resolve(temporary, path);
            if (!target.startsWith(temporary + sep)) throw new Error('封裝路徑超出暫存位置：' + path);
            await mkdir(dirname(target), { recursive: true });
            if (contents instanceof URL) await copyFile(contents, target);
            else await writeFile(target, contents, 'utf8');
        }
        await rename(temporary, destination);
    } catch (error) {
        await rm(temporary, { recursive: true, force: true });
        throw error;
    }
    console.log(join(destination, 'SKILL.md'));
}

install().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
