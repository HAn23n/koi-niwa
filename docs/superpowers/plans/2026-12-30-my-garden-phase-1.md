# สวนของฉัน ขั้นที่ 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เปิด `/?place=mine` แล้วเจอที่ดิน 16 × 12 เมตรที่มีหลายบ่อ มีปลา กล้องเลื่อน/ซูม/หมุนอิสระได้ พร้อมตัวเลขความลื่นจริงสำหรับตัดสินใจขั้นต่อไป

**Architecture:** ค่าคงที่ที่ผูกกับสระเดิมย้ายไปอยู่ใน `place` ซึ่งสวนดั้งเดิมใช้ค่าเดิมทุกตัว ช่องน้ำบน grid กลายเป็นตารางระยะถึงฝั่งที่ `shoreDist` อ่านอยู่แล้ว ปลา พื้นดิน และผิวน้ำจึงใช้แหล่งเดียวกัน กล้องใหม่เพิ่มมุมหมุนใน `proj`/`rayOf` และคู่ของมันฝั่ง TypeScript

**Tech Stack:** TypeScript, WebGL2 (GLSL ES 3.00), React 19 เฉพาะปุ่ม, Vitest, Playwright

**Spec:** [2026-12-30-my-garden-design.md](../specs/2026-12-30-my-garden-design.md) หัวข้อ "ลำดับงาน" ข้อ 1 และ "เกณฑ์ผ่านขั้นที่ 1"

**ไม่อยู่ในขั้นนี้:** วางหรือย้ายของ ขุด/ถมด้วยแปรง บันทึกสวน แท็บสลับโหมด น้ำตก โมเดลใหม่ และสัตว์อื่น โคมลอย เรือ และฝึกหายใจยังใช้ตำแหน่งเดิม ปรับในขั้นที่ 2

## Global Constraints

- ที่ดิน 16 × 12 เมตร ช่องละ 25 ซม. (64 × 48) จุดกลาง `(0, -3)` คือ x −8..8 และ z −9..3
- น้ำทุกบ่อที่ y = 0
- ปลาอยู่ในบ่อที่มีจุดห่างฝั่งอย่างน้อย 0.45 เมตร และเป้าหมายของปลาห่างฝั่งเกิน 0.28 เมตร
- ตารางคลื่นของที่ดินใหม่ 1280 × 960
- ไม่แก้ `src/scenes/ground.ts`, `canopy.ts`, `foliage.ts`, `corner.ts` และไม่ `git add` อะไรใน `tests/visual/baseline` ที่มีอยู่เดิม
- ในโหมดดั้งเดิม ลำดับการเรียก `Math.random` ต้องไม่เปลี่ยน ภาพอ้างอิงขึ้นกับลำดับนี้
- ไม่เพิ่ม runtime dependency ทุกข้อความบนจอมีไทยและอังกฤษ โค้ด คอมเมนต์ และ commit เป็นอังกฤษ
- ทิศ dependency: ui → app → services → engine ↔ scenes → domain → shared
- วัตถุการ์ดจอทุกชิ้นลงทะเบียนผ่าน `src/engine/gpu.ts`
- **ห้าม push** จนกว่าเจ้าของจะอนุญาต push เข้า `main` ขึ้นเว็บจริงทันที
- ก่อน commit ทุกครั้ง: `npm run typecheck && npm run lint && npm run format:check && npm test` ต้องผ่าน และ commit จบด้วย `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`

## Review Focus

1. เปิดสวนใหม่แล้วกลับสวนเดิม: การตั้งค่า ปลา และระดับคุณภาพของสวนเดิมต้องไม่เปลี่ยน (Task 6)
2. โยนอาหารลงบ่ออื่นหรือบ่อประดับ: ปลาไม่ว่ายชนฝั่งไปหา (Task 3)
3. การ์ดจอหลุดระหว่างอยู่สวนใหม่: กลับมาเป็นสวนใหม่ ไม่ใช่สระเดิม (Task 8)
4. มือถือแนวตั้ง: จุดกลางกล้องยังอยู่กลางจอ หมุนแล้วไม่หลุดที่ดิน (Task 4)
5. ใช้สองนิ้วหรือคลิกขวาแล้วปล่อย: ต้องไม่นับเป็นการแตะให้อาหาร และเมนูคลิกขวาไม่เด้ง (Task 7)

## ไฟล์

| ไฟล์                                       | หน้าที่                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| สร้าง `src/domain/place.ts`                | สวนที่ใช้อยู่ และตัวเลขของกรอบน้ำ คลื่น เงา และระยะกล้อง                                                               |
| สร้าง `src/domain/garden/cells.ts`         | ขนาด grid การระบายช่องน้ำ และบ่อเริ่มต้น                                                                           |
| สร้าง `src/domain/garden/ponds.ts`         | ช่องน้ำ → ขอบมน → ระยะถึงฝั่งและหมายเลขบ่อ                                                                         |
| สร้าง `src/domain/garden/plot.ts`          | เปิด/ปิดที่ดินใหม่                                                                                                 |
| สร้าง `src/domain/garden/orbit.ts`         | ตำแหน่ง ซูม และทิศของกล้องใหม่                                                                                    |
| สร้าง `src/scenes/plot.ts`                 | พื้นดินและใบไม้จำลองสำหรับวัดความลื่น                                                                                |
| สร้าง `src/ui/components/PlotControls.tsx` | ปุ่มหมุนและซูม                                                                                                   |
| แก้ `src/domain/`                          | `pond.ts` `fish.ts` `camera.ts` `world.ts` `update.ts` `interactions.ts`                                     |
| แก้ `src/engine/`                          | `shaders/{chunks,composite,waves,underwater}.ts` `uniforms.ts` `water.ts` `shadow.ts` `scene.ts`             |
| แก้ `src/app/`, `src/services/`, `src/ui/` | `main.tsx` `pond.ts` `applySettings.ts` `input.ts` `actions.ts` `storage.ts` `App.tsx` `i18n/*` `styles.css` |

---

### Task 1: จุดตั้งต้นที่ย้อนกลับได้

