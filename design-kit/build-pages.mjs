import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenStyles } from './render.mjs';

const local = (path) => new URL(path, import.meta.url);
const readText = (path) => readFile(local(path), 'utf8');
const output = resolve('dist/pages');
const [template, shared, portal, rawTokens, rawIndex] = await Promise.all([
    readText('pages/index.html'),
    readText('project/components/bundle.css'),
    readText('pages/portal.css'),
    readText('project/tokens.json'),
    readText('project/design-system.json'),
]);
const assets = JSON.parse(rawIndex).assetGroups.Illustrations.files;
const artwork = assets['21-owl-library.svg'];
const styles = [await tokenStyles(JSON.parse(rawTokens)), shared, portal].join('\n');

await mkdir(output, { recursive: true });
await Promise.all([
    writeFile(
        resolve(output, 'index.html'),
        template.replace('/* shared styles */', () => styles),
        'utf8'
    ),
    copyFile(local('project/_blobs/' + artwork.blob + '.svg'), resolve(output, 'artwork.svg')),
    copyFile(local('project/assets/Illustrations/MIT.txt'), resolve(output, 'MIT.txt')),
    copyFile(local('project/OFL-Nunito.txt'), resolve(output, 'OFL-Nunito.txt')),
]);

for (const [mode, file] of [
    ['website', 'website.html'],
    ['slides', 'slides.html'],
]) {
    execFileSync(
        process.execPath,
        [
            fileURLToPath(local('render.mjs')),
            mode,
            fileURLToPath(local('examples/' + mode + '.json')),
            resolve(output, file),
        ],
        { stdio: 'inherit' }
    );
}
