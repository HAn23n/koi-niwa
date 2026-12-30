# สวนของฉัน ขั้นที่ 2: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ผู้เล่นจัดสวนเองได้: ขุดและถมบ่อ วาง ย้าย หมุน ลบ และย้อน ด้วยพุ่มไม้ หิน และของแต่ง 29 แบบ แล้วกลับมาเจอสวนเดิมพร้อมปลาของสวนนั้น

**Architecture:** สวนทั้งสวนคือ `Layout` หนึ่งก้อนใน `src/domain/garden/` ทุกการแก้สร้างก้อนใหม่ผ่านกฎชุดเดียว แล้วส่ง event ให้พื้น ผิวน้ำ เงา และเซฟตามไป ของแต่ละแบบปั้นเป็นโมเดลครั้งเดียว แล้ววาดซ้ำโดยส่งตำแหน่งกับมุมหมุนเป็น uniform ช่อง grid วาดทับภาพสุดท้ายด้วย program ของตัวเอง

**Tech Stack:** TypeScript, WebGL2 (GLSL ES 3.00), React 19 เฉพาะถาดและปุ่ม, Vitest, Playwright

**Spec:** [2026-12-30-my-garden-design.md](../specs/2026-12-30-my-garden-design.md) หัวข้อ "ลำดับงาน" ข้อ 2 ผลวัดที่ใช้ตั้งงบ: [ผลขั้นที่ 1](2026-12-30-my-garden-phase-1-results.md)

**ไม่อยู่ในขั้นนี้:** น้ำตก (ขั้น 3) ต้นไม้ ทางกรวด ใบไม้ร่วง และผีเสื้อ (ขั้น 4) สัตว์อื่น (ขั้น 5) การเปิดให้คนทั่วไปใช้ (หลังขั้น 4)

## เรื่องที่ตัดสินไว้ในแผนนี้

| เรื่อง                    | ตัดสินว่า                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| พุ่มไม้และของแต่ง           | เจ้าของขอให้มีหลายแบบ จึงย้ายพุ่ม หิน และรั้วจากขั้น 4 มาขั้นนี้ และเพิ่มของแต่งใหม่                                                |
| พื้นที่ว่างหลังเอาใบชั่วคราวออก | เป็นสนามมอสที่วาดใน shader ไม่เพิ่มสามเหลี่ยม                                                                           |
| พุ่มหนึ่งพุ่ม                 | แกนทึบสีเข้มหุ้มด้วยใบ ใบละ 6 สามเหลี่ยม ทึบจากทุกมุมโดยใช้ใบน้อย และใช้โมเดลเดียวทั้งสี่ฤดู เพราะ shader ใบเปลี่ยนสีและเกาะหิมะให้อยู่แล้ว |
| จำนวนปลา                | แยกตามสวน (`gardenFishN`) เพราะเจ้าของให้ปลาเป็นคนละชุด การตั้งค่าอื่นใช้ร่วมกัน                                            |
| ใบบัว                    | วางได้ 20 ใบ ไม่ใช่ 9 เพราะวาดทีละใบ                                                                                |
| หินเต่า                   | เป็น "หินแบน" ที่วางซ้ำได้ เต่าจะเลือกเกาะก้อนหนึ่งในขั้น 5                                                                  |
| สะพานที่มีของวางอยู่         | ย้ายหรือลบไม่ได้จนกว่าจะเอาของออก พร้อมบอกเหตุผล                                                                       |
| งบของ                   | เริ่มที่ 900,000 สามเหลี่ยมทั้งสวน และไม่เกิน 400 ชิ้น ปรับตามผลวัดใน Task 12                                                 |

## Global Constraints

- ที่ดิน 16 × 12 เมตร ช่องละ 25 ซม. (64 × 48) น้ำทุกบ่อที่ y = 0 ปลาอยู่ในบ่อที่มีจุดห่างฝั่งอย่างน้อย 0.45 เมตร
- หมุนครั้งละ 90° ย้อนได้ 50 ขั้น แปรง 0.5, 1 และ 2 เมตร ของทุกชิ้นฟรี
- ระหว่างจัดสวน การแตะไม่ให้อาหารปลา
- ไม่แก้ `src/scenes/ground.ts`, `canopy.ts`, `foliage.ts`, `corner.ts` และไม่แตะภาพใน `tests/visual/baseline` ที่ไม่ขึ้นต้นด้วย `plot-`
- สวนดั้งเดิมหน้าตาเหมือนเดิม และลำดับการเรียก `Math.random` ในโหมดนั้นไม่เปลี่ยน
- ไม่เพิ่ม runtime dependency ทุกข้อความบนจอมีไทยและอังกฤษ โค้ด คอมเมนต์ และ commit เป็นอังกฤษ
- ทิศ dependency: ui → app → services → engine ↔ scenes → domain → shared `src/domain` ไม่มี DOM, WebGL หรือ timer
- วัตถุการ์ดจอทุกชิ้นลงทะเบียนผ่าน `src/engine/gpu.ts` React ไม่ทำงานในลูปเฟรม ของที่ขยับทุกเฟรมไม่อยู่ในชั้นสวน
- **ห้าม push** และห้ามรวมเข้า `main` จนกว่าเจ้าของจะอนุญาต
- ก่อน commit ทุกครั้ง: `npm run typecheck && npm run lint && npm run format:check && npm test` ต้องผ่าน และ commit จบด้วย `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`
- ภาพ `plot-*.jpg` วาดใหม่ครั้งเดียวใน Task 12 ระหว่างทางรันภาพแค่ `npx playwright test --project=visual visual.spec.ts` ซึ่งต้องไม่เปลี่ยนจากก่อนเริ่มขั้นนี้

## Review Focus

1. จัดสวนใหม่แล้วกลับสวนเดิม หรือเปิดสองสวนไว้คนละแท็บ: ปลา สวิตช์ และสวนของอีกฝั่งต้องไม่ถูกเขียนทับ (Task 3)
2. นำเข้าไฟล์แล้วหน้าโหลดใหม่: ต้องได้ข้อมูลจากไฟล์ ไม่ใช่ค่าที่ค้างอยู่ และไฟล์รุ่นเก่าที่ไม่รู้จักสวนใหม่ต้องไม่ลบสวน (Task 3)
3. ขุดหรือย้อนบ่อหนึ่งแล้วหมายเลขบ่ออื่นเปลี่ยน: ปลาบ่ออื่นต้องไม่ว่ายชนฝั่ง (Task 2)
4. โคมบนสะพานต้องอยู่ครบหลังโหลดใหม่ ไม่ว่าวางหรือย้ายในลำดับใด (Task 1)
5. การ์ดจอหลุดหลังแก้สวน: กลับมาเป็นสวนที่แก้แล้ว ไม่ใช่สวนตอนเปิดหน้า (Task 12)

## ของ 29 แบบ

ขนาดเป็นช่อง กว้าง × ลึก ก่อนหมุน ชื่อในวงเล็บคือ `ItemId`

| หมวด      | ของ                                                                                                                                                                                                                                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| พุ่ม 9      | พุ่มกลม 2×2 (`bush`) พุ่มใหญ่ 4×4 (`bushBig`) แนวพุ่ม 4×2 (`hedge`) พุ่มดอก 3×3 (`azalea`) เฟิร์น 3×3 (`fern`) กอหญ้า 2×2 (`grass`) ดอกไม้ชมพู 2×2 (`flowersPink`) ดอกไม้ขาว 2×2 (`flowersWhite`) กกริมน้ำ 2×2 (`reeds`)                                                                                                               |
| หิน 4      | หินใหญ่ 3×3 (`rockBig`) หินเล็ก 2×2 (`rockSmall`) แผ่นทางเดิน 2×2 (`steppingStone`) รั้วไม้ไผ่ 4×1 (`fence`)                                                                                                                                                                                                                    |
| ของแต่ง 12 | โคมหิน 2×2 (`stoneLantern`) โคมหินเตี้ย 2×2 (`lowLantern`) โคมเสาไม้ 1×1 (`postLantern`) โคมกระดาษ 1×1 (`paperLantern`) เห็ดเรืองแสง 1×1 (`mushrooms`) ร่มแดง 2×2 (`umbrella`) ม้านั่งไม้ 4×2 (`bench`) อ่างหิน 2×2 (`basin`) กระบอกไม้ไผ่ 3×2 (`shishi`) ตุ๊กตาหิมะ 2×2 (`snowman`) สะพานไม้ 3×8 (`bridge`) สะพานยาว 3×12 (`bridgeLong`) |
| ในน้ำ 4    | เสาโทริอิ 3×1 (`torii`) ใบบัว 2×2 (`lilyPad`) บัวมีดอก 2×2 (`lotus`) หินแบน 2×2 (`flatRock`)                                                                                                                                                                                                                                |