**Files:** Commit: `docs/superpowers/`

- [ ] **Step 1:** `git tag classic-v1 19863c4` แล้ว `git switch -c my-garden`
- [ ] **Step 2:** `npm ci` แล้ว `npx playwright install chromium`
- [ ] **Step 3:** รัน `npm run typecheck`, `npm run lint`, `npm test` บนโค้ดที่ยังไม่แก้ คาดว่าผ่านทั้งหมด ถ้าไม่ผ่าน ให้หยุดและรายงาน
- [ ] **Step 4:** รัน `npm run test:visual` ภาพอ้างอิงทำบน Linux ถ้าบางภาพไม่ผ่านบน Windows ให้รัน `npm run test:visual -- --update-snapshots` แล้วใช้ภาพชุดนั้นเทียบในเครื่องนี้โดยไม่ `git add` และจดชื่อภาพที่ต่างลงผลวัดใน Task 9
- [ ] **Step 5:** `git add docs/superpowers && git commit -m "Plan a garden the player lays out"`

### Task 2: `place` และบ่อจากช่องน้ำ

**Files:**

- Create: `src/domain/place.ts`, `src/domain/garden/cells.ts`, `src/domain/garden/ponds.ts`
- Modify: `src/domain/pond.ts` (`navGrid`, `shoreDist`, `clearance`, `randomSpot`, `onDeck`, `swimDist`)
- Test: `tests/unit/ponds.test.ts`

**Interfaces (Produces):**

```ts
// place.ts
export interface Place {
  kind: 'classic' | 'mine';
  /** What the waves and the shore map cover: x, z, width, depth. */
  frame: readonly [number, number, number, number];
  sim: readonly [number, number];
  /** Spring of the wave equation. Scaled with the cell size, so waves keep their speed. */
  spring: number;
  shoreMap: readonly [number, number];
  /** Middle and 1 / half of the depth range, in metres from the camera. */
  depth: readonly [number, number];
  /** How far a tap reaches along a ray. */
  reach: number;
  shadow: { center: readonly [number, number, number]; half: number; depth: number };
}
export const place: Place; // starts as classic
export const choosePlace: (kind: Place['kind']) => void;

// pond.ts
export interface Basin {
  id: number;
  area: number;
  spots: number[][];
} // spots: [x, z], more than 0.28 m from shore
export interface Shore {
  x0: number;
  z0: number;
  w: number;
  h: number;
  nx: number;
  nz: number;
  d: Float32Array; // metres to the shore, positive in water
  basin: Uint8Array | null; // which basin a sample belongs to, 0 = none
  basins: Basin[];
}
export const setShore: (s: Shore | null) => void; // null = the classic pond
export const basins: () => Basin[]; // [] in the classic garden
export const basinAt: (x: number, z: number) => number; // always 0 in the classic garden
export function randomSpot(basin?: number): number[];

// garden/cells.ts
export const COLS = 64,
  ROWS = 48,
  CELL = 0.25,
  PLOT = [-8, -9, 16, 12] as const;
export const emptyCells: () => Uint8Array; // row by row from (x, z) = (-8, -9); 1 = water
/** Sets every cell whose middle lies within r of (x, z). Changes `cells`. */
export function paint(cells: Uint8Array, x: number, z: number, r: number, value: 0 | 1): void;
export const starterCells: () => Uint8Array;

// garden/ponds.ts
export function buildShore(cells: Uint8Array): Shore;
```

ค่าใน `place`:

| ค่า                                   | classic                            | mine                     |
| ------------------------------------ | ---------------------------------- | ------------------------ |
| `frame`                              | `POOL_X0, POOL_Z0, POOL_W, POOL_H` | `-8, -9, 16, 12`         |
| `sim`                                | 640, 412                           | 1280, 960                |
| `spring`                             | 0.3                                | 0.18                     |
| `shoreMap`                           | 155, 100                           | 320, 240                 |
| `depth`                              | 5.2, 0.2                           | 12.2, 1 / 12             |
| `reach`                              | 14                                 | 40                       |
| `shadow` (`center`, `half`, `depth`) | `[0, 0.7, -4.4]`, 4.6, 6           | `[0, 0.7, -3]`, 10.5, 14 |

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน** ใน `tests/unit/ponds.test.ts` โดยมี `afterEach` เรียก `setShore(null)` และ `choosePlace('classic')`

