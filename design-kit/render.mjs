import { readFileSync, realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const [mode, inputPath, outputPath, ...extraArgs] = process.argv.slice(2);
const local = (path) => new URL(path, import.meta.url);
const readText = (path) => readFile(local(path), 'utf8');
const parseJson = (source) => JSON.parse(source.replace(/^\uFEFF/, ''));
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);
const imageTypes = {
    '.avif': 'image/avif',
    '.gif': 'image/gif',
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
};
const uiText = {
    zh: {
        skip: '跳至主要內容',
        menu: '頁面導覽',
        top: '回到頁首 ↑',
        deck: '投影片導覽',
        previous: '上一頁',
        next: '下一頁',
    },
    en: {
        skip: 'Skip to content',
        menu: 'Page navigation',
        top: 'Back to top ↑',
        deck: 'Slide navigation',
        previous: 'Previous',
        next: 'Next',
    },
};

function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(field + ' 必須是非空白字串');
    return escape(value.trim());
}

function optionalText(value, field) {
    return value == null ? '' : requiredText(value, field);
}

function entries(value, field) {
    if (!Array.isArray(value) || !value.length) throw new Error(field + ' 至少要有一筆資料');
    return value;
}

function link(action, anchors) {
    if (!action) return '';
    const { href } = action;
    if (!anchors.has(href) && !(typeof href === 'string' && /^https?:\/\//i.test(href) && URL.canParse(href))) {
        throw new Error('action.href 須為已存在的章節錨點或有效的 HTTP(S) 網址');
    }
    return (
        '<a class="ai-button ai-button--main" href="' +
        escape(href) +
        '">' +
        requiredText(action.label, 'action.label') +
        '</a>'
    );
}

function paragraph(value, field) {
    return value == null ? '' : '<p class="ai-copy">' + requiredText(value, field) + '</p>';
}

function ribbon(value, field) {
    return value == null ? '' : '<span class="ai-ribbon">' + requiredText(value, field) + '</span>';
}

function tone(value, index) {
    const tones = ['paper', 'mint', 'yellow', 'sand'];
    if (value == null) return tones[index % tones.length];
    if (!tones.includes(value)) throw new Error('tone 須為 ' + tones.join('、'));
    return value;
}

function userImage(folder, file) {
    if (typeof file !== 'string' || !file || isAbsolute(file) || /^[a-z]:/i.test(file)) {
        throw new Error('image.file 須為相對於內容 JSON 的圖片路徑');
    }
    const candidate = resolve(folder, file);
    const inside = (path) => {
        const rel = relative(folder, path);
        return rel && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
    };
    if (!inside(candidate)) throw new Error('image.file 須位於內容 JSON 的資料夾中');
    const filePath = realpathSync(candidate);
    if (!inside(filePath)) throw new Error('image.file 須位於內容 JSON 的資料夾中');
    const type = imageTypes[extname(filePath).toLowerCase()];
    if (!type) throw new Error('image.file 須為 AVIF、GIF、JPEG、PNG、SVG 或 WebP');
    return { filePath, type };
}

async function main() {
    if (
        !['website', 'slides'].includes(mode) ||
        !inputPath ||
        !outputPath ||
        extname(outputPath).toLowerCase() !== '.html' ||
        extraArgs.length
    ) {
        throw new Error('用法：node design-kit/render.mjs <website|slides> <內容.json> <輸出.html>');
    }
    const [content, tokens, index, base, layout] = await Promise.all([
        readFile(inputPath, 'utf8').then(parseJson),
        readText('project/tokens.json').then(parseJson),
        readText('project/design-system.json').then(parseJson),
        readText('project/components/bundle.css'),
        readText(mode + '.css'),
    ]);
    const illustrations = index.assetGroups.Illustrations.files;
    const inputFolder = realpathSync(dirname(resolve(inputPath)));
    const images = new Map();
    let usesIslandArt = false;
    const figure = (item) => {
        if (!item) return '';
        if (typeof item.alt !== 'string') throw new Error('image.alt 須提供文字或空字串');
        if ((item.asset == null) === (item.file == null)) throw new Error('image 須選擇 asset 或 file 其中一項');
        let source;
        if (item.file != null) {
            source = userImage(inputFolder, item.file);
        } else {
            if (!Object.hasOwn(illustrations, item.asset)) {
                throw new Error('image.asset 須是插畫庫檔名：' + Object.keys(illustrations).join('、'));
            }
            const record = illustrations[item.asset];
            source = { filePath: local('project/_blobs/' + record.blob + extname(record.name)), type: record.type };
            usesIslandArt = true;
        }
        const key = String(source.filePath);
        if (!images.has(key)) {
            const bytes = readFileSync(source.filePath);
            images.set(key, 'data:' + source.type + ';base64,' + bytes.toString('base64'));
        }
        return (
            '<figure class="ai-figure"><img src="' +
            images.get(key) +
            '" alt="' +
            escape(item.alt) +
            '" width="960" height="600" decoding="async"></figure>'
        );
    };

    const title = requiredText(content.title, 'title');
    const lang = Intl.getCanonicalLocales(content.lang ?? 'zh-Hant')[0];
    const ui = uiText[lang?.split('-')[0]];
    if (!ui) throw new Error('lang 須使用中文或英文語言標籤，例如 zh-Hant 或 en');
    const body = mode === 'website' ? website(content, figure, ui) : slides(content, figure, ui);
    const styles = await tokenStyles(tokens);
    const script = mode === 'slides' ? '<script>\n' + (await readText('slides.js')) + '</script>' : '';
    const licenses = [await readText('project/OFL-Nunito.txt')];
    if (usesIslandArt) licenses.push(await readText('project/assets/Illustrations/MIT.txt'));
    const html =
        '<!doctype html>\n<html lang="' +
        lang +
        '">\n<head>\n<meta charset="utf-8">\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' +
        title +
        '</title>\n<!--\n' +
        licenses.join('\n\n') +
        '\n-->\n<style>\n' +
        styles +
        '\n' +
        base +
        '\n' +
        layout +
        '\n</style>\n</head>\n<body class="ai-document">\n' +
        body +
        '\n' +
        script +
        '\n</body>\n</html>\n';
    const destination = resolve(outputPath);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, html, 'utf8');
    console.log(destination);
}