- **วางบนดิน:** พุ่มทุกแบบยกเว้นกก แผ่นทางเดิน รั้ว และของแต่งยกเว้นกระบอกไม้ไผ่กับสะพาน
- **วางบนดินหรือน้ำก็ได้:** กก หินใหญ่ หินเล็ก
- **วางบนสะพานได้ด้วย:** ร่มแดง โคมกระดาษ
- **จำนวนสูงสุด:** กระบอกไม้ไผ่ 1 ใบบัวรวมบัวมีดอก 20 ของอื่นวางได้จนเต็มงบ

## ไฟล์

| ไฟล์                                                       | หน้าที่                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| สร้าง `src/domain/garden/catalog.ts`                       | ของทุกแบบ: ขนาด ผิวที่วาง ความสูง น้ำหนัก แสง และจำนวนสูงสุด                                                                |
| สร้าง `src/domain/garden/layout.ts`                        | ชนิดข้อมูล `Layout` แปลงช่องน้ำเป็นข้อความ อ่านเซฟ และสวนตัวอย่าง                                                            |
| สร้าง `src/domain/garden/rules.ts`                         | วาง ลบ ขุด และถมได้ไหม และเพราะอะไร                                                                                  |
| สร้าง `src/domain/garden/editor.ts`                        | สถานะโหมดจัดสวน ของในมือ แปรง และการย้อน                                                                              |
| สร้าง `src/scenes/items/`                                  | `index.ts` `plants.ts` `stones.ts` `decorations.ts`                                                                |
| สร้าง `src/engine/grid.ts`, `src/engine/shaders/grid.ts`   | ช่อง grid บนภาพสุดท้าย                                                                                                |
| สร้าง `src/engine/pictures.ts`                             | รูปเล็กของของแต่ละแบบสำหรับถาด                                                                                         |
| สร้าง `src/app/editInput.ts`                               | เมาส์และนิ้วในโหมดจัดสวน                                                                                               |
| สร้าง `src/ui/components/Editor.tsx`                       | แถบบน ถาด และข้อความบอกเหตุผล                                                                                        |
| แก้ `src/domain/`                                          | `pond` `fish` `settings` `sky` `events` `shishi` `boats` `wishes` `breath` `fireworks` `garden/{plot,ponds,cells}` |
| แก้ `src/engine/`                                          | `scene` `renderer` `uniforms` `water` `shaders/{chunks,leaves,solid}`                                              |
| แก้ `src/scenes/`                                          | `plot` `actors/{lamps,lotus,shishi}`                                                                               |
| แก้ `src/services/`, `src/app/`, `src/ui/`, `src/main.tsx` | `storage` `actions` `applySettings` `connectEvents` `input` `state` `App` `Dock` `tabs/*` `i18n/*` `styles.css`    |

---

### Task 1: ข้อมูลสวนและกฎ

**Files:**

- Create: `src/domain/garden/catalog.ts`, `src/domain/garden/layout.ts`, `src/domain/garden/rules.ts`
- Test: `tests/unit/layout.test.ts`

**Interfaces (Produces):**

```ts
// catalog.ts
export type Category = 'bushes' | 'stones' | 'decorations' | 'water';
export type Surface = 'land' | 'water' | 'any' | 'bank' | 'bridge';
export interface Kind {
  category: Category;
  size: readonly [w: number, d: number]; // cells, before turning
  surface: Surface;
  height: number; // metres, for picking and for leaving out what is out of view
  weight: number; // triangles
  onBridge?: true;
  max?: { of: readonly ItemId[]; count: number };
  winterOnly?: true;
  /** Metres. Keeps fish out: a circle for each entry, before turning. */
  blocks?: readonly [x: number, z: number, r: number][];
  light?: { y: number; strength: number; glow: 'lamp' | 'mushroom' };
}
export const CATALOG: Record<ItemId, Kind>;
export const ITEM_IDS: readonly ItemId[];
export const BUDGET = 900_000,
  MOST_ITEMS = 400,
  BRIDGE_Y = 0.17;

// layout.ts
export type Turn = 0 | 1 | 2 | 3;
/** x and z are the column and row of the corner with the smallest numbers, after turning. */
export interface Item {
  id: ItemId;
  x: number;
  z: number;
  turn: Turn;
}
export interface Layout {
  readonly water: string;
  readonly items: readonly Item[];
}
export function encodeCells(cells: Uint8Array): string; // base64, one bit per cell
export function decodeCells(water: string): Uint8Array | null; // null when the length is wrong
export function parseLayout(raw: unknown): Layout | null; // null when it is no layout at all
export function footprint(item: Item): number[]; // cell numbers; cells off the plot are -1
export function itemCentre(item: Item): [x: number, z: number]; // metres
export function itemY(layout: Layout, item: Item): number;
export function itemBox(layout: Layout, item: Item): { min: number[]; max: number[] };

// rules.ts
export type Problem =
  | 'outside'
  | 'taken'
  | 'needsLand'
  | 'needsWater'
  | 'needsBank'
  | 'needsCrossing'
  | 'tooMany'
  | 'full'
  | 'carries'
  | 'noPond';
export function whyNot(layout: Layout, item: Item, moving?: Item): Problem | null;
export function withItem(layout: Layout, item: Item, moving?: Item): Layout; // the new one always goes last
export function withoutItem(layout: Layout, item: Item): Layout | 'carries';
export function heldCells(layout: Layout): Uint8Array; // 1 = an item stands on it or needs it as it is
export function withWater(layout: Layout, cells: Iterable<number>, value: 0 | 1): Layout | 'noPond';
export function used(layout: Layout): number; // triangles
```

กฎที่ชื่อฟังก์ชันไม่ได้บอก:

- ทิศด้านหน้า: +z, +x, −z, −x สำหรับ `turn` 0, 1, 2, 3 ตรงกับ `turned()` ใน Task 4
- `itemY`: บนสะพานคือ `BRIDGE_Y` บนช่องน้ำคือ 0 นอกนั้น `max(0.01, ground(กลางฐาน))` ใช้ `ground()` กับช่องน้ำไม่ได้ เพราะลึกถึง −0.6 หินจะจมหาย
- `bank`: ทุกช่องของฐานเป็นดิน และแถวช่องที่ติดด้านหน้า (ด้าน +z ก่อนหมุน) เป็นน้ำทั้งแถว `heldCells` นับแถวหน้านี้ด้วย ไม่อย่างนั้นการถมน้ำหน้ากระบอกไม้ไผ่จะทำให้มันหายตอนโหลดใหม่
- `bridge`: มีช่องน้ำอย่างน้อยหนึ่งช่อง และแถวปลายอย่างน้อยหนึ่งด้านเป็นดินทั้งแถว
- ของที่มี `onBridge` วางได้เมื่อทุกช่องอยู่บนสะพานเดียวกันและไม่มีของบนสะพานทับ
- ช่องรอบนอกสุดของที่ดินขุดไม่ได้ เพราะ `buildShore` ถือเป็นดินเสมอ `withWater` ข้ามช่องที่ `heldCells` เป็น 1 และช่องรอบนอก แล้วแก้ที่เหลือ
- `parseLayout` อ่านสะพานก่อนของอื่น ทิ้งเฉพาะชิ้นที่ผิดกฎ ไม่ใช้ข้อ `full` กับข้อมูลจากเซฟ เพื่อให้การลดงบในอนาคตไม่ลบของผู้เล่น แต่ยังจำกัดที่ `MOST_ITEMS` ถ้าไม่มีบ่อที่ปลาอยู่ได้ ใช้ช่องน้ำจาก `starterCells()` แล้วตรวจของกับบ่อนั้น รหัสของตรวจด้วย `Object.hasOwn`

- [ ] **Step 1:** เขียน `tests/unit/layout.test.ts` ให้ครอบทุกข้อ:

```ts
it('packs the water into 512 characters and back');            // encodeCells(...).length === 512
it('needs dry ground under a bush', …);                        // on a pond: 'needsLand'
it('takes no two things on one cell', …);                      // 'taken'
it('keeps things on the plot, turned or not', …);              // hedge at x 62: 'outside'; turned at x 62: null
it('wants the bamboo at the edge, facing the water', …);       // one turn null, the other three 'needsBank'
it('wants a bridge to reach land', …);                         // mid-pond 'needsCrossing', from the bank null
it('lets a paper lantern stand on a bridge, but no bush', …);  // null, 'taken'
it('does not take a bridge away under a lantern', …);          // withoutItem → 'carries'
it('allows one bamboo and twenty lily pads of both kinds', …); // 'tooMany'
it('stops at the budget', …);                                  // 'full'
it('never digs or fills under an item, nor the water before the bamboo', …);
it('always leaves a pond a fish can live in', …);              // filling all → 'noPond'
it('keeps a lantern on a bridge in whatever order they are stored', …);
it('drops only the broken items of a damaged save', …);        // {id:'constructor'}, x 1.5, turn 7, 'nope' go; the good one stays
it('keeps more than the budget from a save', …);
it('reads back what 300 random edits made', …);                // seeded; expect(parseLayout(JSON.parse(JSON.stringify(l)))).toEqual(l) with items sorted alike
```

- [ ] **Step 2:** รัน `npx vitest run tests/unit/layout.test.ts` คาดว่าไม่ผ่านเพราะยังไม่มีไฟล์
- [ ] **Step 3:** เขียนสามไฟล์ตาม Interfaces ค่า `weight` ใส่ตามเพดานใน Task 5–7 ไปก่อน แล้วแก้ให้ตรงโมเดลจริงใน task เหล่านั้น
- [ ] **Step 4:** รันคำสั่งเดิม คาดว่าผ่านทั้งหมด แล้ว commit `Describe the player's garden and its rules`

### Task 2: เปลี่ยนสวนขณะที่หน้าเปิดอยู่

**Files:**

- Modify: `src/domain/garden/{plot,ponds}.ts`, `src/domain/{pond,fish,events}.ts`, `src/scenes/plot.ts`, `src/engine/water.ts`, `src/app/connectEvents.ts`
- Test: `tests/unit/plotChange.test.ts`, แก้ `tests/unit/plot.test.ts` และ `openStill` ใน `tests/visual/plot.spec.ts` ให้ส่ง `Layout`

**Interfaces:**

- Consumes: Task 1
- Produces:

```ts
// plot.ts
export const garden: { layout: Layout; cells: Uint8Array };
export function openPlot(layout?: Layout): void;   // without one: starterCells() and no items, until Task 12
export function setLayout(next: Layout): void;     // emits 'gardenChanged'
// events.ts
gardenChanged: [water: boolean];
// pond.ts
export function setObstacles(list: readonly [x: number, z: number, r: number][]): void;
export const stage: () => { x: number; z: number; r: number }; // the point of the largest basin furthest from its shore
// fish.ts
export function settleFish(spread?: boolean): void;
// scenes/plot.ts, engine/water.ts
export function reshapeGround(): void;
export function reloadShore(): void;
```

- `settleFish()` หาบ้านของปลาจากตำแหน่งจริงทุกครั้งที่ฝั่งเปลี่ยน เพราะ `findBasins` ให้หมายเลขตามลำดับที่เจอ ปลาที่ไม่อยู่ในบ่อใดหรืออยู่ในหินย้ายทั้งตัว (`x`, `z`, `sx`, `sz`, `goal`) ไปบ่อที่ว่างที่สุด ลูกปลาตามแม่ `spread` แบ่งปลาตามพื้นที่บ่อใหม่และย้ายเฉพาะตัวที่ต้องเปลี่ยนบ่อ
- `setLayout` เอาอาหาร เรือ และโคมอธิษฐานที่อยู่บนดินออก และเรียก `buildShore` เฉพาะเมื่อ `water` เปลี่ยน
- `clearance`, `swimDist` และ `randomSpot` นับสิ่งกีดขวางเมื่อเป็นสวนใหม่
- `reshapeGround` คำนวณเฉพาะจุดที่ `shoreDist` เปลี่ยน แล้ว `upload` ก้อนเดิม จึงไม่สร้างวัตถุการ์ดจอใหม่ `reloadShore` เขียนทับ texture เดิมด้วย `texSubImage2D` ทั้งสองไม่ทำอะไรกับการ์ดจอเมื่อ `gpuReady()` เป็น false
- `connectEvents` รับ `gardenChanged` แล้วเรียกสองฟังก์ชันนี้เมื่อน้ำเปลี่ยน ตั้ง `shadow.dirty = true` (ซึ่งบังคับวาดชั้นสวนใหม่ทั้งชั้นอยู่แล้ว) และ `saveSoon()`

- [ ] **Step 1:** เขียนเทสต์:

```ts
it('leaves the fish of other ponds where they are when a new pond is dug', …);
  // dig one at [-6.5, -7.5] r 1, which findBasins meets first; every fish: basinAt(f.x, f.z) === f.home, positions unchanged
it('keeps them at home for a minute after that, and after undoing it', …); // same loop as plot.test.ts, away 0, ashore 0
it('moves a fish at once when its pond is filled, all of it', …);          // every sx/sz sample has shoreDist > 0
it('takes fry along with their mother', …);
it('spreads the fish by pond size, and loses none', …);                    // names, meals and count unchanged
it('sweeps food, boats and wishes off new land', …);
it('steers fish around a rock', …);                                        // 5 simulated minutes, never within its radius
it('has the same ground after a change as when built fresh', …);           // reshapeGround() → mesh.d equals a new build
it('leaves the classic pond without obstacles or basins', …);
```

- [ ] **Step 2:** รัน `npx vitest run tests/unit/plotChange.test.ts` คาดว่าไม่ผ่าน
- [ ] **Step 3:** แก้ตาม Interfaces
- [ ] **Step 4:** รัน `npm test` คาดว่าผ่านทั้งหมด แล้ววัดเวลา `setLayout` ที่เปลี่ยนน้ำในเบราว์เซอร์ด้วย `performance.now()` เป้าหมายไม่เกิน 150 ms ต่อการปล่อยแปรงหนึ่งครั้ง จดผลไว้ใช้ใน Task 12
- [ ] **Step 5:** commit `Let the ponds of the plot change while it is open`

### Task 3: บันทึกและสลับสวน

**Files:**

- Modify: `src/services/storage.ts`, `src/domain/{settings,pets}.ts`, `src/app/{applySettings,actions}.ts`, `src/main.tsx`, `src/ui/tabs/{FishTab,GardenTab,PrefsTab}.tsx`, `src/ui/i18n/{th,en}.ts`
- Test: `tests/unit/storage.test.ts`, `tests/e2e/plot.spec.ts`

**Interfaces:**

- Consumes: `parseLayout`, `openPlot`, `garden`
- Produces:

```ts
// settings.ts
place: 'classic' | 'mine'; // default 'classic'
gardenFishN: number;       // 1..20, default 5
/** What has a fixed spot in the classic garden. The plot switches it off while it runs, and never saves that. */
export const CLASSIC_KEYS: readonly (keyof Settings)[]; // today's CLASSIC_ONLY without floatLamps, plus flies, butts, fireflies, leaves, view
// storage.ts
export const SAVE_VERSION = 3;
interface SaveFile { …; garden: Layout | null; gardenPets: Pet[] | null } // null until the plot was first opened
/** Opens the garden the link asks for, or the one the record names, and fills it from the record. */
export function loadSave(wanted?: 'classic' | 'mine'): void;
export function importSave(file: Blob): Promise<void>; // writes the file's record; the caller loads the page anew
export function leavePage(): void;                   // writes, then refuses every later save of this page
// actions.ts
export function openPlace(kind: 'classic' | 'mine'): void; // saves, leaves the page, loads it without ?place=
```