```ts
const block = () => {
  // 4 x 3 metres of water around the middle of the plot
  const c = emptyCells();
  for (let j = 18; j < 30; j++) for (let i = 24; i < 40; i++) c[j * COLS + i] = 1;
  return c;
};
it('measures the way to the shore', () => {
  setShore(buildShore(block()));
  expect(Math.abs(shoreDist(0, -3) - 1.5)).toBeLessThan(0.08);
  expect(Math.abs(shoreDist(-1.5, -3) - 0.5)).toBeLessThan(0.05);
  expect(Math.abs(shoreDist(-2.5, -3) + 0.5)).toBeLessThan(0.05);
});
it('rounds corners', () => {
  setShore(buildShore(block()));
  expect(shoreDist(-1.97, -4.47)).toBeLessThan(0);
});
it('keeps two basins apart although a stream joins them', () => {
  setShore(buildShore(starterCells()));
  expect(basins()).toHaveLength(2);
  const big = basinAt(0, -3),
    small = basinAt(5.2, -6.2);
  expect(big && small && big !== small).toBeTruthy();
  expect(shoreDist(3.35, -4.85)).toBeGreaterThan(0); // the stream is water
});
it('gives a pond too small for fish no number', () => {
  setShore(buildShore(starterCells()));
  expect(shoreDist(-5.5, -0.5)).toBeGreaterThan(0);
  expect(basinAt(-5.5, -0.5)).toBe(0);
});
it('keeps land around the edge of the plot', () => {
  setShore(buildShore(emptyCells().fill(1)));
  for (const [x, z] of [
    [-7.95, -3],
    [7.95, -3],
    [0, -8.95],
    [0, 2.95],
  ])
    expect(shoreDist(x, z)).toBeLessThan(0);
});
it('offers spots in the basin that was asked for', () => {
  setShore(buildShore(starterCells()));
  for (const b of basins())
    for (let i = 0; i < 200; i++) {
      const [x, z] = randomSpot(b.id);
      expect(basinAt(x, z)).toBe(b.id);
      expect(shoreDist(x, z)).toBeGreaterThan(0.25);
    }
});
it('leaves the classic pond as it was', () => {
  const before = shoreDist(-0.4, -2.6);
  setShore(buildShore(starterCells()));
  setShore(null);
  expect(shoreDist(-0.4, -2.6)).toBe(before);
  expect(basins()).toEqual([]);
  expect(basinAt(-0.4, -2.6)).toBe(0);
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/ponds.test.ts` คาดว่า FAIL เพราะยังไม่มีโมดูล
- [ ] **Step 3: เขียน `place.ts` และ `cells.ts`** `starterCells` ระบายวงกลม `(x, z, r)`: บ่อใหญ่ `(0, -3, 1.9)` `(1.2, -2.6, 1.7)` `(-1.4, -3.3, 1.5)` บ่อเล็ก `(5.2, -6.2, 1.1)` บ่อประดับ `(-5.5, -0.5, 0.4)` และลำธารรัศมี 0.25 ทุก 10 ซม. (แคบกว่าเกณฑ์ 0.28 เมตร บ่อจึงไม่รวมกัน) จาก `(2.2, -4)` ถึง `(4.5, -5.7)`
- [ ] **Step 4: แก้ `pond.ts`** ให้ตารางเดิมกลายเป็น `Shore` ของสวนดั้งเดิม โดยสูตรใน `shoreDist` คงเดิมแต่อ่าน `x0, z0, w, h, nx, nz, d` จากตารางที่ใช้อยู่ เมื่อมีตารางอื่น: `swimDist` และ `clearance` คืน `shoreDist`, `onDeck` คืน `false`, และ `randomSpot(basin)` สุ่มจาก `spots` ถ้าไม่ระบุบ่อให้สุ่มบ่อตามพื้นที่ก่อน เส้นทางของสวนดั้งเดิมไม่เปลี่ยนแม้แต่ลำดับสุ่ม
- [ ] **Step 5: เขียน `buildShore`** บนจุดตัวอย่าง 256 × 192 (ห่างกัน 62.5 มม. อยู่กลางช่องย่อย):
  1. คัดลอกช่องน้ำและบังคับวงนอกสุดหนึ่งช่องเป็นดิน
  2. ขยายเป็น 0/1 ต่อจุด แล้วเบลอแบบ Gaussian แยกแกน sigma 2 จุด รัศมี 5 จุด ฝั่งคือค่า 0.5
  3. หาจุดตัดของค่า 0.5 บนเส้นระหว่างจุดข้างเคียงด้วยการประมาณเชิงเส้น เก็บจุดที่ใกล้สุดให้จุดทั้งสองข้าง
  4. กวาดหาจุดฝั่งที่ใกล้สุดสองรอบ (8SSED: ไปข้างหน้าและย้อนกลับ ดูเพื่อนบ้าน 8 ทิศ) ระยะคือระยะจริงถึงจุดฝั่งนั้น เครื่องหมายบวกเมื่อค่าเบลอเกิน 0.5
  5. ระบายกลุ่มจุดที่ลึกเกิน 0.28 เมตรแบบ 4 ทิศ กลุ่มที่จุดลึกสุดถึง 0.45 เมตรได้หมายเลข 1, 2, … ที่เหลือเป็น 0
  6. ขยายหมายเลขออกไปทั่วน้ำตื้นด้วย breadth-first โดยไม่ข้ามดิน `area` นับน้ำทุกจุดของบ่อ × 0.0625²
- [ ] **Step 6:** `npx vitest run` คาดว่าผ่านทั้งหมด รวมเทสต์เดิมของสระและปลา
- [ ] **Step 7:** `git commit -m "Shape ponds from cells of a grid"`

### Task 3: ปลาอยู่ในบ่อของตัวเอง

**Files:**

- Create: `src/domain/garden/plot.ts`
- Modify: `src/domain/fish.ts` (`Fish`, `makeFish`, `stepFish`, `syncFry`), `src/domain/world.ts` (`ripple`), `src/domain/update.ts` (ฝน)
- Test: `tests/unit/plot.test.ts`

**Interfaces:**

- Consumes: `buildShore`, `starterCells`, `setShore`, `basins`, `basinAt`, `choosePlace`
- Produces: `openPlot(cells?: Uint8Array): void`, `closePlot(): void`, และช่องใหม่ `Fish.home: number` (0 ในสวนดั้งเดิม)

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน** `beforeEach`: `openPlot(); setFish(0); setFish(20)` `afterEach`: `vi.restoreAllMocks(); setFish(0); closePlot(); pond.pellets.length = drops.length = 0` และคืนค่า `settings`

