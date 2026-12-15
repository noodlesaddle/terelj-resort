// Site plan geometry traced from the approved sketch (page 7, "Авто болон явган замын төлөвлөгөө", 1:1400).
// Units: plan units, north up, y down. 1 unit ≈ 0.37 m on site. Positions are approximate.

export type Pt = [number, number];

export type BuildingCat =
    | "mainA"
    | "mainB"
    | "villa"
    | "guest"
    | "club"
    | "staff"
    | "utility";

export interface Building {
    cat: BuildingCat;
    pts: Pt[];
    /** height in metres (estimated) */
    h: number;
}

export const METRES_TO_UNITS = 1 / 0.3675;
export const VIEWBOX = { x: 300, y: 170, w: 640, h: 930 };
/** Tighter crop around the buildings for phones, where the plan has to share a short screen */
export const VIEWBOX_COMPACT = { x: 305, y: 355, w: 630, h: 715 };
export const SITE = { lat: 47.9, lon: 107.4, utcOffset: 8 };

const rad = Math.PI / 180;

function transform(local: Pt[], cx: number, cy: number, deg: number): Pt[] {
    const c = Math.cos(deg * rad);
    const s = Math.sin(deg * rad);
    return local.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}

function rect(cx: number, cy: number, w: number, h: number, deg: number): Pt[] {
    return transform(
        [
            [-w / 2, -h / 2],
            [w / 2, -h / 2],
            [w / 2, h / 2],
            [-w / 2, h / 2],
        ],
        cx,
        cy,
        deg
    );
}

// Main building grid, traced from the sketch: origin at the north-west corner of the west bar,
// u runs along the building (east-north-east), v across it (south-south-east)
const MAIN_ORIGIN: Pt = [400, 810];
const MAIN_ANGLE = -14.5;

function mainPt(u: number, v: number): Pt {
    return transform([[u, v]], MAIN_ORIGIN[0], MAIN_ORIGIN[1], MAIN_ANGLE)[0];
}

/** Rectangle on the main building grid, from u0..u1 along and v0..v1 across. */
function mainRect(u0: number, u1: number, v0: number, v1: number): Pt[] {
    return [mainPt(u0, v0), mainPt(u1, v0), mainPt(u1, v1), mainPt(u0, v1)];
}

/** Half-disc on the north side of a line v = cv on the main building grid. */
function mainArc(cu: number, cv: number, r: number, steps = 16): Pt[] {
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
        const a = Math.PI + (i / steps) * Math.PI;
        pts.push(mainPt(cu + r * Math.cos(a), cv + r * Math.sin(a)));
    }
    return pts;
}

// Stepped villa footprint (≈19 m × 12 m)
const VILLA: Pt[] = [
    [-26, -6], [-12, -6], [-12, -16], [8, -16], [8, -10], [26, -10],
    [26, 8], [12, 8], [12, 16], [-8, 16], [-8, 6], [-26, 6],
];
const VILLA_MIRROR: Pt[] = VILLA.map(([x, y]) => [-x, y]);

const ROW_ANGLE = -13;

const guestCentres: Pt[] = [
    [444, 582], [494, 576], [544, 553],
    [468, 676], [520, 667], [568, 648],
];
const villaCentres: Pt[] = [
    [624, 534], [672, 516], [750, 498], [798, 478],
    [648, 622], [694, 604], [776, 586], [824, 568],
];

export const BUILDINGS: Building[] = [
    ...guestCentres.map(([x, y]) => ({ cat: "guest" as const, pts: transform(VILLA_MIRROR, x, y, ROW_ANGLE), h: 7 })),
    ...villaCentres.map(([x, y]) => ({ cat: "villa" as const, pts: transform(VILLA, x, y, ROW_ANGLE), h: 7 })),
    // Main building: every block sits on one grid aligned with the sketch
    // Block B (north wing, west bar, west wing)
    { cat: "mainB", pts: mainRect(78, 138, -38, 20), h: 9 },
    { cat: "mainB", pts: mainRect(0, 78, 0, 18), h: 9 },
    { cat: "mainB", pts: mainRect(11, 44, 18, 77), h: 9 },
    // Block A (south bar, spine, east wing, semicircular pavilion)
    { cat: "mainA", pts: mainRect(6, 142, 77, 110), h: 12 },
    { cat: "mainA", pts: mainRect(148, 167, 8, 114), h: 12 },
    { cat: "mainA", pts: mainRect(173, 252, 50, 81), h: 8 },
    { cat: "mainA", pts: mainArc(242, 50, 22), h: 5 },
    // Clubhouse
    { cat: "club", pts: rect(589, 406, 34, 34, 35), h: 6 },
    // Staff housing (2 blocks, 21.8 × 6.8 m)
    { cat: "staff", pts: rect(368, 628, 60, 20, -14), h: 7 },
    { cat: "staff", pts: rect(378, 678, 60, 20, -14), h: 7 },
    // Utility buildings
    { cat: "utility", pts: rect(838, 783, 16, 12, -10), h: 3 },
    { cat: "utility", pts: rect(835, 812, 16, 12, -10), h: 3 },
];

export const BUILDING_CATS: BuildingCat[] = ["villa", "guest", "club", "mainA", "mainB", "staff", "utility"];

export const SITE_BOUNDARY: Pt[] = [
    [434, 194], [719, 105], [786, 271], [831, 502], [879, 678], [754, 988],
    [620, 1049], [582, 1046], [425, 1014], [319, 604], [562, 457], [562, 412], [514, 364],
];