- `snapshot` เขียนส่วนของสวนที่เปิดอยู่จากของจริง และส่วนของอีกสวนจากเซฟที่อยู่ใน localStorage **ขณะนั้น** ถ้าอ่านไม่ได้ใช้ค่าที่โหลดมาตอนเปิดหน้า วิธีนี้แก้ทั้งค่าที่ `leaveOutClassic` เขียนทับและการเปิดสองแท็บ เลือกฝั่งจาก `place.kind` ไม่ใช่ `settings.place` เพราะสองค่านี้ต่างกันช่วงก่อนโหลดหน้าใหม่
- Migration `2`: เพิ่ม `garden: null, gardenPets: null` สวนตัวอย่างใส่ตอนเปิดครั้งแรก จึงได้ตัวอย่างรุ่นล่าสุดเสมอ
- ไฟล์นำเข้าที่ `garden` หรือ `gardenPets` ว่าง ไม่แทนที่ของที่เก็บอยู่ ครอบทั้งไฟล์รุ่นเก่าและไฟล์จากเครื่องที่ไม่เคยเปิดสวนใหม่
- การนำเข้ามีทางเดียวทุกสวน: ตรวจไฟล์ด้วยตัวอ่านเดิม เขียนลง localStorage โดยตรงด้วย `version: SAVE_VERSION` กันการบันทึกอื่นของหน้านี้ (`pagehide` และ `saveSoon` ที่ค้าง) แล้วโหลดหน้าใหม่ ต้องยกเลขรุ่นเอง เพราะ `migrate()` ไม่ยกให้ ไม่อย่างนั้นไฟล์รุ่น 1 จะผ่าน migration ซ้ำแล้วสมุดสะสมว่าง ค่าเสียงยังเป็นของเครื่องนี้เหมือนเดิม ข้อความ "นำเข้าแล้ว" เลิกใช้ และเพิ่ม e2e นำเข้าไฟล์หนึ่งข้อ เพราะวันนี้ยังไม่มี
- `main.tsx` ส่ง `?place=` ให้ `loadSave` ซึ่งตั้ง `settings.place` และเรียก `openPlot(layout)` เอง จึงสร้างบ่อครั้งเดียวจากสวนที่บันทึกไว้
- `saveTier` และ `loadTier` ใช้กุญแจแยกตามสวน `resetSettings` คง `place` ไว้
- แท็บปลาใช้ `gardenFishN` ในสวนใหม่ ปุ่มส่งออก/นำเข้ากลับมาใช้ได้ แท็บสวนมีตัวเลือก "สวนดั้งเดิม / Classic garden" กับ "สวนของฉัน / My garden" เห็นเฉพาะใน branch นี้เพราะยังไม่ push

- [ ] **Step 1:** แก้เทสต์ `never writes over the classic garden from the new plot` ให้เป็นการบันทึกจริง และเพิ่ม:

```ts
it('saves the plot and leaves every classic switch, fish and count alone', …);
  // before: cat false, lamps true, fishN 9, pets[0].meals 40 → open the plot, applySettings, feed, saveNow → those four unchanged in the record
it('keeps what another tab saved for the other garden', …);
  // write a record with another garden into localStorage after loadSave, then saveNow from the classic garden → that garden is still there
it('brings back the garden and its fish', …);
it('upgrades a record of version 2 without a garden, and keeps its fish', …);
it('imports the garden of a file while the classic garden is open', …);      // import → loadSave('mine') → the garden and fish of the file
it.each([1, 2, 3])('imports a version %i file without a garden and keeps the one stored', …);
it('imports a version 1 file with the days of its book, also after a reload', …);
it('keeps the sound setting of this device', …);
it('imports a garden, and nothing saved later replaces it before the page loads', …); // importSave → saveSoon + flushSave → record equals the file
it('restores the defaults without leaving the garden or emptying it', …);
it('opens the garden the record names, and falls back to classic on nonsense', …);
```

- [ ] **Step 2:** รัน `npx vitest run tests/unit/storage.test.ts` คาดว่าเทสต์ใหม่ไม่ผ่าน
- [ ] **Step 3:** แก้ตาม Interfaces แล้วรันซ้ำจนผ่าน
- [ ] **Step 4:** เพิ่ม e2e `switching gardens and back keeps both`: ตั้งชื่อปลาในสวนเดิม สลับ ตั้งชื่อปลาในสวนใหม่ สลับกลับ แล้วสลับอีกครั้ง ชื่อของแต่ละสวนยังอยู่ และ URL ไม่มี `place=` รัน `npx playwright test --project=e2e plot.spec.ts` คาดว่าผ่าน
- [ ] **Step 5:** commit `Save the player's garden beside the classic one`

### Task 4: วาดของชิ้นแรก พุ่มแรก และสนามมอส

**Files:**

- Create: `src/scenes/items/index.ts`, `src/scenes/items/plants.ts`, `src/scenes/items/decorations.ts`
- Modify: `src/engine/shaders/{chunks,solid}.ts`, `src/engine/{uniforms,scene}.ts`, `src/scenes/plot.ts`
- Test: `tests/unit/items.test.ts`, `tests/visual/plotItems.spec.ts`, `tests/leaks/leaks.spec.ts`

**Interfaces (Produces):**

```ts
// scenes/items/index.ts
export interface ItemModel {
  solid: Mesh | null;
  leaves: LeafBatch | null;
  petals: LeafBatch | null; // not drawn in winter
}
export function itemModel(id: ItemId): ItemModel; // built around the origin at first use, then kept
export const itemWeight: (id: ItemId) => number; // triangles of the model
// engine/scene.ts
export function drawPlaced(
  pass: Pass,
  item: Item,
  y: number,
  part: keyof ItemModel,
  share?: number,
  grow?: number,
): void;
```

GLSL ที่เพิ่มใน vertex shader ของ `solidProgram` และใน `LVS`:

```glsl
uniform vec3 uAt;   /* Where a placed item stands; 0 for everything else */
uniform vec2 uTurn; /* Cosine and sine of its turn; (1, 0) for everything else */
vec3 turned(vec3 q) { return vec3(uTurn.x*q.x+uTurn.y*q.z, q.y, uTurn.x*q.z-uTurn.y*q.x); }
```

- ใน `solidProgram` ใช้กับ `aP` และ `aN` ก่อนทุกอย่าง ใน `LVS` ใช้กับ `iP`, `iA` และ `iN` ก่อนลม `gobo` และ `ph` เพื่อให้พุ่มแต่ละพุ่มไหวไม่พร้อมกัน
- uniform ที่ไม่ได้ตั้งมีค่า 0 และ `cos = 0` จะยุบสวนเดิมทั้งสวน จึงตั้งเป็น "ไม่ย้าย" ใน `bindProgram` ทุกครั้ง และ `drawPlaced` เป็นที่เดียวที่ส่งค่าอื่น โดยคืนค่าเดิมก่อนจบ เพราะ `startLeaves` ไม่ bind ซ้ำเมื่อใช้ program เดิม
- `startSolid` ข้ามการ bind ซ้ำแบบเดียวกับ `startLeaves` `gardenSlices` ส่งพื้นก่อน ตามด้วยส่วนทึบของทุกชิ้น แล้วจึงใบ ชิ้นละหนึ่ง slice และข้ามชิ้นที่ `inView(itemBox)` เป็น false
- ใบของทุกโมเดลผ่าน `shuffleByTwig` ด้วยเลขสุ่มของตัวเอง เพราะ `drawBin` วาดใบชุดแรกตามสัดส่วน เงาสะท้อนใช้ครึ่งเดียวและตอนกล้องขยับใช้ 25–35% ถ้าไม่สลับ พุ่มจะแหว่งข้างเดียว
- พุ่ม: แกนทรงโดมจาก `lathe` สีเข้ม (วัสดุ 2.97 แบบใหม่หมายเลข 10 "dark foliage") หุ้มด้วยใบชนิด 0 จาก `leafBatch(3, 1, …)` โครงการวางใบใช้แบบเดียวกับ `clump` ใน `corner.ts` แต่ไม่แก้ไฟล์นั้น
- สนามมอส: ในส่วน `m<.5` ของ `solidProgram` ผสม `mossC(vP)` ตาม `uFree` สวนเดิมมี `uFree = 0` จึงได้ค่าเดิม
- ลบ `buildPlants`, `plants`, `SQUARE` และ `TRIES` ออกจาก `scenes/plot.ts` เทสต์ leaks ที่นับ buffer เกิน 100 จากใบเหล่านี้ เปลี่ยนเป็นตรวจว่า `plotScene().ground` มีสามเหลี่ยม แล้วรัน `npx playwright test --project=leaks -g "new plot"`

- [ ] **Step 1:** เขียน `tests/unit/items.test.ts`:

```ts
it.each(built)('%s fits its cells and stands on the ground', …); // |x| ≤ w*CELL/2+0.12, |z| ≤ d*CELL/2+0.12, lowest point in [-0.1, 0.02] for land, below -0.1 for what stands in water; highest ≤ height
it.each(built)('%s weighs what the catalogue says', …);          // CATALOG[id].weight === itemWeight(id)
it.each(bushes)('%s stays full on every side when thinned', …);  // the first 25% of the leaves: each quarter of the circle holds 15–35%
it('draws nothing of the classic garden moved', …);              // fake gl records uniform2f(uTurn): (1, 0) after every slice
```

