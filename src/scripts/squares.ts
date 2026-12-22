type Box = { x: number; y: number; size: number; alpha: number };

type Square = Box & {
    column: number;
    row: number;
    messyX: number;
    messyY: number;
    messySize: number;
    messyAlpha: number;
    speed: number;
    accent: boolean;
};

const GLYPHS: Record<string, string[]> = {
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    I: ['111', '010', '010', '010', '010', '010', '111'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
};
const LINES = ['CHRIS', 'SUTTON'];
const COLUMNS = 35;
const LINE_HEIGHT = 9;
const ROWS = 16;
const MESSY_SIZES = [0.5, 0.7, 1, 1.4, 2, 3.2];

const canvas = document.querySelector<HTMLCanvasElement>('#squares')!;
const button = document.querySelector<HTMLButtonElement>('#squares-toggle')!;
const content = document.querySelector<HTMLElement>('#intro')!;
const context = canvas.getContext('2d')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let tidy = true;
let pointer: { x: number; y: number } | null = null;
let frame: number | null = null;
let last = 0;
let width = 0;
let height = 0;
let cell = 0;
let leftEdge = 0;
let topEdge = 0;

const squares: Square[] = LINES.flatMap((word, line) => {
    let column = 0;

    return [...word].flatMap((letter) => {
        const start = column;
        column += GLYPHS[letter][0].length + 1;

        return GLYPHS[letter].flatMap((bits, row) =>
            [...bits].flatMap((bit, offset) =>
                bit === '1' ? [{ column: start + offset, row: row + line * LINE_HEIGHT }] : [],
            ),
        );
    });
}).map((position, index, all) => ({
    ...position,
    x: 0,
    y: 0,
    size: 0,
    alpha: 1,
    accent: index === all.length - 1,
    messyX: Math.random(),
    messyY: Math.random(),
    messySize: MESSY_SIZES[Math.floor(Math.random() * MESSY_SIZES.length)],
    messyAlpha: 0.25 + Math.random() * 0.6,
    speed: (0.01 + Math.random() * 0.025) * (Math.random() < 0.5 ? -1 : 1),
}));

function target(square: Square): Box {
    if (tidy) {
        return {
            x: leftEdge + square.column * cell,
            y: topEdge + square.row * cell,
            size: cell * 0.9,
            alpha: 1,
        };
    }

    const size = cell * square.messySize;

    return {
        x: square.messyX * (width + size) - size,
        y: square.messyY * (height - size),
        size,
        alpha: square.messyAlpha,
    };
}

function pushFromPointer({ x, y, size }: Box): [number, number] {
    if (!pointer) return [0, 0];

    const reach = cell * 4;
    const dx = x + size / 2 - pointer.x;
    const dy = y + size / 2 - pointer.y;
    const distance = Math.hypot(dx, dy) || 1;
    const force = Math.max(0, reach - distance) * 0.8;

    return [(dx / distance) * force, (dy / distance) * force];
}

function draw(): void {
    context.clearRect(0, 0, width, height);
    squares.forEach((square) => {
        context.globalAlpha = square.alpha;
        context.fillStyle = square.accent ? '#ff7a59' : '#ffffff';
        context.fillRect(square.x, square.y, square.size, square.size);
    });
}

function settle(): void {
    squares.forEach((square) => Object.assign(square, target(square)));
    draw();
}

function step(seconds: number): boolean {
    const ease = 1 - Math.exp(-seconds * 5);
    let moving = !tidy;

    squares.forEach((square) => {
        if (!tidy) {
            const before = square.messyX;
            square.messyX = (before + square.speed * seconds + 1) % 1;

            // Wrapped round an edge: jump across rather than easing back over the screen.
            if (Math.abs(square.messyX - before) > 0.5) square.x = target(square).x;
        }

        const goal = target(square);
        const [pushX, pushY] = pushFromPointer(goal);
        const dx = goal.x + pushX - square.x;
        const dy = goal.y + pushY - square.y;

        square.x += dx * ease;
        square.y += dy * ease;
        square.size += (goal.size - square.size) * ease;
        square.alpha += (goal.alpha - square.alpha) * ease;
        moving ||= Math.abs(dx) + Math.abs(dy) + Math.abs(goal.size - square.size) > 0.05;
    });

    return moving;
}

function tick(now: number): void {
    const moving = step(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw();
    frame = moving ? requestAnimationFrame(tick) : null;
}

function start(): void {
    if (reducedMotion.matches) {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        settle();
    } else if (frame === null) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
    }
}

function resize(): void {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const padding = parseFloat(getComputedStyle(content).paddingLeft);

    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    cell = Math.min((content.clientWidth - padding * 2) / COLUMNS, height / ROWS);
    leftEdge = content.getBoundingClientRect().left + padding;
    topEdge = (height - cell * ROWS) / 2;
    settle();
}

canvas.addEventListener('pointermove', (event) => {
    pointer = { x: event.offsetX, y: event.offsetY };
    start();
});
(['pointerleave', 'pointercancel'] as const).forEach((name) =>
    canvas.addEventListener(name, () => {
        pointer = null;
        start();
    }),
);
button.addEventListener('click', () => {
    tidy = !tidy;
    button.textContent = tidy ? 'Make a mess' : 'Refactor';
    start();
});
reducedMotion.addEventListener('change', start);
new ResizeObserver(resize).observe(canvas);

button.hidden = false;