export const ROADS: string[] = [
    // Main access road (east)
    "M 767 60 C 775 130, 784 180, 790 210 C 805 290, 835 380, 860 450 C 895 560, 918 680, 918 780 C 918 880, 890 960, 840 995 C 780 1035, 680 1060, 600 1110",
    // North cul-de-sacs
    "M 788 205 C 760 195, 720 205, 690 222 C 650 240, 600 228, 560 245 C 530 258, 505 275, 493 294",
    "M 812 302 C 790 305, 768 312, 748 322 C 720 335, 690 325, 655 330 C 620 335, 590 345, 570 362 C 558 372, 550 382, 543 390",
    // North car park aisle
    "M 742 210 L 760 312",
    // Entry spine to the roundabout
    "M 602 1110 C 592 1070, 585 1030, 588 990 L 592 957",
    // Arrival loop to the east drop-off
    "M 588 1040 C 630 1020, 700 1005, 760 965 C 812 925, 828 850, 805 812 C 785 785, 745 788, 712 800",
    // Roundabout to main entrance
    "M 592 917 L 585 893",
];

export const ROUNDABOUTS: { c: Pt; r: number }[] = [
    { c: [595, 937], r: 20 },
    { c: [493, 294], r: 9 },
    { c: [543, 390], r: 9 },
];

export const PARKING: Pt[][] = [
    rect(751, 262, 46, 96, -10),
    rect(668, 990, 200, 34, -22),
];

export const EMERGENCY_ROUTE = "M 562 412 L 562 457 L 319 604 L 425 1014 L 582 1046";

// Villa compound frame and pedestrian paths
export const COMPOUND: Pt[] = [[412, 560], [846, 464], [876, 622], [446, 716]];

export const FOOTPATHS: string[] = [
    "M 412 560 L 846 464 L 876 622 L 446 716 Z",
    "M 426 622 L 864 528",
    "M 633 348 L 649 399",
    "M 470 711 L 478 752",
    "M 668 668 L 681 735 L 660 748",
];

export const DRIVES: string[] = ["M 566 526 L 601 682", "M 700 496 L 735 653"];

export const LAWNS: Pt[][] = [
    [[604, 449], [650, 398], [661, 480], [620, 492]],
    // Main building courtyard and east garden
    mainRect(44, 148, 18, 77),
    mainRect(213, 271, 4, 50),
];

export const PLAY_AREA: Pt[] = [[650, 398], [802, 355], [805, 445], [661, 480]];
export const COURT: Pt[] = rect(737, 416, 40, 56, -15);

function buildTrees(): Pt[] {
    const trees: Pt[] = [];
    // Along the central garden walk, alternating sides
    const a: Pt = [426, 622];
    const b: Pt = [864, 528];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / len;
    const uy = (b[1] - a[1]) / len;
    let i = 0;
    for (let d = 22; d < len - 10; d += 34, i++) {
        const x = a[0] + ux * d;
        if ((x > 560 && x < 610) || (x > 692 && x < 742)) continue;
        const side = i % 2 === 0 ? -12 : 12;
        trees.push([x - uy * side, a[1] + uy * d + ux * side]);
    }
    // Belt along the west and south edges
    const edge: Pt[] = [
        [350, 720], [362, 770], [374, 820], [386, 870], [398, 920], [410, 970],
        [470, 1000], [520, 1012], [545, 470], [500, 500], [455, 528], [410, 556],
        [760, 690], [790, 740], [700, 880], [730, 900], [640, 300], [690, 288],
    ];
    return trees.concat(edge);
}

export const TREES: Pt[] = buildTrees();
export const TREE_RADIUS = 6;
export const TREE_HEIGHT_M = 8;

// ---------- Sun ----------

export type DateKey = "mar" | "jun" | "nov";

// Solar declination (deg) and equation of time (min) for each date
export const DATES: Record<DateKey, { decl: number; eot: number }> = {
    mar: { decl: 0.6, eot: -7.0 },
    jun: { decl: 23.44, eot: -1.6 },
    nov: { decl: -20.2, eot: 14.0 },
};

/** Sun altitude and azimuth (deg, azimuth clockwise from north) at local clock time (UTC+8). */
export function sunPosition(date: DateKey, clockHours: number) {
    const { decl, eot } = DATES[date];
    const solar = clockHours + (4 * (SITE.lon - 15 * SITE.utcOffset) + eot) / 60;
    const H = (solar - 12) * 15 * rad;
    const phi = SITE.lat * rad;
    const delta = decl * rad;
    const sinAlt = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H);
    const alt = Math.asin(sinAlt);
    const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(delta) * Math.cos(phi)) + Math.PI;
    return { alt: alt / rad, az: az / rad };
}

/** Plan-space vector a shadow is cast along per metre of height. Null when the sun is down. */
export function shadowVector(alt: number, az: number): Pt | null {
    if (alt <= 0.5) return null;
    const k = METRES_TO_UNITS / Math.tan(alt * rad);
    // Sun lies towards (sin az, -cos az) in screen space; shadows fall the other way
    return [-Math.sin(az * rad) * k, Math.cos(az * rad) * k];
}

export function polyPath(pts: Pt[]): string {
    return "M " + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ") + " Z";
}

/** Shadow shapes of a vertical prism: the roof outline moved by v, plus the swept side faces. */
export function prismShadow(pts: Pt[], v: Pt, maxLen = 700): string[] {
    const len = Math.hypot(v[0], v[1]);
    const s = len > maxLen ? maxLen / len : 1;
    const dx = v[0] * s;
    const dy = v[1] * s;
    const moved: Pt[] = pts.map(([x, y]) => [x + dx, y + dy]);
    const out = [polyPath(moved)];
    for (let i = 0; i < pts.length; i++) {
        const j = (i + 1) % pts.length;
        out.push(polyPath([pts[i], pts[j], moved[j], moved[i]]));
    }
    return out;
}

export const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
export function compassKey(az: number) {
    return COMPASS[Math.round((((az % 360) + 360) % 360) / 45) % 8];
}