```ts
it('spreads the fish over the ponds by size', () => {
  const [a, b] = [...basins()].sort((p, q) => q.area - p.area);
  const count = (id: number) => fish.filter((f) => f.home === id).length;
  expect(count(a.id)).toBeGreaterThan(count(b.id));
  expect(count(b.id)).toBeGreaterThan(0);
  expect(count(a.id) + count(b.id)).toBe(20);
});
it('keeps every fish at home for ten minutes', () => {
  for (let i = 0; i < 10 * 60 * 30; i++) {
    for (const f of fish) stepFish(f, 1 / 30);
    drops.length = 0;
  }
  for (const f of fish) {
    expect(basinAt(f.x, f.z)).toBe(f.home);
    expect(shoreDist(f.x, f.z)).toBeGreaterThan(-0.15);
  }
});
it.each([
  [5.2, -6.2],
  [-5.5, -0.5],
])('swims the same with or without food it cannot reach', (x, z) => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5); // restored in afterEach
  const f = fish.find((q) => q.home === basinAt(0, -3))!,
    start = structuredClone(f);
  const swim = (food: boolean) => {
    Object.assign(f, structuredClone(start));
    pond.pellets.length = 0;
    if (food) pond.pellets.push({ x, z, h: 0, v: 0, t: 22 });
    for (let i = 0; i < 120; i++) stepFish(f, 1 / 60);
    return [f.x, f.z, f.a];
  };
  expect(swim(true)).toEqual(swim(false));
});
it('uses the starter ponds when none can hold a fish', () => {
  openPlot(emptyCells());
  expect(basins()).toHaveLength(2);
});
it('makes rings where the drop fell', () => {
  drops.length = 0;
  ripple(5, 1, 0.05, 0.01);
  expect(drops[0].slice(0, 2)).toEqual([13, 10]);
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/plot.test.ts` คาดว่า FAIL
- [ ] **Step 3: เขียน `plot.ts`** `openPlot` เรียก `choosePlace('mine')` และ `setShore(buildShore(cells))` ถ้าไม่มีบ่อที่ปลาอยู่ได้ให้ใช้ `starterCells()` `closePlot` คืนทั้งสองค่า
- [ ] **Step 4: แก้ปลา** ปลาใหม่เลือกบ่อที่มีจำนวนปลา ÷ พื้นที่ต่ำสุด ลูกปลาใช้บ่อของแม่ ในที่ดินใหม่ทุกตัวเริ่มที่ `randomSpot(home)` ไม่ใช่ `START` เป้าหมายใหม่ทุกครั้งใช้ `randomSpot(f.home)` อาหารและ `pond.hover` นับเฉพาะเมื่อ `basinAt(...) === f.home` (สวนดั้งเดิมเป็น 0 ทั้งสองข้าง จึงเหมือนเดิม)
- [ ] **Step 5: แก้น้ำ** `ripple` ใช้ต้นทางของ `place.frame` ฝนในที่ดินใหม่สุ่มทั่ว `place.frame` จำนวนคูณด้วยอัตราส่วนพื้นที่ต่อ 6.2 × 4 และข้ามหยดที่ตกบนดิน เส้นทางฝนของสวนดั้งเดิมคงเดิม
- [ ] **Step 6:** `npm test` คาดว่าผ่านทั้งหมด
- [ ] **Step 7:** `git commit -m "Keep every koi in its own pond"`

### Task 4: กล้องเลื่อน ซูม และหมุน (ฝั่ง TypeScript)

**Files:**

- Create: `src/domain/garden/orbit.ts`
- Modify: `src/domain/camera.ts`, `src/domain/interactions.ts`, `src/shared/projection.ts` (export `CAM_PITCH`)
- Test: `tests/unit/orbit.test.ts`

**Interfaces (Produces):**

```ts
// orbit.ts, which must not import camera.ts
export const orbit: { x: number; z: number; height: number; goalHeight: number; yaw: number; goalYaw: number };
export const resetOrbit: () => void;              // (0, -3), height 5, yaw 0
/** Turns by any angle, in radians. `atOnce` follows a finger or the mouse; otherwise it eases. */
export const turnPlot: (by: number, atOnce?: boolean) => void;
export const zoomPlot: (factor: number) => void;  // goalHeight kept within 3..8
export const moveOrbit: (x: number, z: number) => void; // kept within PLOT
export const stepOrbit: (dt: number) => boolean;  // true when the pose changed since the last call, also by hand
export const orbitPose: () => { p: number[]; yaw: number };
// camera.ts
cam.yaw: number;                                  // 0 in the classic garden
// interactions.ts
export const plotPoint: (sx: number, sy: number) => number[] | null;      // the ground under a point of the screen
export const dragPlot: (grabbed: number[], sx: number, sy: number) => void; // brings it back under the pointer
```

นิยามมุมหมุนที่ TypeScript และ GLSL ต้องตรงกัน ให้ `c = cos(yaw)`, `s = sin(yaw)`:

```
world → view:  vx = c*x - s*z     vz = s*x + c*z
view → world:  x = c*vx + s*vz    z = -s*vx + c*vz
กล้อง:  p = (x + s*b, height, z + c*b)   โดย b = height / tan(CAM_PITCH)
```

`goalYaw` รับมุมใดก็ได้และไม่วนกลับเป็น 0 กล้องจึงไม่หมุนย้อนเมื่อครบรอบ `atOnce` ตั้งทั้ง `yaw` และ `goalYaw` ทันที ทั้ง `yaw` และ `height` เข้าหาเป้าด้วย `1 - exp(-6 * dt)` และเข้าที่เมื่อเหลือไม่ถึง 0.0008 ถ้า `world.reducedMotion` ให้กระโดดทันที

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน** `beforeEach`: `openPlot(); resetOrbit(); setView('pond', true)` `afterEach`: `closePlot(); setView('pond', true)` ตัวช่วย `settle()` เรียก `stepCam(1 / 60)` 300 ครั้ง