`built` คือรายชื่อที่ปั้นเสร็จแล้ว เริ่มจาก `['bush', 'stoneLantern']` และครบ 26 ใน Task 6 อีกสามแบบ (`lilyPad`, `lotus`, `shishi`) วาดด้วยโค้ดของตัวเองใน Task 7 `itemModel` ของสามแบบนี้มีทุกช่องเป็น `null`

- [ ] **Step 2:** รัน `npx vitest run tests/unit/items.test.ts` คาดว่าไม่ผ่าน
- [ ] **Step 3:** เขียน shader, `drawPlaced`, `gardenSlices`, `drawShadowCasters` และโมเดลสองตัว รันจนผ่าน
- [ ] **Step 4:** เขียน `tests/visual/plotItems.spec.ts`: `items-bushes` วางของที่ปั้นแล้วในหมวดนั้นเป็นแถวบนที่ว่าง ถ่ายที่มุม 0° และ 135° รันแล้วดูภาพ: เงาตกถูกทิศ ไม่ลอย ไม่เห็นทะลุพุ่ม และพุ่มไม่บิดเมื่อหมุน
- [ ] **Step 5:** รัน `npx playwright test --project=visual visual.spec.ts` คาดว่าภาพสวนเดิมให้ผลเท่ากับก่อนเริ่มขั้นนี้บนเครื่องเดียวกัน
- [ ] **Step 6:** commit `Draw placed items, with a bush and a stone lantern` แล้วส่งภาพให้เจ้าของดูทรงพุ่มก่อนปั้นที่เหลือ ทำ task ต่อไปได้โดยไม่ต้องรอ

### Task 5: พุ่มและหินที่เหลือ

**Files:** Modify: `src/scenes/items/plants.ts` Create: `src/scenes/items/stones.ts` Test: `tests/unit/items.test.ts`, `tests/visual/plotItems.spec.ts`

**Interfaces:** Consumes: `ItemModel`, `tests` ของ Task 4 Produces: โมเดลของ `bushBig hedge azalea fern grass flowersPink flowersWhite reeds rockBig rockSmall steppingStone fence`

| ของ                           | ทรงและวัสดุ                                                                          | เพดานสามเหลี่ยม |
| ----------------------------- | ---------------------------------------------------------------------------------- | ------------- |
| `bush`                        | โดมสูง 0.38 ม.                                                                      | 1,800         |
| `bushBig`                     | สามโดมซ้อน สูง 0.7 ม. ไม่สมมาตร เพื่อให้หมุนแล้วดูต่าง                                       | 4,500         |
| `hedge`                       | กล่องมุมมน สูง 0.45 ม. ปลายสองด้านเต็ม ต่อกันแล้วไม่เห็นรอย                                  | 3,000         |
| `azalea`                      | โดม 0.5 ม. มีดอกชมพูเข้มห้ากลีบ 28 ดอกบนผิว                                              | 3,500         |
| `fern`                        | ใบยาว 9 ก้านแผ่จากกลาง ใบชนิด 2.9 แบบเดียวกับใน `ground.ts`                             | 3,000         |
| `grass`                       | สามกอ ใบชนิด 3                                                                      | 900           |
| `flowersPink`, `flowersWhite` | ใบเตี้ยคลุมดิน กับดอกห้ากลีบ 12 ดอกบนก้านสูงไม่เกิน 0.18 ม.                                   | 1,200         |
| `reeds`                       | ก้านตั้ง 26 ใบ สูง 0.6 ม. กับฝักสีน้ำตาล 5 ฝัก โคนต่ำกว่าผิวน้ำ 0.1 ม.                          | 900           |
| `rockBig`, `rockSmall`        | หินมนจาก noise แบบเดียวกับ `rock()` ใน `ground.ts` สูง 0.4 และ 0.18 ม. `blocks` ตามรัศมี | 900, 500      |
| `steppingStone`               | แผ่นหินแบนขอบไม่เท่ากัน สูง 0.04 ม. วางเรียงห่างช่องละก้าว                                   | 300           |
| `fence`                       | ไม้ไผ่ตั้ง 9 ลำ ไม้ขวาง 2 ลำ ผูกเชือก สูง 0.45 ม. ปลายชนกันพอดีเมื่อวางต่อ                      | 1,500         |

- [ ] **Step 1:** เพิ่ม 12 ชื่อใน `built` และเพิ่มเทสต์ `hedges and fences meet without a gap` (จุดซ้ายสุดและขวาสุดของโมเดลห่างขอบฐานไม่เกิน 1 ซม.) รันแล้วไม่ผ่าน
- [ ] **Step 2:** ปั้นตามตาราง แล้วใส่ `weight` จริงใน `CATALOG` รันจนผ่าน
- [ ] **Step 3:** ถ่าย `items-bushes` และ `items-stones` สองมุมในสี่ฤดู ดูว่า: ใบไม้แดงเปลี่ยนสี หิมะเกาะบนพุ่ม ดอกไม้หายในหน้าหนาวแต่ใบยังอยู่ และไม่มีพุ่มโปร่งจนเห็นพื้น
- [ ] **Step 4:** commit `Add the bushes, stones and the bamboo fence` แล้วส่งภาพรวมให้เจ้าของดู

### Task 6: ของแต่งที่อยู่นิ่ง

**Files:** Modify: `src/scenes/items/decorations.ts`, `src/scenes/props.ts`, `src/scenes/actors/lamps.ts` Test: `tests/unit/items.test.ts`, `tests/visual/plotItems.spec.ts`

**Interfaces:** Consumes: Task 4 Produces: โมเดลของ `lowLantern postLantern paperLantern mushrooms umbrella bench basin snowman bridge bridgeLong torii flatRock`

- หน้าตาเดิม เขียนใหม่รอบจุดศูนย์กลาง: `mushrooms` (หนึ่งกอ 6 ดอก) `umbrella` `torii` `snowman` `flatRock` `bridge` วัสดุและสัดส่วนลอกจาก `decor.ts`, `props.ts`, `canopy.ts` และ `ground.ts` โดยไม่แก้สองไฟล์หลัง `snowman` และ `torii` ใช้ `pen` ของ `props.ts` ซึ่งต้อง export
- `paperLantern` ใช้ `lantern()` ใน `lamps.ts` โดยเพิ่ม parameter ว่าจะเขียนลง mesh ไหน ค่าเดิมคือ `lampMesh` ของที่วางจึงไม่กินที่ใน `lampMesh` ซึ่งรับได้แค่ 18 ดวง
- `bridge` และ `bridgeLong` ใช้ฟังก์ชันเดียว รับความยาว 2 และ 3 เมตร พื้นบนที่ `BRIDGE_Y` และมีเสาคู่ทุก 1 เมตร
- ของใหม่:

| ของ           | ทรงและวัสดุ                                                               | เพดานสามเหลี่ยม |
| ------------- | ----------------------------------------------------------------------- | ------------- |
| `lowLantern`  | โคมหินหิมะ (ยูคิมิ) สามขา หลังคากว้าง สูง 0.34 ม. ช่องไฟสี่ด้าน วัสดุ 5               | 1,500         |
| `postLantern` | เสาไม้ 0.6 ม. หลังคาไม้เล็ก กล่องกระดาษสี่ด้าน                                  | 600           |
| `bench`       | ม้านั่งไม้เตี้ย พื้นสามแผ่น ขาสี่ขา ผ้าแดงพาดกลาง สูง 0.22 ม.                        | 400           |
| `basin`       | อ่างหินกลมมีน้ำ กระบวยไม้ไผ่พาดปาก สูง 0.2 ม. ผิวน้ำใช้วัสดุ 2.97 หมายเลข 1 (ดำเงา) | 1,200         |

- `winterOnly`: `snowman` วาดในฤดูหนาว และในทุกฤดูระหว่างจัดสวน ไม่อย่างนั้นช่องจะแดงโดยไม่เห็นว่ามีอะไรอยู่

