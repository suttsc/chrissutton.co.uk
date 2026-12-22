import {
    ACCENT,
    COUNT,
    app,
    cube,
    logo,
    mess,
    name,
    team,
    type Area,
    type Box,
    type Formation,
    type Seed,
} from './formations';

type Square = Box & { seed: Seed };

const MESSY_SIZES = [0.5, 0.7, 1, 1.4, 2, 3.2];
const MAX_DELAY = 0.5;
/** The share of the first scroll in which the introduction fades, before any squares cross it. */
const INTRO_FADE = 0.35;

const canvas = document.querySelector<HTMLCanvasElement>('#squares')!;
const button = document.querySelector<HTMLButtonElement>('#squares-toggle')!;
const hero = document.querySelector<HTMLElement>('#hero')!;
const intro = hero.querySelector<HTMLElement>('div')!;
const sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
const context = canvas.getContext('2d')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 64rem)');

let tidy = true;
let pointer: { x: number; y: number } | null = null;
let frame: number | null = null;
let last = 0;
let seconds = 0;
let width = 0;
let height = 0;
let nameArea: Area = { x: 0, y: 0, width: 0, height: 0 };
let sceneArea = nameArea;
/** The scroll position at which each scene is fully formed. */
let stops: number[] = [];

const scenes: Formation[] = [
    (...args) => (tidy ? name : mess)(...args),
    mess,
    cube,
    app,
    team,
    logo,
];

/** The order squares leave for each scene: at random, or so that the new shape is built up piece by piece. */
const inOrder = (index: number) => (index / COUNT) * MAX_DELAY;
const delays: ((index: number, seed: Seed) => number)[] = [
    (_, seed) => seed.delay,
    (_, seed) => seed.delay,
    (_, seed) => seed.delay,
    inOrder,
    inOrder,
    (index) => MAX_DELAY - inOrder(index),
];

const squares: Square[] = Array.from({ length: COUNT }, () => ({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    slantX: 0,
    slantY: 0,
    alpha: 0,
    seed: {
        x: Math.random(),
        y: Math.random(),
        size: MESSY_SIZES[Math.floor(Math.random() * MESSY_SIZES.length)],
        alpha: 0.25 + Math.random() * 0.6,
        delay: Math.random() * MAX_DELAY,
        speed: (0.01 + Math.random() * 0.025) * (Math.random() < 0.5 ? -1 : 1),
    },
}));

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** How far through the scenes the page has scrolled: 1.5 is halfway from the second to the third. */
function progress(): number {
    const next = stops.findIndex((stop) => stop > scrollY);
    if (next === -1) return stops.length - 1;
    if (next === 0) return 0;

    return next - 1 + (scrollY - stops[next - 1]) / (stops[next] - stops[next - 1]);
}

function place(scene: number, index: number, seed: Seed, turn: number): Box {
    if (scene > 0) return scenes[scene](index, seed, sceneArea, seconds, turn);

    const area = tidy ? nameArea : { ...nameArea, x: 0, width };
    const box = scenes[0](index, seed, area, seconds, turn);

    // The name scrolls away with the page, so it never slides over the introduction.
    return { ...box, y: box.y - scrollY };
}

function target(index: number, seed: Seed, at: number): Box {
    if (reducedMotion.matches) return place(Math.round(at), index, seed, Math.round(at));

    const scene = Math.min(Math.floor(at), scenes.length - 2);
    // Each scene holds for a moment either side of its stop.
    const hold = scene === 0 ? INTRO_FADE : 0.12;
    const between = clamp((at - scene - hold) / (0.9 - hold));
    const delay = delays[scene + 1](index, seed);
    const amount = smooth(clamp((between - delay) / (1 - MAX_DELAY)));

    if (amount === 0) return place(scene, index, seed, at);
    if (amount === 1) return place(scene + 1, index, seed, at);

    const from = place(scene, index, seed, at);
    const to = place(scene + 1, index, seed, at);
    const flight = Math.sin(amount * Math.PI);
    const swing = flight * sceneArea.height * 0.12;

    return {
        x: mix(from.x, to.x, amount) + (seed.y - 0.5) * swing,
        y: mix(from.y, to.y, amount) + (seed.x - 0.5) * swing * 2,
        width: mix(from.width, to.width, amount),
        height: mix(from.height, to.height, amount),
        slantX: mix(from.slantX, to.slantX, amount),
        slantY: mix(from.slantY, to.slantY, amount),
        alpha: mix(from.alpha, to.alpha, amount),
    };
}