```ts
describe.each([
  [1920, 1080],
  [390, 844],
  [844, 390],
])('in a window of %i x %i', (w, h) => {
  beforeEach(() => {
    Object.assign(viewport, { w, h, panX: 0.5, panY: 0.5 });
    updateRect();
  });
  it.each([0, 0.4, 1.3, 2.5, 4, 5.9])('looks at the same place turned by %f', (angle) => {
    moveOrbit(3, -5);
    turnPlot(angle);
    settle();
    const [x, z] = plotPoint(w / 2, h / 2)!;
    expect(x).toBeCloseTo(3, 2);
    expect(z).toBeCloseTo(-5, 2);
  });
  it.each([0, 0.4, 1.3, 2.5, 4, 5.9])('finds a point again turned by %f', (angle) => {
    turnPlot(angle);
    settle();
    const [sx, sy] = worldToScreen(0.4, 0, -2.6),
      hit = plotPoint(sx, sy)!;
    expect(hit[0]).toBeCloseTo(0.4, 4);
    expect(hit[1]).toBeCloseTo(-2.6, 4);
  });
  it('drags the ground along with the pointer', () => {
    turnPlot(0.7);
    settle();
    const grabbed = plotPoint(w / 2, h / 2)!;
    dragPlot(grabbed, w / 2 + 40, h / 2 + 25);
    const now = plotPoint(w / 2 + 40, h / 2 + 25)!;
    expect(now[0]).toBeCloseTo(grabbed[0], 3);
    expect(now[1]).toBeCloseTo(grabbed[1], 3);
  });
});
it('stays over the plot and within its zoom', () => {
  moveOrbit(99, -99);
  expect([orbit.x, orbit.z]).toEqual([8, -9]);
  zoomPlot(100);
  expect(orbit.goalHeight).toBe(8);
  zoomPlot(0.001);
  expect(orbit.goalHeight).toBe(3);
});
it('turns on past a full circle', () => {
  for (let i = 0; i < 9; i++) turnPlot(Math.PI / 4);
  settle();
  expect(orbit.yaw).toBeCloseTo((9 * Math.PI) / 4, 3);
});
it('follows the hand without easing', () => {
  turnPlot(0.3, true);
  expect([orbit.yaw, orbit.goalYaw]).toEqual([0.3, 0.3]);
});
it('rests when nothing moves', () => {
  settle();
  cam.moved = false;
  stepCam(1 / 60);
  expect(cam.moved).toBe(false);
});
it('leaves the classic camera alone', () => {
  closePlot();
  setView('pond', true);
  expect(cam).toMatchObject({ p: [0, 3, 0], a: 0.715, yaw: 0 });
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/orbit.test.ts` คาดว่า FAIL
- [ ] **Step 3: เขียนกล้อง** `camRay` และ `camPix` ใช้ `cam.yaw` ตามนิยามข้างบน `camHit` ใช้ `place.reach` แทน 14 ในที่ดินใหม่ `stepCam` เรียก `stepOrbit` แล้วคัดลอก `orbitPose()` ส่วน `snapTo` คัดลอกทันที และ `updateRect` ใช้ pan 0.5 ทั้งสองแกน `dragPlot` เลื่อนจุดกลางด้วยผลต่างของจุดที่จับกับจุดใต้นิ้ว อัปเดต `cam` ทันที และตั้ง `cam.moved` ใน `tap` ใช้ `place.reach / 2` แทน 7
- [ ] **Step 4:** `npm test` คาดว่าผ่านทั้งหมด
- [ ] **Step 5:** `git commit -m "Add a camera that turns, zooms and moves over the plot"`

### Task 5: Shader รับกล้องและกรอบน้ำเป็นค่า

**Files:** Modify: `src/engine/shaders/{chunks,composite,waves,underwater}.ts`, `src/engine/{uniforms,water,shadow}.ts`

**Interfaces:**

- Consumes: `place`, `cam.yaw`
- Produces: uniform `uYaw` (vec2: cos, sin), `uDepth` (vec2), `uGR` (vec4 = `place.frame`), `uSim` (vec2 = 1 / `place.sim`), `uFree` (0 = สวนดั้งเดิม, 1 = ที่ดินใหม่) ตั้งใน `bindProgram` และใน `simStep` สำหรับโปรแกรมคลื่น

- [ ] **Step 1: กล้องใน `chunks.ts`** ใส่ `uYaw` และ `uFree` ใน `CAMU` และ `uDepth`, `uGR` ใน `CAM` โดย `#define GR uGR` แทนค่าคงที่

```glsl
vec2 toView(vec2 p) { return vec2(uYaw.x*p.x-uYaw.y*p.y, uYaw.y*p.x+uYaw.x*p.y); }
vec2 fromView(vec2 p) { return vec2(uYaw.x*p.x+uYaw.y*p.y, -uYaw.y*p.x+uYaw.x*p.y); }
```

`proj` หมุน `d.xz = toView(d.xz)` ก่อนคำนวณ และใช้ `(zc-uDepth.x)*uDepth.y*zc` เป็นความลึก `rayOf` หมุน xz ของผลลัพธ์ด้วย `fromView` `mainUV` คืน `vec2(.5, .62)` เมื่อ `uFree>.5` ค่านี้ให้น้ำลึก ความสงบ และแสงสะท้อนแบบกลางภาพ โดยไม่มีกรวดมุมซ้ายล่าง

- [ ] **Step 2: ตำแหน่งตายตัวใน `chunks.ts`** คูณ `b` ใน `gobo` ด้วย `(1.-uFree)` ให้ตัวหารตามระยะข้างใน `mistD` เป็น 1 เมื่อ `uFree` และให้ `shad` คืน 1 เมื่ออยู่นอกแผนที่เงาในที่ดินใหม่
- [ ] **Step 3: `composite.ts`** คำนวณความเอียงของน้ำในแกนโลก แล้วแปลงเป็นแกนกล้องครั้งเดียว:
  - `dh`, วงฝึกหายใจ และลวดลาย (`ambient`, `bn`, `en`) อ่านจาก `P` เหมือนเดิม ลายจึงติดอยู่กับน้ำและไม่ไหลตอนหมุน
  - `vec2 sw = ambient(P, uT)*calm*(1.-.25*uWet)+dh*.75; vec2 s = toView(sw);`
  - ใช้ `sw` เมื่อบวกกับพิกัดโลก: `cq`, `bn`, `en`, `fp`, `dp` และใน `Nn`
  - ใช้ `s` เมื่อผูกกับจอ: `rf`, `ru`, `ev+s.y`, พระจันทร์ และประกายของมัน ส่วน `crest` ใช้ `toView(dh)`
  - คูณ `under` ด้วย `(1.-uFree)` และใช้ `uSim` แทน `SIM_W`/`SIM_H`
- [ ] **Step 4: คลื่น** `waves.ts` ใช้ `uSim`, `GR.zw` และ uniform `uSpring` แทน `.30` เพิ่ม `uSdf` และเมื่อ `uFree>.5` คูณ `n` ด้วย `smoothstep(-.03, .02, sd)` เพื่อไม่ให้คลื่นลอดใต้ดิน `water.ts` สร้างขนาดตาม `place.sim` และ `place.shoreMap` ตอน `create` `underwater.ts` ใช้ `uSim`
- [ ] **Step 5: เงา** `shadowMatrix` อ่านค่าจาก `place.shadow`
- [ ] **Step 6: พิสูจน์ว่าสวนเดิมไม่เปลี่ยน** ปิด dev server ที่เปิดค้าง แล้วรัน `npm run test:visual` คาดว่าผลเท่ากับ Task 1 Step 4 ทุกภาพ ถ้าต่าง ให้หาสาเหตุ ห้ามอัปเดตภาพ
- [ ] **Step 7:** `git commit -m "Let the shaders take the camera's turn and the water's frame"`