- [ ] **Step 1:** เพิ่ม 12 ชื่อใน `built` และเทสต์ `a lantern on a bridge stands on its planks` (`itemY` เท่ากับ `BRIDGE_Y` และจุดสูงสุดของพื้นสะพานเท่ากับ `BRIDGE_Y` ±0.005) รันแล้วไม่ผ่าน
- [ ] **Step 2:** ปั้น ใส่ `weight` จริง รันจนผ่าน
- [ ] **Step 3:** ถ่าย `items-decorations` สองมุม กลางวันและกลางคืน และภาพสะพานข้ามบ่อที่มีร่มกับโคมอยู่บนนั้น ตรวจเงาสะท้อนในน้ำ
- [ ] **Step 4:** commit `Add the decorations that stand still`

### Task 7: ของที่มีชีวิต: แสงโคม ใบบัว กระบอกไม้ไผ่

**Files:**

- Modify: `src/scenes/actors/{lamps,lotus,shishi}.ts`, `src/engine/{scene,renderer,uniforms}.ts`, `src/domain/{shishi,sky}.ts`, `src/app/applySettings.ts`
- Test: `tests/unit/lights.test.ts`, `tests/unit/items.test.ts`, `tests/visual/plotItems.spec.ts`

**Interfaces (Produces):**

```ts
// scenes/actors/lamps.ts
/** The lamps that light the ground: the six nearest to the middle of the view. The sixth fades before the seventh takes over. */
export function nearestLights(layout: Layout, x: number, z: number): { at: number[]; strength: number }[];
// scenes/actors/lotus.ts
export const lotusPart: (pad: number) => { first: number; count: number }; // indices of one pad in lotusMesh
```

- โคมทุกดวงเรืองในตัวและมีดวงแสงลอย (`glow`) แสงที่ลงพื้นใช้ช่อง 0–5 ช่อง 6–7 เป็นของโคมอธิษฐาน โคมลอยน้ำในสวนใหม่เรืองในตัวอย่างเดียว ไม่ใช้ช่องแสง ความสว่างคูณ `clamp((d7 − d) / 0.8, 0, 1)` เมื่อ `d7` คือระยะของดวงที่เจ็ด การเลื่อนกล้องจึงไม่ทำให้แสงกระพริบ
- `light.lampK` วันนี้เป็น 0 เมื่อ `lamps` และ `floatLamps` ปิด ในสวนใหม่ให้ติดตามเวลาเสมอ
- ใบบัว: แต่ละใบส่ง `uPad` ที่มีตำแหน่งของใบนั้นในช่องของรูปทรงที่เลือก แล้ววาดเฉพาะช่วง index ของรูปทรงนั้น `lilyPad` ใช้รูปทรง 1, 2, 6 และ `lotus` ใช้ 0, 5, 7 เลือกจาก `hash(x, z)` ของช่อง ใบจึงไม่เปลี่ยนรูปเมื่อลบใบอื่น การลอยตามคลื่นใช้โค้ดเดิม วาดใน `drawFloating` ทั้งภาพ เงาสะท้อน และเงาก้นบ่อ
- กระบอกไม้ไผ่: `leaveOutClassic` ตั้ง `settings.shishi` ตามว่ามีของชิ้นนี้ในสวนหรือไม่ `buildShi` ปั้นรอบจุดศูนย์กลางในสวนใหม่แล้ววาดด้วย `uAt`/`uTurn` เลื่อนไปด้านหน้า 0.12 ม. ให้ปากกระบอกพ้นฝั่ง ส่วนคลื่นและเสียงใน `domain/shishi.ts` ใช้ตำแหน่งที่แปลงด้วยมุมเดียวกัน

- [ ] **Step 1:** เขียนเทสต์:

```ts
it('lights the ground with at most six lamps, the nearest ones', …);
it('changes the light evenly while the view glides past ten lamps', …); // steps of 1 cm: no lamp changes by more than 0.03
it('has light at night although the classic lamps are off', …);
it('keeps the look of a lily pad when another is removed', …);
it('drips where the bamboo points, for all four turns', …);             // drops lie in water, within 0.35 m of its front
```

- [ ] **Step 2:** รันแล้วไม่ผ่าน แก้จนผ่าน เพิ่มเทสต์ว่า `built` กับสามแบบนี้รวมกันเท่ากับ `ITEM_IDS` และ `weight` ของสามแบบเท่ากับจำนวนสามเหลี่ยมที่วาดจริง (ใบบัวใช้รูปทรงที่หนักสุด)
- [ ] **Step 3:** ถ่ายภาพกลางคืนที่มีโคม 10 ดวง กับภาพบ่อที่มีใบบัว บัว โทริอิ และกก กับกระบอกไม้ไผ่ครบสี่มุมหมุน ดูว่าปากกระบอกหันลงน้ำทุกมุม
- [ ] **Step 4:** commit `Bring lamps, lily pads and the bamboo to the plot`

### Task 8: สถานะของโหมดจัดสวน

**Files:** Create: `src/domain/garden/editor.ts` Modify: `src/domain/{events,camera}.ts` Test: `tests/unit/editor.test.ts`

**Interfaces (Produces):**

```ts
export type Tool = 'look' | 'dig' | 'fill' | ItemId;
export const BRUSHES = [0.5, 1, 2] as const;
export const edit: {
  on: boolean;
  tool: Tool;
  brush: (typeof BRUSHES)[number];
  held: Item | null; // follows the pointer
  lifted: Item | null; // the item of the layout it was picked up from; not drawn in the garden layer
  selected: Item | null;
  problem: Problem | null;
  stroke: Set<number> | null;
  version: number; // rises when the marks on the grid change
};
export function startEdit(): void;
export function stopEdit(): void; // spreads the fish when the water changed since startEdit
export function choose(tool: Tool): void; // the same tool again puts it away
export function aim(x: number, z: number): void; // metres; moves what is held, or the brush
export function turn(): void;
export function drop(): Problem | null; // places what is held
export function select(ray: { from: number[]; way: number[] }): Item | null; // the nearest box hit
export function lift(): void; // picks up the selected item
export function remove(): Problem | null;
export function nudge(dx: number, dz: number): void; // cells, along the screen: the held or selected item, or the brush
export function paintTo(x: number, z: number): void;
export function endPaint(): Problem | null;
export function undo(): void;
export function redo(): void;
export function startEmpty(): void; // one round pond of 1.2 m in the middle, no items; can be undone
export function marks(): Uint8Array; // per cell: 0 none, 1 possible, 2 not possible
export function cancel(): boolean; // puts away what is held, then the tool, then the selection; false when nothing was left
// events.ts
editChanged: []; // only when something the interface shows has changed
// camera.ts
export const rayAt: (sx: number, sy: number) => { from: number[]; way: number[] };
```

- วางของใหม่แล้วของแบบเดิมยังอยู่ในมือ เพื่อปลูกพุ่มต่อกันได้เร็ว จน `Esc` แตะของเดิมในถาด หรือเต็มจำนวน ของที่ย้ายวางแล้วยังถูกเลือกอยู่ และการย้ายหนึ่งครั้งย้อนด้วยขั้นเดียว
- ถ้าของที่ต้องอยู่ริมน้ำวางไม่ได้ในมุมปัจจุบัน `aim` ลองอีกสามมุมและใช้มุมแรกที่วางได้
- `nudge` หมุนทิศตาม `orbit.yaw` ปัดเป็น 90° ที่ใกล้ที่สุด ลูกศรขึ้นจึงพาของออกห่างจากผู้เล่นเสมอ
- แปรงเก็บช่องตามเส้นระหว่างสองตำแหน่งของเมาส์ ลากเร็วแล้วไม่ขาด ตรวจ `noPond` ครั้งเดียวตอนปล่อย ระหว่างลากใช้แค่กฎระดับช่อง เพราะ `buildShore` ใช้เวลาหลายสิบมิลลิวินาที
- ประวัติเก็บ `Layout` 50 ก้อน การย้อนเรียก `setLayout` จึงผ่านทางเดียวกับการแก้

- [ ] **Step 1:** เขียนเทสต์:

```ts
it('plants several bushes in a row, and puts them away with cancel', …);
it('moves an item, and brings it back when cancelled', …);
it('does not drop on a taken cell, and says why', …);
it('turns the bamboo towards the water by itself', …);
it('paints without gaps under a fast hand', …);      // two points 5 m apart → every cell on the line
it('refuses to fill the last pond, and changes nothing', …);
it('undoes 50 steps and no more, and redoes them', …); // 60 edits, 50 undos → layout after edit 10
it('forgets what could be redone after a new edit', …);
it('undoing a moved item is one step', …);
it('moves the selected item away from the player whichever way the camera looks', …); // yaw 0, 90, 180, 270
it('spreads the fish once when finished, and only if the water changed', …);
it('selects the nearest of two items behind each other', …);
```

