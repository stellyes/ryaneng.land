function colorOrder(hex) {
    const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const saturation = max ? delta / max : 0;
    let hue = 0;
    if (delta) {
        if (max === r) hue = ((g - b) / delta + 6) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        hue *= 60;
    }
    return [saturation < 0.1 ? 1 : 0, Math.floor(hue / 15), max, saturation];
}

export function yarnShades(lines) {
    const colors = new Map();
    for (const line of lines) for (const raw of line.colors) {
        const color = raw.toLowerCase();
        if (!colors.has(color)) colors.set(color, { color, line: line.name, order: colorOrder(color) });
    }
    return [...colors.values()].sort((a, b) => {
        for (let i = 0; i < a.order.length; i++) {
            if (a.order[i] !== b.order[i]) return a.order[i] - b.order[i];
        }
        return a.color.localeCompare(b.color);
    });
}

export function createYarnPicker(container, select) {
    const columns = 7, rowHeight = 38;
    let shades = [], current = null, firstRow = -1;
    const spacer = document.createElement('div');
    const grid = document.createElement('div');
    spacer.className = 'yarn-picker-spacer';
    grid.className = 'yarn-picker-grid';
    spacer.append(grid);
    container.append(spacer);

    function render(force = false) {
        const start = Math.max(0, Math.floor(container.scrollTop / rowHeight) - 1);
        if (!force && start === firstRow) return;
        firstRow = start;
        const end = Math.min(shades.length, (start + Math.ceil((container.clientHeight || 228) / rowHeight) + 3) * columns);
        grid.style.top = `${start * rowHeight}px`;
        const fragment = document.createDocumentFragment();
        for (let index = start * columns; index < end; index++) {
            const shade = shades[index];
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'swatch';
            button.style.backgroundColor = shade.color;
            button.setAttribute('aria-label', `${shade.color}, ${shade.line}, shade ${index + 1} of ${shades.length}`);
            button.setAttribute('aria-pressed', String(shade.color === current));
            button.title = `${shade.color} · ${shade.line}`;
            button.dataset.index = index;
            fragment.append(button);
        }
        grid.replaceChildren(fragment);
    }
    container.addEventListener('scroll', () => render());
    new ResizeObserver(() => render(true)).observe(container);
    grid.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const index = Number(button.dataset.index);
        select(shades[index].color);
        grid.querySelector(`[data-index="${index}"]`)?.focus({ preventScroll: true });
    });
    grid.addEventListener('keydown', event => {
        const button = event.target.closest('button');
        if (!button || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const index = Number(button.dataset.index);
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? shades.length - 1 :
            Math.max(0, Math.min(shades.length - 1, index + offset));
        const top = Math.floor(next / columns) * rowHeight;
        if (top < container.scrollTop) container.scrollTop = top;
        else if (top + rowHeight > container.scrollTop + container.clientHeight) container.scrollTop = top + rowHeight - container.clientHeight;
        render(true);
        grid.querySelector(`[data-index="${next}"]`)?.focus({ preventScroll: true });
    });
    return {
        show(colors, selected) {
            if (shades !== colors) {
                shades = colors;
                container.scrollTop = 0;
                spacer.style.height = `${Math.ceil(shades.length / columns) * rowHeight}px`;
                firstRow = -1;
            }
            current = selected;
            render(true);
        }
    };
}
