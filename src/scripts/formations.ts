/** `slantX` and `slantY` turn the rectangle into a parallelogram, for tiles seen at an angle. */
export type Box = {
    x: number;
    y: number;
    width: number;
    height: number;
    slantX: number;
    slantY: number;
    alpha: number;
};
export type Area = { x: number; y: number; width: number; height: number };

/** Fixed random values, so each square keeps its own place, size and pace. */
export type Seed = { x: number; y: number; size: number; alpha: number; delay: number; speed: number };

/** Returns where a square belongs inside the area. `turn` is how far the page has scrolled, in sections. */
export type Formation = (index: number, seed: Seed, area: Area, seconds: number, turn: number) => Box;

export const COUNT = 225;
/** The coral square. It is drawn last, so it is never hidden behind the others. */
export const ACCENT = COUNT - 1;

type Tile = { x: number; y: number; width: number; height: number; alpha: number };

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
const PERSON = ['01110', '01110', '01110', '00000', '11111', '11111', '11111', '01010', '01010'];

function bitmapTiles(rows: string[], left: number, top: number): Tile[] {
    return rows.flatMap((bits, row) =>
        [...bits].flatMap((bit, column) =>
            bit === '1' ? [{ x: left + column, y: top + row, width: 0.9, height: 0.9, alpha: 1 }] : [],
        ),
    );
}

function wordTiles(word: string, top: number): Tile[] {
    let left = 0;

    return [...word].flatMap((letter) => {
        const tiles = bitmapTiles(GLYPHS[letter], left, top);
        left += GLYPHS[letter][0].length + 1;

        return tiles;
    });
}

/** Lays tiles out on a grid of units, centred in the area. The last tile always goes to the coral square. */
function fromTiles(tiles: Tile[], columns: number, rows: number, align: 'left' | 'centre' = 'centre'): Formation {
    return (index, _seed, area) => {
        const unit = Math.min(area.width / columns, area.height / rows);
        const left = align === 'left' ? area.x : area.x + (area.width - columns * unit) / 2;
        const top = area.y + (area.height - rows * unit) / 2;
        const spare = index !== ACCENT && index >= tiles.length - 1;
        const tile = index === ACCENT ? tiles[tiles.length - 1] : tiles[index % (tiles.length - 1)];

        return {
            x: left + tile.x * unit,
            y: top + tile.y * unit,
            width: tile.width * unit,
            height: tile.height * unit,
            slantX: 0,
            slantY: 0,
            alpha: spare ? 0 : tile.alpha,
        };
    };
}

const nameTiles = [...wordTiles('CHRIS', 0), ...wordTiles('SUTTON', 9)];

export const name = fromTiles(nameTiles, 35, 16, 'left');

export const mess: Formation = (index, seed, area, seconds) => {
    const size = (Math.min(area.width, area.height * 1.5) / 35) * seed.size;
    const drift = (((seed.x + seed.speed * seconds) % 1) + 1) % 1;
    // Fade out at the sides, so squares can wrap round without appearing to jump.
    const edge = Math.min(1, Math.min(drift, 1 - drift) * 12);

    return {
        x: area.x + drift * (area.width - size),
        y: area.y + seed.y * (area.height - size),
        width: size,
        height: size,
        slantX: 0,
        slantY: 0,
        alpha: (index === ACCENT ? 1 : seed.alpha) * edge,
    };
};

type Point = [number, number, number];

const CUBE_SIDE = 6;
const TILES_PER_FACE = CUBE_SIDE ** 2;
/** Each face as the direction it points, then its two edges. The top is last, so the coral square stays in view. */
const FACES: [Point, Point, Point][] = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 0, -1], [1, 0, 0], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
];