export async function tokenStyles(tokens) {
    const declarations = [];
    for (const group of Object.values(tokens)) {
        for (const { name, value } of group?.tokens ?? []) {
            const literal = typeof value === 'string' ? value : value[tokens.color.themes[0].id];
            declarations.push('--' + name + ': ' + literal.replace(/^\{([^}]+)\}$/, 'var(--$1)') + ';');
        }
    }
    for (const [name, stack] of Object.entries(tokens.type.families)) {
        declarations.push('--font-' + name + ': ' + stack + ';');
    }
    const textStyles = tokens.type.groups.flatMap((group) =>
        group.styles.map(
            (style) =>
                '.' +
                style.name +
                ' { font-family: var(--font-' +
                (style.family ?? group.family) +
                '); font-size: ' +
                style.fontSize +
                '; line-height: ' +
                style.lineHeight +
                '; font-weight: ' +
                style.fontWeight +
                '; }'
        )
    );
    const fonts = await Promise.all(
        tokens.type.fonts.map(async (font) => {
            const data = await readFile(local('project/' + font.file));
            return (
                '@font-face { font-family: ' +
                JSON.stringify(font.family) +
                '; font-style: ' +
                font.style +
                '; font-weight: ' +
                font.weight +
                '; font-display: swap; src: url(data:font/woff2;base64,' +
                data.toString('base64') +
                ') format("woff2"); }'
            );
        })
    );
    return ':root {\n  ' + declarations.join('\n  ') + '\n}\n' + textStyles.concat(fonts).join('\n');
}

function cards(items) {
    return (
        '<div class="ai-grid">' +
        entries(items, 'items')
            .map(
                (item, i) =>
                    '<article class="ai-card" data-tone="' +
                    tone(item.tone, i) +
                    '">' +
                    (item.label == null
                        ? ''
                        : '<p class="ai-item-label">' + requiredText(item.label, 'items.label') + '</p>') +
                    '<h3 class="ai-subheading">' +
                    requiredText(item.title, 'items.title') +
                    '</h3>' +
                    paragraph(item.text, 'items.text') +
                    '</article>'
            )
            .join('\n') +
        '</div>'
    );
}