- [ ] **Step 2:** รันแล้วไม่ผ่าน เขียน `editor.ts` จนผ่าน แล้ว commit `Keep track of what the player is building`

### Task 9: grid บนพื้น เมาส์ และนิ้ว

**Files:**

- Create: `src/engine/grid.ts`, `src/engine/shaders/grid.ts`, `src/app/editInput.ts`
- Modify: `src/engine/{renderer,scene}.ts`, `src/app/input.ts`
- Test: `tests/visual/plotEdit.spec.ts`

**Interfaces:** Consumes: Task 8, `drawPlaced` Produces: `drawGrid(): void`, `handleEdit(kind: 'down' | 'move' | 'up' | 'cancel', e: PointerEvent): boolean` (true = โหมดจัดสวนใช้ event นี้แล้ว กล้องไม่ต้องทำ)

- `drawGrid` เรียกใน `drawWater` หลัง `mainProgram` และก่อนย่อขยายลงจอ เป็นสามเหลี่ยมเต็มจอที่ยิงรังสีลงระนาบ y = 0 ด้วย `rayOf` เดิม ระนาบเดียวกับ `camHit` ช่องสีจึงอยู่ใต้เมาส์พอดี เส้นตาราง 0.25 เมตรบางมากและหนาขึ้นทุก 1 เมตร จางลงเมื่อซูมออก สีช่องอ่านจาก texture 64 × 48 ที่อัปโหลดเมื่อ `edit.version` เปลี่ยน
- ซ่อน grid ตรงที่ของในชั้นสวนสูงเกิน 0.2 เมตร โดยเทียบกับ depth texture ของ `targets.garden` ไม่อย่างนั้นเส้นจะพาดทับพุ่มและโคม ผิวน้ำไม่มี depth จึงยังเห็น grid
- สีไม่ใช่สัญญาณเดียว: ช่องที่วางไม่ได้มีลายทแยง
- ของในมือวาดใน `drawMovingScenery` ไม่มีเงา `edit.lifted` ไม่อยู่ใน `gardenSlices` และเงา ตั้ง `shadow.dirty` ตอนยกและวาง

| ท่า                                  | โหมดจัดสวนทำ                                                |
| ----------------------------------- | ---------------------------------------------------------- |
| เมาส์เลื่อน มีของในมือ                   | ของตามเมาส์                                                 |
| คลิกหรือแตะ มีของในมือ                  | วาง                                                        |
| กดค้างแล้วลาก แปรง                    | ขุดหรือถม                                                    |
| แตะของ ไม่มีของในมือ                   | เลือก แตะพื้นว่างเลิกเลือก                                       |
| ลากของที่เลือกอยู่                       | ย้าย                                                        |
| ลากที่อื่น                              | เลื่อนกล้อง                                                   |
| คลิกขวาค้างลาก ล้อเมาส์ บิดหรือถ่างสองนิ้ว   | หมุนและซูมกล้องได้เสมอ แม้ถือแปรง                                |
| ปุ่มกลางค้างลาก หรือสองนิ้วลากไปทางเดียวกัน | เลื่อนกล้อง ซึ่งจำเป็นตอนถือแปรง นิ้วที่สองทำให้เส้นที่เพิ่งเริ่มระบายถูกยกเลิก |

- [ ] **Step 1:** เขียน `tests/visual/plotEdit.spec.ts` ส่วนท่าทาง ใช้ `perform` แบบเดียวกับ `plotInput.spec.ts` (ย้ายไป `tests/support/`): ทุกแถวของตารางหนึ่งเทสต์ ตรวจ `layout`, `orbit` และ `pellets.length === 0` บวก `a second finger takes back the dab it began with`
- [ ] **Step 2:** รันแล้วไม่ผ่าน เขียน `editInput.ts` และให้ `listenToPlot` ถาม `handleEdit` ก่อน จนผ่าน และ `plotInput.spec.ts` เดิมผ่านทุกข้อ
- [ ] **Step 3:** เขียน `grid.ts` แล้วเพิ่มเทสต์ `the grid lies under the pointer from every side`: ที่มุม 0°, 45°, 160° และซูมใกล้กับไกล อ่านพิกเซลที่ `worldToScreen` ของช่องที่ทำเครื่องหมาย ต้องเป็นสีเขียว และช่องข้าง ๆ ไม่เขียว กับ `the grid is gone after editing`: ภาพก่อนเข้าและหลังออกจากโหมดเท่ากันทุกพิกเซล
- [ ] **Step 4:** commit `Edit the plot with the mouse and with fingers`

### Task 10: ถาด แถบบน คีย์บอร์ด และรูปของ

**Files:**

- Create: `src/ui/components/Editor.tsx`, `src/engine/pictures.ts`
- Modify: `src/app/{actions,state,connectEvents}.ts`, `src/ui/{App.tsx,styles.css}`, `src/ui/components/{PlotControls,Icon}.tsx`, `src/ui/i18n/{th,en}.ts`, `src/domain/sky.ts`
- Test: `tests/e2e/editor.spec.ts`

**Interfaces (Produces):**

```ts
// state.ts
edit: {
  tool: Tool; brush: number; selected: ItemId | null; problem: Problem | null;
  canUndo: boolean; canRedo: boolean; used: number; // 0..1 of the budget
} | null; // null = not editing
// pictures.ts
export function itemPicture(id: ItemId): ImageData; // 112 × 112, in daylight, in the season of the moment
```

- ทางเข้า: ปุ่มดินสอ "จัดสวน / Edit garden" บนสุดของปุ่มทางซ้าย เข้าแล้วซ่อน Dock และ Panel ออกด้วย "เสร็จ / Done"
- แถบบน: ย้อน ทำซ้ำ เริ่มจากที่ว่าง เสร็จ (หมุนและซูมใช้ปุ่มทางซ้ายที่มีอยู่) ถาดล่าง: หมวด บ่อน้ำ | พุ่ม | หิน | ของแต่ง | ในน้ำ หมวดบ่อน้ำมี ขุด ถม และขนาดแปรงสามขนาด แถบ "พื้นที่ที่เหลือ / Room left" เป็น `role="meter"` เมื่อเลือกของมีปุ่ม หมุน ย้าย และลบ
- เหตุผลที่ทำไม่ได้แสดงใน `role="status"` เหนือถาด ข้อความครบทุก `Problem` ทั้งสองภาษา เช่น `carries`: "มีของวางอยู่บนสะพาน ย้ายของออกก่อน" / "Something stands on the bridge. Move it first." และ `noPond`: "ต้องเหลือบ่อให้ปลาอยู่อย่างน้อยหนึ่งบ่อ" / "The fish need at least one pond."
- ลากจากถาด: เมาส์เริ่มลากเมื่อขยับเกิน `DRAG_START` นิ้วลากแนวตั้งออกจากถาดคือหยิบของ แนวนอนคือเลื่อนถาด (`touch-action: pan-x`) ปล่อยนอกที่ดินคือยกเลิก
- รูปของ: ตั้งกล้อง `viewport.rect` และ `light` ชั่วคราว วาดของที่จุดนอกแผนที่เงาลง target 112 × 112 แล้ว `readPixels` คืนค่าทุกอย่างใน `finally` และปล่อย target เมื่อเสร็จ ทำทีละรูปต่อเฟรมตอนเปิดหมวด และทำใหม่เมื่อฤดูเปลี่ยน `sky.ts` export แสงกลางวัน
- คีย์บอร์ด (ใช้ `e.code` เพื่อให้ทำงานบนแป้นไทย): `Enter` วาง `KeyR` หมุน `Delete`/`Backspace` ลบ `Escape` เรียก `cancel()` ถ้าไม่เหลืออะไรให้ยกเลิกจึงออกจากโหมด `Ctrl/Cmd+KeyZ` ย้อน `+Shift` หรือ `Ctrl+KeyY` ทำซ้ำ ลูกศรเลื่อนของในมือ ของที่เลือก หรือแปรง และกล้องตามเมื่อใกล้ขอบจอ `Enter` ตอนถือแปรงคือระบายหนึ่งที ถ้าไม่มีทั้งสามอย่าง ลูกศรเลื่อนกล้องครั้งละ 0.25 เมตรตามทิศจอ ทั้งในและนอกโหมดจัดสวน ลูกศรไม่ทำงานเมื่อ focus อยู่ในช่องกรอกหรือตัวเลื่อน เลือกของในถาดด้วยคีย์บอร์ดแล้ว ของเริ่มที่กลางจอ
- React อ่านเฉพาะ `app.edit` ซึ่งเปลี่ยนตาม `editChanged` ตำแหน่งของในมือไม่ผ่าน React