### Task 6: เห็นที่ดินใหม่บนจอ

**Files:**

- Create: `src/scenes/plot.ts`
- Modify: `src/engine/scene.ts` (`solidMeshes`, `leafParts`), `src/app/pond.ts` (`steps`), `src/app/applySettings.ts`, `src/services/storage.ts`, `src/main.tsx`, `src/ui/tabs/PrefsTab.tsx`
- Test: `tests/unit/storage.test.ts`, `tests/unit/plot.test.ts`

**Interfaces:**

- Consumes: `openPlot`, `place`, `ground` จาก `domain/terrain.ts`
- Produces: `plotScene(): { ground: Mesh; plants: LeafBatch[] }`

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// storage.test.ts
it('starts the new plot with fish of its own', () => {
  pets[0].name = 'Taro';
  pets[0].meals = 42;
  saveNow();
  pets[0].name = 'fresh';
  pets[0].meals = 0;
  openPlot();
  loadSave();
  expect(pets[0]).toMatchObject({ name: 'fresh', meals: 0 });
  closePlot();
  loadSave();
  expect(pets[0]).toMatchObject({ name: 'Taro', meals: 42 });
});
it('never writes over the classic garden from the new plot', () => {
  saveNow();
  saveTier(1);
  const before = new Map(memory);
  openPlot();
  settings.theme = 'winter';
  pets[0].meals = 50;
  saveNow();
  saveTier(2);
  closePlot();
  expect(new Map(memory)).toEqual(before);
});
// plot.test.ts
it('grows as many leaves as the classic garden, all on dry land', () => {
  const { plants } = plotScene();
  const triangles = plants.reduce((n, b) => n + (b.n * b.cnt) / 3, 0);
  expect(triangles).toBeGreaterThan(1_000_000);
  for (const b of plants) {
    expect(b.bins).toHaveLength(1);
    for (let i = 0; i < b.n; i++) expect(shoreDist(b.d[i * 16], b.d[i * 16 + 2])).toBeLessThan(0);
  }
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/storage.test.ts tests/unit/plot.test.ts` คาดว่า FAIL
- [ ] **Step 3: กันเซฟ** `restore` ข้าม `pets` เมื่อ `place.kind === 'mine'` สวนใหม่จึงเริ่มด้วยปลาเริ่มต้นห้าตัว `saveNow` และ `saveTier` ไม่เขียนเมื่อ `place.kind === 'mine'` การเก็บปลาและสวนของโหมดใหม่เป็นงานขั้นที่ 2 ปุ่มนำเข้าและส่งออกเซฟใน `src/ui/tabs/PrefsTab.tsx` เป็น `disabled` ในที่ดินใหม่ เพราะค่าที่ถูกทับใน Step 6 จะติดไปกับไฟล์ และไฟล์ที่นำเข้าจะไม่ถูกเก็บ
- [ ] **Step 4: เขียน `plotScene`** (ใช้ `once`)
  - **พื้น:** mesh เดียวจากรายการพิกัด x และ z ในที่ดินห่างกัน 62.5 มม. นอกที่ดินห่างกัน 2 เมตรออกไป 14 เมตรทุกด้าน จึงไม่มีรอยต่อ ความสูงใช้ `ground(x, z)` โดยไม่บวก `mound` และช่อง `pathW` เป็น 0 (ทั้งสองผูกกับสวนเดิม) วัสดุ 0 ค่า `v` เป็น 0.85 ในที่ดินและ 0.4 นอกที่ดิน (โทนพื้นป่ามืด)
  - **ใบไม้จำลอง:** หนึ่ง `leafBatch(4, 2, …)` ต่อผืน 2 × 2 เมตร สุ่มด้วย `createRng(2026)` เฉพาะจุดที่ `shoreDist < -0.25` สูง 0–0.5 เมตร ผืนละไม่เกิน 2,200 ใบเพื่อให้มี bin เดียว (`intoBins` แบ่งตามกล้องเดิม) ปรับจำนวนต่อผืนจนรวมเกินหนึ่งล้านสามเหลี่ยม ใส่คอมเมนต์ `// shortcut: stand-in leaves that only weigh as much as a full garden, replaced by placed plants in phase 2`
- [ ] **Step 5: ต่อเข้ากับเอนจิน** ในที่ดินใหม่ `solidMeshes()` คืนเฉพาะพื้น และ `leafParts()` คืนเฉพาะ `plants` ด้วย `share` และ `grow` ตามคุณภาพ `steps` ใน `app/pond.ts` เหลือ `[plotScene]`
- [ ] **Step 6: ปิดของที่ผูกกับสระเดิม** ต้น `applySettings()` ในที่ดินใหม่ทับค่าต่อไปนี้: `turtle bird birdPair cat ducks rabbit squirrel owl torii snowman waterfall toro shishi glowShroom lotus lamps floatLamps wagasa frog` เป็น `false`, `flies butts fireflies leaves` เป็น 0 และ `view` เป็น `'pond'`
- [ ] **Step 7: ทางเข้า** `main.tsx` เรียก `openPlot()` ก่อน `loadSave()` เมื่อ URL มี `place=mine`
- [ ] **Step 8:** `npm test` คาดว่าผ่าน แล้วเปิด `http://localhost:5173/?place=mine` ด้วย `npm run dev` คาดว่าเห็นสามบ่อ ลำธาร และปลาในบ่อใหญ่กับบ่อเล็ก console ไม่มี error
- [ ] **Step 9:** `git commit -m "Show the new plot behind ?place=mine"`

### Task 7: ควบคุมกล้องด้วยเมาส์ นิ้ว และปุ่ม

**Files:**

- Create: `src/ui/components/PlotControls.tsx`
- Modify: `src/app/input.ts`, `src/app/actions.ts`, `src/ui/App.tsx`, `src/ui/components/Icon.tsx`, `src/ui/i18n/{th,en}.ts`, `src/ui/styles.css`
- Test: `tests/visual/plotInput.spec.ts`, `tests/e2e/plot.spec.ts`

**Interfaces:**

- Consumes: `turnPlot`, `zoomPlot`, `plotPoint`, `dragPlot`
- Produces: `turnView(by: number)` (เรเดียน), `zoomView(factor: number)` ใน `actions.ts`

ข้อความ (`plot` ใน i18n):

| key         | th       | en          |
| ----------- | -------- | ----------- |
| `controls`  | มุมมองสวน | Garden view |
| `turnLeft`  | หมุนซ้าย   | Turn left   |
| `turnRight` | หมุนขวา   | Turn right  |
| `zoomIn`    | ซูมเข้า    | Zoom in     |
| `zoomOut`   | ซูมออก    | Zoom out    |

- [ ] **Step 1: เขียนเทสต์ท่านิ้วที่ยังไม่ผ่าน** ใน `plotInput.spec.ts` เปิดด้วย `openLab` โหลดโมดูลจาก dev server แล้ว `openPlot()` เรียก `listenToCanvas(canvas, signal)` แทน `canvas.setPointerCapture` ด้วยฟังก์ชันว่าง และส่ง `PointerEvent` เอง ตรวจ:
  - สองนิ้วห่างจาก 100 เป็น 200 พิกเซลแล้วปล่อยทั้งคู่: `orbit.goalHeight` จาก 5 เป็น 3 (2.5 ถูกจำกัด) และ `pond.pellets.length` เป็น 0
  - ลากหนึ่งนิ้ว 60 พิกเซล: `orbit.x` เปลี่ยน และ `pellets` เป็น 0
  - แตะหนึ่งครั้งที่พิกัดจอของ `(0, -3)`: `pellets` มากกว่า 0
  - หมุนล้อเมาส์ `deltaY: 100`: `goalHeight` มากกว่า 5
  - สองนิ้วห่างเท่าเดิมแต่บิดตามเข็ม 30°: `orbit.yaw` เพิ่มราว 0.52 และ `pellets` เป็น 0
  - คลิกขวาค้างแล้วลากไปขวา 100 พิกเซล: `orbit.yaw` ลดราว 0.6, `orbit.x` เท่าเดิม, `pellets` เป็น 0 และ `contextmenu` ถูก `preventDefault`
- [ ] **Step 2: เขียน e2e ที่ยังไม่ผ่าน** ใน `plot.spec.ts`
  - `openPond(page, '/?place=mine')` แล้วเห็นปุ่มทั้งสี่ชื่อไทย กด "หมุนขวา" แล้วภาพ canvas เปลี่ยน
  - `openPond(page)` ไม่มีปุ่ม "หมุนขวา"
  - ที่ขนาด 390 × 844 ปุ่มทั้งสี่อยู่ในจอและไม่ทับ `.dock` หรือ `.corner`
- [ ] **Step 3:** รันทั้งสองไฟล์ `npx playwright test plotInput.spec.ts plot.spec.ts` คาดว่า FAIL
- [ ] **Step 4: เขียน input** ในที่ดินใหม่: ลากหนึ่งนิ้วใช้ `plotPoint` ตอนกดและ `dragPlot` ตอนขยับ สองนิ้วใช้ `zoomPlot(ระยะก่อน / ระยะหลัง)` พร้อม `turnPlot(มุมที่เปลี่ยน, true)` โดยมุมมาจาก `atan2(dy, dx)` ของสองนิ้วและแปลงให้อยู่ใน −π..π คลิกขวาลากใช้ `turnPlot(-dx * 0.006, true)` ล้อใช้ `zoomPlot(exp(deltaY * 0.0012))` พร้อม `preventDefault` การแตะนับเฉพาะเมื่อไม่มีนิ้วที่สองตลอดการกดครั้งนั้น สวนดั้งเดิมใช้โค้ดเดิม
- [ ] **Step 5: เขียนปุ่ม** สี่ปุ่มแบบเดียวกับ `Corner` มี `aria-label` และ `title` อยู่มุมซ้ายบน แสดงเมื่อ `place.kind === 'mine'` ซ่อนตาม `data-hidden` และ `data-calm` เพิ่มไอคอน `turnLeft`, `turnRight`, `plus`, `minus` ปุ่มหมุนซ้ายและขวาใช้ `turnView(-Math.PI / 4)` และ `turnView(Math.PI / 4)` ปุ่มซูมใช้ตัวคูณ 0.8 และ 1.25
- [ ] **Step 6:** รันคำสั่งใน Step 3 คาดว่า PASS แล้ว `npm test` เพื่อตรวจคำแปลสองภาษา
- [ ] **Step 7:** `git commit -m "Steer the plot with mouse, fingers and buttons"`

### Task 8: ตรวจภาพหลายมุม หน่วยความจำ และการ์ดจอหลุด

**Files:**

- Create: `tests/visual/plot.spec.ts` และภาพใหม่ `tests/visual/baseline/plot-*.jpg`
- Modify: `tests/leaks/leaks.spec.ts`, `tests/e2e/recovery.spec.ts`

- [ ] **Step 1: ภาพ** ใช้วิธีของ `visual.spec.ts` (เวลาและตัวสุ่มคงที่, 300 ก้าว, `render(true)`) เรียก `openPlot()` ก่อน `startPond` ฉาก: `plot-yaw-0`, `plot-yaw-45`, `plot-yaw-90`, `plot-yaw-160`, `plot-yaw-270`, `plot-far` (สูง 8), `plot-rain` และ `plot-winter` (สองภาพนี้ที่ 45°) หมุนโดยตั้ง มุมด้วย `turnPlot(มุม, true)`
- [ ] **Step 2: ดูภาพทุกใบ** รัน `npx playwright test plot.spec.ts --project=visual --update-snapshots` แล้วเปิดดูทีละภาพ ต้องไม่มี: ขอบที่ดินที่กลายเป็นน้ำ, แถบมืดของสะพานเดิม, กรวดมุมซ้ายล่าง, เงาตัดเป็นเส้นตรง, เงาสะท้อนเอียงผิดทางเมื่อหมุน, คลื่นโผล่ในบ่ออื่น แล้วเปิดหน้าเว็บจริงและดูการหมุนครบรอบหนึ่งครั้ง ลายน้ำต้องไม่ไหลหรือกระโดด แก้จนผ่านก่อนเก็บภาพ
- [ ] **Step 3: หน่วยความจำ** เพิ่มเทสต์ `the new plot leaves nothing behind`: เปิดที่ดินใหม่ เริ่มและหยุดสองรอบ แล้ว `total(await liveObjects(page))` เป็น 0
- [ ] **Step 4: การ์ดจอหลุด** เพิ่มเทสต์ `the new plot comes back after a lost context` ตามรูปแบบใน `recovery.spec.ts` ด้วย `/?place=mine` คาดว่าปุ่ม "หมุนขวา" ยังอยู่ ภาพไม่ดำ และไม่มี error
- [ ] **Step 5:** รัน `npm run test:visual`, `npm run test:leaks`, `npm run test:e2e` คาดว่าผ่าน โดยภาพเดิมให้ผลเท่ากับ Task 1
- [ ] **Step 6:** `git add` เฉพาะไฟล์เทสต์และ `plot-*.jpg` แล้ว `git commit -m "Test the new plot from every side"`

### Task 9: วัดความลื่นและตัดสินใจ

**Files:**

- Modify: `tests/bench/bench.ts`, `docs/architecture.md`
- Create: `docs/superpowers/plans/2026-12-30-my-garden-phase-1-results.md`

- [ ] **Step 1: ขยาย bench** `?place=mine` เรียก `openPlot()` ก่อน `startPond` และพิมพ์เวลาที่ `buildShore` ใช้ `run` และ `cost` รับ `eachFrame?: () => void` เพิ่มแถว "กล้องขยับ" ที่ทำงานทุกเฟรม: สวนดั้งเดิมตั้ง `cam.moved = true` ส่วนที่ดินใหม่เรียก `moveOrbit(Math.sin(t) * 3, -3)` และตั้ง `cam.moved = true` เพิ่มแถว "หมุนไกลสุด" เฉพาะที่ดินใหม่: `orbit.height = orbit.goalHeight = 8` และเรียก `turnPlot(0.015, true)` ทุกเฟรม กล้องจึงหมุนไม่หยุด วัด `auto day`, `sharp day`, `night rain` ทุกแบบ
- [ ] **Step 2: วัดบนเครื่องของเจ้าของ** ด้วยการ์ดจอจริง หน้าต่างอยู่ด้านหน้าตลอด: `/tests/bench/` แล้ว `/tests/bench/?place=mine` จดชื่อการ์ดจอ ขนาด canvas และทุกบรรทัด ตรวจว่าจำนวนสามเหลี่ยมตอนขยับของที่ดินใหม่ไม่น้อยกว่าสวนดั้งเดิม ถ้าน้อยกว่า ให้เพิ่มใบไม้จำลองแล้ววัดใหม่
- [ ] **Step 3: วัดบนมือถือ** รัน `npx vite --host` แล้วให้เจ้าของเปิด `http://<IP เครื่องนี้>:5173/tests/bench/?place=mine` จากมือถือใน Wi-Fi เดียวกัน (Windows อาจถามสิทธิ์ firewall ให้เจ้าของเป็นคนตอบ) แล้วส่งภาพหน้าจอผล ถ้ายังทำไม่ได้ ให้เขียนว่า "ยังไม่ได้วัด" ห้ามประมาณแทน
- [ ] **Step 4: ตัดสินด้วยแถว `auto day`**

| เครื่อง     | ผ่านเมื่อ ทั้งนิ่ง ขยับ และหมุนไกลสุด          |
| --------- | ------------------------------------ |
| ของเจ้าของ | fps ≥ 58 และเฟรมช้า (`late`) ไม่เกิน 2% |
| มือถือ      | fps ≥ 30                             |

ถ้าไม่ผ่านเฉพาะตอนขยับหรือหมุน ให้ `leafParts` ใช้ `share * 0.5` ระหว่างที่กล้องขยับ (`fillGaps` ขยายใบชดเชยอยู่แล้ว) แล้ววัดใหม่หนึ่งครั้ง ถ้ายังไม่ผ่าน หรือไม่ผ่านตอนนิ่ง ให้หยุดและเสนอเจ้าของพร้อมตัวเลข: ลดตารางคลื่น หรือลดที่ดินเหลือ 12 × 9 เมตร ห้ามลดที่ดินเอง ถ้าคอมผ่านแต่มือถือไม่ผ่าน ให้เสนอลดคุณภาพเฉพาะมือถือ และคงที่ดินไว้

- [ ] **Step 5: เขียนผล** ลงไฟล์ผล: ตารางตัวเลขดิบ สิ่งที่ยังไม่ได้วัด ภาพสวนเดิมที่ต่างบน Windows และข้อเสนอสามค่าสำหรับขั้นที่ 2 คือ ขนาดที่ดิน ความละเอียดคลื่น และงบสามเหลี่ยมของของตกแต่ง เพิ่มหัวข้อ `place` และกล้องใหม่สั้น ๆ ใน `docs/architecture.md`
- [ ] **Step 6:** ถ้า Task 1 ทำภาพของ Windows ไว้ ให้คืนภาพเดิมด้วย `git restore tests/visual/baseline` แล้ว `git commit -m "Measure the new plot"`
- [ ] **Step 7: ส่งให้เจ้าของดู** เปิด `/?place=mine` ให้ลองหมุน แล้วถามสองเรื่อง: น้ำดูดีจากทุกมุมไหม และอนุญาตให้ push `my-garden` เปิด draft PR เพื่อให้ CI ตรวจภาพบน Linux ไหม