function website(content, figure, ui) {
    const brand = requiredText(content.brand, 'brand');
    const { hero, features, faq, closing } = content;
    const sections = [
        ['features', features],
        ['faq', faq],
        ['closing', closing],
    ].filter(([, section]) => section != null);
    const anchors = new Set(['#top', '#main', ...sections.map(([id]) => '#' + id)]);
    const navigation = sections
        .map(
            ([id, section]) =>
                '<a href="#' + id + '">' + requiredText(section.nav ?? section.title, id + '.nav') + '</a>'
        )
        .join('');
    if (!hero) throw new Error('網站須提供 hero');
    const faqItems = faq
        ? '<div class="ai-faq-grid">' +
          entries(faq.items, 'faq.items')
              .map(
                  (item) =>
                      '<details class="ai-question"><summary>' +
                      requiredText(item.question, 'faq.question') +
                      '</summary>' +
                      '<p>' +
                      requiredText(item.answer, 'faq.answer') +
                      '</p></details>'
              )
              .join('\n') +
          '</div>'
        : '';
    const section = (id, data, payload) =>
        data
            ? '<section class="ai-site-section" id="' +
              id +
              '" aria-labelledby="' +
              id +
              '-title"><div class="ai-section-head"><h2 class="ai-heading" id="' +
              id +
              '-title">' +
              requiredText(data.title, id + '.title') +
              '</h2>' +
              paragraph(data.text, id + '.text') +
              '</div>' +
              payload +
              '</section>'
            : '';
    return [
        '<a class="ai-button ai-skip" href="#main">' + ui.skip + '</a>',
        '<header class="ai-site-header" id="top"><div class="ai-wrap">',
        '<a class="ai-wordmark" href="#top">' + brand + '</a>',
        navigation ? '<nav class="ai-nav" aria-label="' + ui.menu + '">' + navigation + '</nav>' : '',
        '</div></header>',
        '<main class="ai-wrap" id="main" tabindex="-1">',
        '<section class="ai-site-hero ai-dots" aria-labelledby="hero-title"><div>',
        ribbon(hero.label, 'hero.label'),
        '<h1 class="ai-display" id="hero-title">' + requiredText(hero.title, 'hero.title') + '</h1>',
        paragraph(hero.text, 'hero.text') + link(hero.action, anchors) + '</div>' + figure(hero.image),
        '</section>',
        section('features', features, features ? cards(features.items) : ''),
        section('faq', faq, faqItems),
        closing
            ? '<section id="closing" class="ai-site-section ai-site-callout" aria-labelledby="closing-title">' +
              '<div><h2 class="ai-heading" id="closing-title">' +
              requiredText(closing.title, 'closing.title') +
              '</h2>' +
              paragraph(closing.text, 'closing.text') +
              '</div>' +
              link(closing.action, anchors) +
              '</section>'
            : '',
        '</main>',
        '<footer class="ai-site-footer"><div class="ai-wrap"><span>' +
            brand +
            '</span><a href="#top">' +
            ui.top +
            '</a></div></footer>',
    ].join('\n');
}

function metrics(items) {
    return (
        '<dl class="ai-grid ai-slide-metrics">' +
        entries(items, 'items')
            .map(
                (item, i) =>
                    '<div class="ai-card ai-metric" data-tone="' +
                    tone(item.tone, i) +
                    '">' +
                    '<dt>' +
                    requiredText(item.label, 'items.label') +
                    '</dt>' +
                    '<dd class="ai-metric-value">' +
                    requiredText(item.value, 'items.value') +
                    '</dd></div>'
            )
            .join('\n') +
        '</dl>'
    );
}

function slides(content, figure, ui) {
    const layouts = ['cover', 'cards', 'metrics', 'split', 'closing'];
    return (
        '<main class="ai-deck"><div class="ai-stage">\n' +
        entries(content.slides, 'slides')
            .map((slide, i) => {
                const type = slide.type;
                if (!layouts.includes(type)) throw new Error('slides.type 須為 ' + layouts.join('、'));
                const id = 'slide-' + (i + 1);
                const heading = i === 0 ? 'h1' : 'h2';
                const top =
                    '<header class="ai-slide-head">' +
                    ribbon(slide.label, id + '.label') +
                    '<' +
                    heading +
                    ' id="' +
                    id +
                    '-title">' +
                    requiredText(slide.title, id + '.title') +
                    '</' +
                    heading +
                    '>' +
                    paragraph(slide.text, id + '.text') +
                    '</header>';
                const steps =
                    slide.steps == null
                        ? ''
                        : '<ol class="ai-slide-steps">' +
                          entries(slide.steps, id + '.steps')
                              .map((step) => '<li>' + requiredText(step, id + '.steps') + '</li>')
                              .join('') +
                          '</ol>';
                const media = type === 'cover' || type === 'split' ? figure(slide.image) : '';
                const grid = type === 'cards' ? cards(slide.items) : type === 'metrics' ? metrics(slide.items) : '';
                const note = optionalText(slide.note, id + '.note');
                return (
                    '<section class="ai-slide ai-slide--' +
                    type +
                    (type === 'cover' ? ' ai-dots' : '') +
                    '" id="' +
                    id +
                    '" tabindex="-1" aria-labelledby="' +
                    id +
                    '-title">' +
                    '<div>' +
                    top +
                    steps +
                    '</div>' +
                    media +
                    grid +
                    (note ? '<p class="ai-metric-note">' + note + '</p>' : '') +
                    '</section>'
                );
            })
            .join('\n') +
        '\n</div>\n<nav class="ai-deck-controls" aria-label="' +
        ui.deck +
        '" hidden>' +
        '<button class="ai-button" type="button" data-step="-1">' +
        ui.previous +
        '</button>' +
        '<output aria-live="polite"></output>' +
        '<button class="ai-button" type="button" data-step="1">' +
        ui.next +
        '</button></nav>\n</main>'
    );
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    main().catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
