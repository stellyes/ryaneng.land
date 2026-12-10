import { createLayerCompositor } from './layers.js';
import { pixelColor } from './blending.js';

const escapeHtml = text => String(text).replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function exportCells(project, background, substitute = null) {
    if (!/^#[0-9a-f]{6}$/i.test(background)) throw new Error('Choose a valid background color.');
    const bg = [1, 3, 5].map(i => parseInt(background.slice(i, i + 2), 16) / 255);
    const composite = createLayerCompositor(project);
    const cache = new WeakMap();
    const cells = new Array(project.cols * project.rows);
    const colors = new Map();
    for (let i = 0; i < cells.length; i++) {
        const pixel = composite(i);
        let color = background.toLowerCase();
        if (pixel) {
            color = cache.get(pixel);
            if (!color) {
                if (substitute) color = substitute(pixelColor(pixel, true)).toLowerCase();
                else color = '#' + pixel.slice(0, 3).map((value, channel) =>
                    Math.round((value * pixel[3] + bg[channel] * (1 - pixel[3])) * 255).toString(16).padStart(2, '0')).join('');
                cache.set(pixel, color);
            }
        }
        cells[i] = color;
        colors.set(color, (colors.get(color) || 0) + 1);
        if (colors.size > 4096) throw new Error('This pattern has over 4,096 distinct rendered colors. Simplify the layers before exporting a chart or instructions.');
    }
    return { cols: project.cols, rows: project.rows, cells, colors };
}

export function instructionRows(pattern) {
    const rows = [];
    let runs = 0;
    for (let row = 0; row < pattern.rows; row++) {
        const y = pattern.rows - row - 1;
        const rightToLeft = row % 2 === 0;
        const parts = [];
        for (let col = 0; col < pattern.cols; col++) {
            const x = rightToLeft ? pattern.cols - col - 1 : col;
            const color = pattern.cells[y * pattern.cols + x];
            const previous = parts[parts.length - 1];
            if (previous?.color === color) previous.count++;
            else {
                parts.push({ color, count: 1 });
                if (++runs > 400000) throw new Error('This pattern has over 400,000 color changes. Simplify it before exporting written instructions.');
            }
        }
        rows.push({ number: row + 1, rightToLeft, parts });
    }
    return rows;
}

function ink(color) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 < 145 ? '#fff' : '#000';
}

function legend(pattern, names) {
    return `<ul class="legend">${[...pattern.colors].map(([color, count]) =>
        `<li><span class="chip" style="background:${color}"></span> ${escapeHtml(names.get(color) || color)} (${color}) — ${count} stitches</li>`).join('')}</ul>`;
}

const documentCss = `body{font:12pt Arial,sans-serif;color:#111;background:white;margin:0}
h1{font-size:18pt}h2{font-size:14pt}.legend{list-style:none;padding:0;columns:2}.legend li{break-inside:avoid;margin:3px 0}
.chip{display:inline-block;width:1em;height:1em;border:1px solid #333;vertical-align:middle;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.row{margin:4px 0;break-inside:avoid}.run{display:inline-block;padding:2px 5px;border:1px solid #999;margin-right:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.chart-page{break-after:page;page-break-after:always}.chart-page:last-child{break-after:auto;page-break-after:auto}
.chart-page h2{margin:0 0 2mm}.chart-page p{margin:0 0 2mm;font-size:9pt}
svg{display:block;width:100%;height:auto;max-width:100%;margin:auto}image{image-rendering:pixelated;print-color-adjust:exact;-webkit-print-color-adjust:exact}
@media print{body{margin:0}}`;