export const cube: Formation = (index, _seed, area, seconds, turn) => {
    const cell = index === ACCENT ? FACES.length * TILES_PER_FACE - 1 : index % (FACES.length * TILES_PER_FACE - 1);
    const [normal, across, down] = FACES[Math.floor(cell / TILES_PER_FACE)];
    const yaw = turn * 2.4 + seconds * 0.35;
    const pitch = 0.6 + Math.sin(seconds * 0.4) * 0.12;
    const scale = Math.min(area.width, area.height) * 0.29;

    const rotate = ([x, y, z]: Point): Point => {
        const depth = z * Math.cos(yaw) - x * Math.sin(yaw);

        return [
            (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale,
            (y * Math.cos(pitch) + depth * Math.sin(pitch)) * scale,
            depth * Math.cos(pitch) - y * Math.sin(pitch),
        ];
    };

    const [normalX, normalY, facing] = rotate(normal);
    const [acrossX, acrossY] = rotate(across);
    const [downX, downY] = rotate(down);
    const column = ((cell % CUBE_SIDE) / CUBE_SIDE) * 2 - 1;
    const row = (Math.floor((cell % TILES_PER_FACE) / CUBE_SIDE) / CUBE_SIDE) * 2 - 1;
    const edge = (2 / CUBE_SIDE) * 0.9;
    const spare = index !== ACCENT && index >= FACES.length * TILES_PER_FACE - 1;

    return {
        x: area.x + area.width / 2 + normalX + acrossX * column + downX * row,
        y: area.y + area.height / 2 + normalY + acrossY * column + downY * row,
        width: acrossX * edge,
        slantY: acrossY * edge,
        slantX: downX * edge,
        height: downY * edge,
        alpha: spare || facing <= 0 ? 0 : index === ACCENT ? 1 : 0.2 + 0.8 * facing,
    };
};

function tile(x: number, y: number, width: number, height: number, alpha: number): Tile {
    return { x, y, width, height, alpha };
}

const CHART = [3, 4, 3, 5, 6, 5, 7, 6, 8, 9, 8, 10];

const appTiles: Tile[] = [
    tile(0, 0, 40, 30, 0.1),
    tile(0, 0, 40, 2.6, 0.16),
    ...[1, 2.4, 3.8].map((x) => tile(x, 0.85, 0.9, 0.9, 0.9)),
    tile(12, 0.7, 16, 1.2, 0.3),
    tile(0, 2.6, 8.5, 27.4, 0.08),
    ...[5, 8, 11, 14, 17, 20].flatMap((y, row) => [
        tile(1.3, y, 1.1, 1.1, row === 1 ? 1 : 0.5),
        tile(3, y + 0.15, row % 2 ? 4.2 : 3.4, 0.8, row === 1 ? 1 : 0.5),
    ]),
    ...[10.5, 20.3, 30.1].flatMap((x, card) => [
        tile(x, 4.6, 8.6, 5.4, 0.14),
        tile(x + 0.9, 5.5, 3.4, 0.7, 0.55),
        tile(x + 0.9, 7.2, [4.6, 5.8, 3.9][card], 1.7, 1),
    ]),
    tile(10.5, 11.2, 28.2, 13, 0.14),
    ...CHART.flatMap((bars, column) =>
        Array.from({ length: bars }, (_, level) => tile(12 + column * 2.18, 22.4 - level * 1.1, 1.5, 0.9, 0.9)),
    ),
    ...[25.6, 27.4].flatMap((y) => [
        tile(10.5, y, 1.1, 1.1, 0.8),
        tile(12.4, y + 0.15, 9, 0.8, 0.7),
        tile(24, y + 0.15, 5, 0.8, 0.4),
        tile(34.7, y + 0.15, 4, 0.8, 0.7),
    ]),
    // The newest bar in the chart gets the coral square on top.
    tile(12 + 11 * 2.18, 22.4 - 10 * 1.1, 1.5, 0.9, 1),
];

export const app = fromTiles(appTiles, 40, 30);

const PERSON_TILES = bitmapTiles(PERSON, 0, 0).length;
const people = [
    ...[4, 11, 18].map((x) => [x, 0]),
    ...[0.5, 7.5, 14.5, 21.5].map((x) => [x, 11]),
].flatMap(([x, y]) => bitmapTiles(PERSON, x, y));
const standing = fromTiles([...people, tile(10.5, 15, 0.9, 0.9, 1)], 27, 20);

export const team: Formation = (index, seed, area, seconds, turn) => {
    const box = standing(index, seed, area, seconds, turn);
    // The coral square is a badge on the second person in the front row.
    const person = index === ACCENT ? 4 : Math.floor(index / PERSON_TILES);
    const hop = Math.max(0, Math.sin(seconds * 2.2 - person * 0.9)) ** 3;

    return { ...box, y: box.y - hop * box.height * 0.8 };
};

const LOGO_SIDE = 15;

export const logo: Formation = (index, _seed, area) => {
    const side = Math.min(area.width, area.height) * 0.62;
    const unit = side / LOGO_SIDE;

    return {
        x: area.x + (area.width - side) / 2 + (index % LOGO_SIDE) * unit,
        y: area.y + (area.height - side) / 2 + Math.floor(index / LOGO_SIDE) * unit,
        // An overlap hides the joins between tiles.
        width: unit + (index === ACCENT ? 0 : 1.5),
        height: unit + (index === ACCENT ? 0 : 1.5),
        slantX: 0,
        slantY: 0,
        alpha: 1,
    };
};