function pushFromPointer(box: Box): [number, number] {
    if (!pointer) return [0, 0];

    const reach = Math.min(120, width * 0.2);
    const dx = box.x + (box.width + box.slantX) / 2 - pointer.x;
    const dy = box.y + (box.height + box.slantY) / 2 - pointer.y;
    const distance = Math.hypot(dx, dy) || 1;
    const force = Math.max(0, reach - distance) * 0.7;

    return [(dx / distance) * force, (dy / distance) * force];
}

function fadeIntro(at: number): void {
    const shown = 1 - clamp((at - INTRO_FADE / 3) / (INTRO_FADE * 0.6));
    hero.style.opacity = String(shown);
    hero.style.pointerEvents = shown < 0.5 ? 'none' : '';
}

function draw(): void {
    context.clearRect(0, 0, width, height);
    squares.forEach((square, index) => {
        context.globalAlpha = clamp(square.alpha);
        context.fillStyle = index === ACCENT ? '#ff7a59' : '#ffffff';
        const { x, y, width, height, slantX, slantY } = square;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + width, y + slantY);
        context.lineTo(x + width + slantX, y + height + slantY);
        context.lineTo(x + slantX, y + height);
        context.fill();
    });
}

function settle(): void {
    const at = progress();
    fadeIntro(at);
    squares.forEach((square, index) => Object.assign(square, target(index, square.seed, at)));
    draw();
}

function step(elapsed: number): boolean {
    const at = progress();
    fadeIntro(at);
    const ease = 1 - Math.exp(-elapsed * 9);
    // Only the name and the logo are ever completely still.
    let moving = !(at === 0 && tidy) && at < scenes.length - 1;

    squares.forEach((square, index) => {
        const goal = target(index, square.seed, at);
        const [pushX, pushY] = pushFromPointer(goal);
        const dx = goal.x + pushX - square.x;
        const dy = goal.y + pushY - square.y;

        square.x += dx * ease;
        square.y += dy * ease;
        square.width += (goal.width - square.width) * ease;
        square.height += (goal.height - square.height) * ease;
        square.slantX += (goal.slantX - square.slantX) * ease;
        square.slantY += (goal.slantY - square.slantY) * ease;
        square.alpha += (goal.alpha - square.alpha) * ease;
        moving ||= Math.abs(dx) + Math.abs(dy) + Math.abs(goal.width - square.width) > 0.05;
    });

    return moving;
}

function tick(now: number): void {
    const elapsed = Math.min(0.05, (now - last) / 1000);
    last = now;
    seconds += elapsed;
    const moving = step(elapsed);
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
    const style = getComputedStyle(hero);
    const left = hero.getBoundingClientRect().left + parseFloat(style.paddingLeft);
    const contentWidth = hero.clientWidth - parseFloat(style.paddingLeft) * 2;
    const nameTop = parseFloat(style.paddingTop);

    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const gap = parseFloat(style.getPropertyValue('--name-gap'));
    nameArea = {
        x: left,
        y: nameTop,
        width: contentWidth,
        height: intro.getBoundingClientRect().top + scrollY - nameTop - gap,
    };
    sceneArea = wide.matches
        ? { x: left + contentWidth * 0.46, y: height * 0.12, width: contentWidth * 0.54, height: height * 0.76 }
        : { x: left, y: height * 0.08, width: contentWidth, height: height * 0.84 };

    const reading = innerHeight * (wide.matches ? 0.5 : 0.72);
    const furthest = document.documentElement.scrollHeight - innerHeight;
    stops = [
        0,
        ...sections.map((section) => {
            const box = section.getBoundingClientRect();

            return Math.min(furthest, box.top + scrollY + box.height / 2 - reading);
        }),
    ];

    settle();
    start();
}

addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    start();
});
document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    start();
});
button.addEventListener('click', () => {
    tidy = !tidy;
    button.textContent = tidy ? 'Make a mess' : 'Refactor';
    start();
});
addEventListener('scroll', start, { passive: true });
reducedMotion.addEventListener('change', start);

const observer = new ResizeObserver(resize);
observer.observe(canvas);
observer.observe(document.body);

button.hidden = false;