function htmlDocument(title, content, pageRule = '') {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${documentCss}${pageRule}</style></head><body>${content}</body></html>`;
}

export function instructionDocument(title, pattern, names, mode) {
    if (!['color', 'name'].includes(mode)) throw new Error('Choose a color key or name key.');
    const rows = instructionRows(pattern);
    const content = `<h1>${escapeHtml(title)}</h1><p>${pattern.cols} columns × ${pattern.rows} rows. Start at the bottom; alternate directions.</p>${legend(pattern, names)}` +
        rows.map(row => `<div class="row"><strong>${row.rightToLeft ? '←' : '→'} Row ${row.number} [${row.rightToLeft ? 'RS' : 'WS'}]:</strong> ` +
            row.parts.map(part => mode === 'name'
                ? `(${escapeHtml(names.get(part.color) || part.color)}) x ${part.count}`
                : `<span class="run" style="background:${part.color};color:${ink(part.color)}">${part.count}</span>`).join(mode === 'name' ? ', ' : ' ') + '</div>').join('');
    return htmlDocument(title, content);
}

export function printLayout(cols, rows, paper, orientation, margin, target = null) {
    if (!['a4', 'letter'].includes(paper) || !['portrait', 'landscape'].includes(orientation) ||
        !Number.isFinite(margin) || margin < 0 || margin > 25) throw new Error('Choose valid paper, orientation and a margin from 0 to 25 mm.');
    let [width, height] = paper === 'a4' ? [210, 297] : [215.9, 279.4];
    if (orientation === 'landscape') [width, height] = [height, width];
    const usableWidth = width - 2 * margin, usableHeight = height - 2 * margin - 22;
    const ratio = usableWidth / usableHeight;
    function layout(size) {
        const across = Math.min(cols, Math.max(1, Math.floor(size * Math.min(1, ratio))));
        const down = Math.min(rows, Math.max(1, Math.floor(size * Math.min(1, 1 / ratio))));
        return { across, down, pagesX: Math.ceil(cols / across), pagesY: Math.ceil(rows / down) };
    }
    let chosen = layout(60);
    if (target !== null) {
        if (!Number.isInteger(target) || target < 1 || target > 1000) throw new Error('Choose an approximate page count from 1 to 1,000.');
        let best = Infinity;
        for (let size = 1; size <= Math.max(cols, rows) * 2; size++) {
            const candidate = layout(size), count = candidate.pagesX * candidate.pagesY;
            const difference = Math.abs(count - target);
            if (difference < best) { best = difference; chosen = candidate; }
        }
    }
    return { ...chosen, count: chosen.pagesX * chosen.pagesY, usableHeight, width, height };
}

export function chartDocument(title, pattern, names, options) {
    const { paper, orientation, margin, target, showLegend } = options;
    const layout = printLayout(pattern.cols, pattern.rows, paper, orientation, margin, target);
    if (layout.count > 500) throw new Error(`This chart would require ${layout.count} pages. Choose an approximate page count of 500 or fewer.`);
    const sheets = [];
    const darkColors = new Set([...pattern.colors.keys()].filter(color => ink(color) === '#fff'));
    for (let pageY = 0; pageY < layout.pagesY; pageY++) for (let pageX = 0; pageX < layout.pagesX; pageX++) {
        const x0 = pageX * layout.across, y0 = pageY * layout.down;
        const cols = Math.min(layout.across, pattern.cols - x0), rows = Math.min(layout.down, pattern.rows - y0);
        const canvas = document.createElement('canvas');
        canvas.width = cols; canvas.height = rows;
        const ctx = canvas.getContext('2d');
        const pixels = ctx.createImageData(cols, rows);
        const maskPixels = ctx.createImageData(cols, rows);
        let hasDarkCells = false;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const color = pattern.cells[(y0 + y) * pattern.cols + x0 + x];
            const at = (y * cols + x) * 4;
            for (let channel = 0; channel < 3; channel++) pixels.data[at + channel] = parseInt(color.slice(channel * 2 + 1, channel * 2 + 3), 16);
            pixels.data[at + 3] = 255;
            if (darkColors.has(color)) {
                maskPixels.data[at] = maskPixels.data[at + 1] = maskPixels.data[at + 2] = maskPixels.data[at + 3] = 255;
                hasDarkCells = true;
            }
        }
        ctx.putImageData(pixels, 0, 0);
        const artwork = canvas.toDataURL('image/png');
        let maskImage = '';
        if (hasDarkCells) {
            ctx.putImageData(maskPixels, 0, 0);
            maskImage = canvas.toDataURL('image/png');
        }
        let lines = '', majorLines = '', labels = '';
        for (let x = 0; x <= cols; x++) {
            const line = `M${x + 3},2v${rows}`;
            if ((x0 + x) % 5 === 0) majorLines += line;
            else lines += line;
        }
        for (let y = 0; y <= rows; y++) {
            const line = `M3,${y + 2}h${cols}`;
            if ((pattern.rows - y0 - y) % 5 === 0) majorLines += line;
            else lines += line;
        }
        for (let x = 0; x < cols; x++) labels += `<text x="${x + 3.5}" y="1.7">${x0 + x + 1}</text>`;
        for (let y = 0; y < rows; y++) labels += `<text x="2.7" y="${y + 2.65}" text-anchor="end">${pattern.rows - y0 - y}</text>`;
        const pageNumber = sheets.length + 1;
        const maskId = `dark-cells-${pageNumber}`;
        const mask = hasDarkCells ? `<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="3" y="2" width="${cols}" height="${rows}" style="mask-type:alpha"><image href="${maskImage}" x="3" y="2" width="${cols}" height="${rows}" style="image-rendering:pixelated"/></mask></defs>` : '';
        const lightLines = hasDarkCells ? `<g mask="url(#${maskId})" fill="none" stroke="#fff"><path d="${lines}" stroke-width=".035"/><path d="${majorLines}" stroke-width=".12"/></g>` : '';
        sheets.push(`<section class="chart-page"><h2>${escapeHtml(title)} — chart ${pageNumber} of ${layout.count}</h2><p>${pattern.cols} columns × ${pattern.rows} rows · columns ${x0 + 1}–${x0 + cols} · rows ${pattern.rows - y0 - rows + 1}–${pattern.rows - y0}</p>` +
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.across + 3.5} ${layout.down + 2.5}" style="max-height:${layout.usableHeight}mm">${mask}<image href="${artwork}" x="3" y="2" width="${cols}" height="${rows}"/><path d="${lines}" fill="none" stroke="#333" stroke-width=".035"/><path d="${majorLines}" fill="none" stroke="#111" stroke-width=".12"/>${lightLines}<g font-family="Arial,sans-serif" font-size=".42" text-anchor="middle" fill="#111">${labels}</g></svg></section>`);
    }
    const intro = showLegend ? `<section class="chart-page"><h1>${escapeHtml(title)}</h1><p>${pattern.cols} columns × ${pattern.rows} rows · ${layout.count} chart pages</p>${legend(pattern, names)}</section>` : '';
    return htmlDocument(title, intro + sheets.join(''), `@page{size:${paper === 'a4' ? 'A4' : 'letter'} ${orientation};margin:${margin}mm}`);
}

export function printDocument(html) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0';
    frame.addEventListener('load', () => {
        frame.contentWindow.addEventListener('afterprint', () => frame.remove(), { once: true });
        frame.contentWindow.focus();
        frame.contentWindow.print();
    }, { once: true });
    frame.srcdoc = html;
    document.body.append(frame);
}