- [ ] **Step 1:** เขียน `tests/e2e/editor.spec.ts`:

```ts
test('builds with the mouse, and finds it again after a reload', …);  // dig, drag a bush from the tray, move it, Done, reload → same items and water in the save
test('builds with a finger', …);                                      // hasTouch: tap an item, tap the ground
test('builds with the keyboard alone', …);                            // Tab to a lantern, Enter, arrows, KeyR, Enter, Delete, Ctrl+Z; then dig one dab
test('says why something cannot go there', …);
test('undo and redo from the buttons', …);
test('starts from an empty plot, and takes that back', …);
test('arrows move the view when nothing is held, but not a slider', …);
test('everything has room at 390x844 and 1280x640', …);               // no two controls overlap
test('no message is missing in either language', …);                  // unit, over Problem and ITEM_IDS
```

- [ ] **Step 2:** รันแล้วไม่ผ่าน เขียน UI จนผ่าน แล้วเปิดดูด้วยตาที่จอคอมและจอโทรศัพท์
- [ ] **Step 3:** commit `Give the editor a tray, buttons and keys` แล้วส่งภาพหน้าจอให้เจ้าของดู

### Task 11: ของเดิมย้ายมาอยู่ในบ่อของผู้เล่น

**Files:** Modify: `src/domain/{boats,wishes,breath,fireworks,pond}.ts`, `src/ui/components/Dock.tsx`, `src/ui/tabs/{GardenTab,SceneTab}.tsx` Test: `tests/unit/stage.test.ts`

**Interfaces:** Consumes: `stage()` จาก Task 2

- เรือออกจากจุดห่าง `stage()` ไปทางผู้เล่น 0.6 × r โคมอธิษฐานกระจายในรัศมี 0.6 × r โคมลอยน้ำใช้จุดบนวงก้นหอยรอบ `stage()` ที่ `clearance` เกิน 0.2 วงฝึกหายใจอยู่ที่ `stage()` และย่อให้พอดีเมื่อ r น้อยกว่า 0.73 พลุขึ้นหลังจุดกลางจอ 1.4 เมตรตามทิศกล้อง
- สวนดั้งเดิมไม่เรียก `stage()` ค่าคงที่และลำดับ `Math.random` เดิมอยู่ครบ
- แท็บสวนในสวนใหม่: ซ่อนสวิตช์ของทุกชิ้นที่ใช้การวางแทน เหลือฤดู มอส แหน พระจันทร์ และโคมลอยน้ำ แท็บฉากซ่อนมุมมอง ปุ่ม "ชีวิต" ใน Dock ซ่อนจนกว่าสัตว์จะมาในขั้น 5

- [ ] **Step 1:** เขียนเทสต์:

```ts
it.each(ponds)('puts boats, wishes, lamps and the ring on the water', …); // starter, one small pond of 0.6 m, a pond in a corner; shoreDist > 0 for all
it('lets a boat go in any pond without touching the bank at once', …);
it('keeps every classic position', …); // values recorded from main with a seeded Math.random
```

- [ ] **Step 2:** รันแล้วไม่ผ่าน แก้จนผ่าน เพิ่ม e2e ว่าแท็บสวนของสวนใหม่ไม่มีสวิตช์ `โคมหิน` แต่ของสวนเดิมยังมี
- [ ] **Step 3:** commit `Move boats, wishes and lanterns into the player's pond`

### Task 12: สวนตัวอย่าง การตรวจทั้งระบบ และการวัด

**Files:**

- Modify: `src/domain/garden/{layout,plot}.ts`, `tests/leaks/leaks.spec.ts`, `tests/e2e/recovery.spec.ts`, `tests/visual/plot.spec.ts`, `tests/visual/baseline/plot-*.jpg`, `tests/bench/bench.ts`, `docs/architecture.md`, `CLAUDE.md`
- Create: `docs/superpowers/plans/2026-12-30-my-garden-phase-2-results.md`

**Interfaces (Produces):** `SAMPLE: Layout` ใน `layout.ts` ซึ่ง `openPlot()` ใช้เมื่อไม่มีสวนในเซฟ

- สวนตัวอย่าง: บ่อจาก `starterCells()` กับของราว 45 ชิ้นรอบบ่อใหญ่ มีพุ่มอย่างน้อย 18 สะพานหนึ่ง โคมสี่ ใบบัวห้า โทริอิ กระบอกไม้ไผ่ ทางเดิน และรั้ว ใช้งบไม่เกิน 15% และเว้นที่ว่างฝั่งหนึ่งไว้ให้แต่งต่อ

- [ ] **Step 1:** เทสต์ `the sample garden obeys its own rules`: `parseLayout(SAMPLE)` เท่ากับ `SAMPLE` และ `used(SAMPLE) <= 0.15 * BUDGET` รันแล้วไม่ผ่าน จัดสวนจนผ่าน ส่งภาพให้เจ้าของดู
- [ ] **Step 2:** Leaks: `building for hours stays flat` วางของครบทุกแบบแล้วลบหนึ่งรอบเพื่อให้โมเดลถูกสร้าง จดจำนวนวัตถุการ์ดจอ จากนั้นวาง ย้าย ลบ ขุด ถม และย้อน 200 รอบ จำนวนต้องเท่าเดิม และ `dispose` แล้วเหลือ 0
- [ ] **Step 3:** Recovery: `a lost graphics context brings back the edited garden` ขุดบ่อและวางพุ่ม ทำให้ context หาย แล้วกู้คืน ภาพก่อนและหลังต้องเท่ากัน และแก้สวนต่อได้
- [ ] **Step 4:** วาด `plot-*.jpg` ใหม่ด้วยตัววาดซอฟต์แวร์ ดูทุกภาพ และตรวจด้วย `git status` ว่าไม่มีภาพอื่นเปลี่ยน
- [ ] **Step 5:** รัน `npm run test:e2e`, `npm run test:visual` และ `npm run test:leaks` ทั้งหมด จดผลและภาพที่ต่างตามที่เกิดจริง
- [ ] **Step 6:** เพิ่ม `?garden=full` ใน `tests/bench/`: ของรวมเต็ม `BUDGET` อัดอยู่กลางที่ดินให้เห็นพร้อมกัน เพราะผู้เล่นมักวางเป็นกลุ่ม วัดหลังรีสตาร์ตเครื่องหนึ่งครั้ง ตามที่ผลขั้นที่ 1 แนะนำ เทียบกับสวนดั้งเดิมสลับกัน เกณฑ์คือไม่เกิน 485k สามเหลี่ยมต่อเฟรมตอนนิ่ง 820k ตอนขยับ และแถวตอนนิ่งไม่ช้ากว่าสวนตัวอย่าง ถ้าเกิน ลด `BUDGET` จนผ่าน จดเวลา CPU ของแถวที่กล้องขยับด้วย เพราะของ 400 ชิ้นคือคำสั่งวาดหลายร้อยครั้ง
- [ ] **Step 7:** เขียนไฟล์ผล: ตัวเลขที่วัดได้ งบสุดท้าย เวลาปล่อยแปรง สิ่งที่ยังไม่ได้ลอง (มือถือจริง และ Linux CI) อัปเดต `docs/architecture.md` เรื่อง `Layout` และการเพิ่มของชิ้นใหม่ กับหัวข้อ State ใน `CLAUDE.md`
- [ ] **Step 8:** commit `Open the plot with a sample garden, and measure a full one` ไม่ push แล้วรายงานเจ้าของพร้อมวิธีเปิดดู

## เสร็จเมื่อ

- ผู้เล่นขุดบ่อ วางพุ่มและของแต่ง ปิดหน้า แล้วกลับมาเจอสวนเดิมพร้อมปลาของสวนนั้น ทั้งด้วยเมาส์ นิ้ว และคีย์บอร์ดอย่างเดียว
- สวนดั้งเดิม ปลา และสวิตช์ของมันไม่เปลี่ยน
- เทสต์ทุกชุดผ่าน หรือข้อที่ไม่ผ่านถูกจดไว้พร้อมเหตุผล และงบของมาจากผลวัดจริง
