/**
 * Ducks, the hare, the squirrel, the owl and the paper boats. Smooth sculpted bodies are modelled once, in units of
 * about half a body length facing +x, and stamped into two meshes every frame: one with fur, one without. Plumage,
 * coats and paper are painted by `engine/shaders/visitors.ts`.
 */
import { ducks, ducksOut } from '@/domain/animals/ducks';
import { frameOf, offset } from '@/domain/animals/frame';
import { owl, owlOut, owlPose } from '@/domain/animals/owl';
import { rabbit, rabbitPose } from '@/domain/animals/rabbit';
import { SQUIRREL_PATH, squirrel } from '@/domain/animals/squirrel';
import { boatLift, boats } from '@/domain/boats';
import { DECK_Y, onDeck } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { world } from '@/domain/world';
import { gl } from '@/engine/gpu';
import { STRIDE, changed, drawMesh, mesh } from '@/engine/mesh';
import { actorProgram } from '@/engine/shaders/actors';
import { type Vec, type Vec3, TAU, ellipsoid, mix, mix3, normalize, once, smoothMin, smoothstep } from '@/shared/math';
import {
  type Cast,
  type Part,
  blob,
  byPlace,
  cast,
  critters,
  limb,
  place,
  sculpt,
  sculptInto,
  sheet,
  stamp,
} from './sculpt';

const KIND = 11;
/* Parts of the visitor material */
const DUCK = 1,
  DUCK_HEAD = 2,
  DUCK_WING = 3,
  DUCK_BILL = 4,
  DUCKLING = 5,
  HARE = 10,
  HARE_HEAD = 11,
  HARE_EAR = 12,
  HARE_WHITE = 13,
  SQUIRREL = 20,
  SQUIRREL_HEAD = 21,
  SQUIRREL_TAIL = 22,
  SQUIRREL_EAR = 23,
  ACORN = 24,
  SQUIRREL_PAW = 25,
  OWL = 30,
  OWL_HEAD = 31,
  OWL_WING = 32,
  OWL_BEAK = 33,
  OWL_FOOT = 34,
  EYE = 40,
  HULL = 50,
  SAIL = 51,
  INSIDE = 52,
  SHADE = 90;

const O: Vec3 = [0, 0, 0],
  X: Vec3 = [1, 0, 0],
  Y: Vec3 = [0, 1, 0],
  Z: Vec3 = [0, 0, 1];
/** More than any single model needs; a cast keeps only what it used. */
const ROOM = 4000;

type Coordinates = (d: Float32Array, o: number) => Vec;
const bySheet: Coordinates = (d, o) => [d[o + 6], d[o + 7], 0];

/** Models something and says what it is made of. `fur` is the length of its hair in metres. */
function skin(part: number, model: () => void, fur = 0, variant = 0, coordinates: Coordinates = byPlace) {
  const from = critters.n;
  model();
  for (let i = from; i < critters.n; i++) {
    const o = i * STRIDE;
    critters.d.set([...coordinates(critters.d, o), part, KIND, variant, fur, 1], o + 6);
  }
}

/** One of the ellipsoids a body is melted together from; `blend` is how softly it joins the ones before. */
type Lump = [x: number, y: number, z: number, a: number, b: number, c: number, blend?: number];
/** The same lump on both sides. */
const both = (x: number, y: number, z: number, a: number, b: number, c: number, blend?: number): Lump[] => [
  [x, y, z, a, b, c, blend],
  [x, y, -z, a, b, c, blend],
];
function body(centre: Vec, lumps: Lump[], nu = 34, nv = 30, floor = -9) {
  const shape = sculpt(nu, nv, centre, (p) => {
    let d = 9;
    lumps.forEach(([x, y, z, a, b, c, blend = 0.15], i) => {
      const e = ellipsoid(p, [x, y, z], [a, b, c]);
      d = i ? smoothMin(d, e, blend) : e;
    });
    return Math.max(d, floor - p[1]);
  });
  return () => place(shape, O, X, Y, Z, 1, 1, 0, 0, 1, 1, KIND);
}

/** Round dark eyes. `ahead` turns them from the sides (0) to the front. */
const eyes = (x: number, y: number, z: number, r: number, ahead = 0.35) =>
  skin(EYE, () => {
    const l = Math.hypot(ahead, 1);
    for (const d of [1, -1])
      blob([x, y, z * d], [ahead / l, 0, d / l], Y, [-d / l, 0, ahead / l], r * 0.6, r, r, KIND, 0, 0, 8, 12);
  });

/** A leaf-shaped ear, hollow in front. Its pattern runs along it, across it and from back to front. */
function ear(part: number, base: Vec, up: Vec, d: number, length: number, width: number, fur: number, variant = 0) {
  const dir = normalize(up),
    side = normalize([dir[2] * 0.35, 0, d]),
    n = normalize([
      dir[1] * side[2] - dir[2] * side[1],
      dir[2] * side[0] - dir[0] * side[2],
      dir[0] * side[1] - dir[1] * side[0],
    ]),
    front = n[0] < 0 ? n.map((q) => -q) : n;
  skin(
    part,
    () =>
      sheet(
        9,
        14,
        (u, v) => {
          const a = v * TAU,
            w = width * Math.sin(Math.PI * (0.17 + 0.83 * u) ** 0.85) + 0.004,
            t = Math.sin(a) * w * (Math.sin(a) > 0 ? 0.12 : 0.5);
          return [0, 1, 2].map(
            (i) => base[i] + dir[i] * length * u + side[i] * Math.cos(a) * w + front[i] * (t - 0.1 * length * u * u),
          );
        },
        [0, 1, 2].map((i) => base[i] + dir[i] * length * 0.5 - front[i] * width * 0.1),
      ),
    fur,
    variant,
    (q, o) => [q[o + 6], Math.cos(q[o + 7] * TAU), Math.sin(q[o + 7] * TAU)],
  );
}

const duck = once(() => {
  const trunk = body(
      [0, 0.16, 0],
      [
        [-0.05, 0.13, 0, 0.86, 0.33, 0.42],
        [0.45, 0.18, 0, 0.46, 0.34, 0.37, 0.2],
        [-0.86, 0.27, 0, 0.38, 0.1, 0.19, 0.2],
      ],
    ),
    skull = body(
      O,
      [
        [0, 0.02, 0, 0.25, 0.2, 0.185],
        [0.13, -0.02, 0, 0.17, 0.13, 0.13, 0.12],
        [-0.07, -0.3, 0, 0.14, 0.36, 0.14, 0.16],
        [-0.12, -0.62, 0, 0.27, 0.24, 0.23, 0.2],
      ],
      36,
      28,
    );
  return {
    body: cast(ROOM, () => {
      skin(DUCK, trunk);
      const wing = (d: number) => (u: number, v: number) => {
        const a = (v - 0.5) * 2,
          half = 0.24 * Math.sin(Math.min(1, u * 1.7 + 0.18) * Math.PI * 0.5) * (1 - smoothstep(0.4, 1, u) * 0.86),
          out = mix(0.37, 0.1, smoothstep(0.3, 1, u) ** 1.3) - 0.1 * a * Math.abs(a) - 0.09 * (1 - u) ** 5 + 0.045;
        return [mix(0.48, -1.04, u), 0.25 + a * half + 0.1 * u, d * out];
      };
      for (const d of [1, -1]) skin(DUCK_WING, () => sheet(14, 10, wing(d), [-0.2, 0.15, -d]), 0, 0, bySheet);
    }),
    /** Around the middle of the skull, with the neck hanging from it. */
    head: cast(ROOM, () => {
      skin(DUCK_HEAD, skull);
      const bill = (u: number, v: number) => {
        const a = v * TAU,
          end = Math.sqrt(Math.max(0, 1 - u ** 7)),
          w = (0.078 + 0.022 * smoothstep(0.35, 0.85, u)) * end,
          h = mix(0.085, 0.022, Math.sqrt(u)) * end;
        return [0.2 + 0.37 * u, -0.03 - 0.045 * u + 0.012 * u * u + Math.sin(a) * h, Math.cos(a) * w];
      };
      skin(DUCK_BILL, () => sheet(12, 12, bill, [0.36, -0.05, 0]));
      eyes(0.105, 0.055, 0.168, 0.034);
    }),
  };
});

const duckling = once(() => {
  const down = body(
    [0.16, 0.34, 0],
    [
      [-0.06, 0.18, 0, 0.56, 0.31, 0.37],
      [-0.52, 0.3, 0, 0.2, 0.12, 0.13, 0.2],
      [0.24, 0.4, 0, 0.24, 0.3, 0.22, 0.2],
      [0.38, 0.65, 0, 0.265, 0.235, 0.23, 0.14],
    ],
    36,
    28,
  );
  return cast(ROOM, () => {
    skin(DUCKLING, down, 0.0045);
    // Only the dark half of the bill's pattern.
    skin(
      DUCK_BILL,
      () => blob([0.665, 0.6, 0], X, Y, Z, 0.11, 0.035, 0.062, KIND, 0, 0, 6, 10),
      0,
      0,
      (d, o) => [0.2, d[o + 1], d[o + 2]],
    );
    eyes(0.5, 0.685, 0.198, 0.054, 0.6);
  });
});

/** A hare in brown (0) or in its winter white (1). */
function hare(variant: number) {
  const fur = 0.0065,
    trunk = body(
      [-0.12, 0.4, 0],
      [
        [-0.3, 0.41, 0, 0.55, 0.41, 0.35],
        [0.26, 0.42, 0, 0.36, 0.34, 0.26, 0.3],
        ...both(-0.36, 0.26, 0.2, 0.37, 0.28, 0.18, 0.12),
        ...both(0.42, 0.07, 0.12, 0.19, 0.08, 0.08, 0.1),
      ],
      40,
      34,
      0,
    ),
    // Longer than it is wide, with a blunt muzzle.
    skull = body(
      O,
      [
        [0, 0.02, 0, 0.3, 0.245, 0.225],
        [0.2, -0.045, 0, 0.2, 0.155, 0.145, 0.16],
        ...both(0.1, -0.07, 0.09, 0.19, 0.15, 0.13, 0.1),
      ],
      34,
      32,
    );
  return {
    body: cast(ROOM, () => {
      skin(HARE, trunk, fur, variant);
      skin(HARE_WHITE, () => blob([-0.86, 0.38, 0], X, Y, Z, 0.13, 0.15, 0.12, KIND, 0, 0, 8, 12), 0.013, variant);
    }),
    head: cast(ROOM, () => {
      skin(HARE_HEAD, skull, fur * 0.8, variant);
      for (const d of [1, -1])
        ear(HARE_EAR, [-0.1, 0.17, d * 0.09], [-0.42, 1, d * 0.24], d, 0.66, 0.1, 0.003, variant);
      eyes(0.13, 0.055, 0.196, 0.06, 0.35);
    }),
  };
}
const hares = once(() => [hare(0), hare(1)] as const);

/** Sitting up with an acorn, and stretched out running. The head belongs to both. */
const squirrels = once(() => {
  const fur = 0.0045,
    skull = body(
      O,
      [
        [0, 0.02, 0, 0.25, 0.205, 0.19],
        [0.21, -0.045, 0, 0.155, 0.105, 0.1, 0.12],
        ...both(0.1, -0.07, 0.09, 0.13, 0.1, 0.09, 0.08),
      ],
      28,
      24,
    ),
    upright = body(
      [0, 0.45, 0],
      [
        [-0.1, 0.33, 0, 0.35, 0.33, 0.3],
        [0.07, 0.68, 0, 0.23, 0.36, 0.2, 0.25],
        ...both(0.05, 0.24, 0.22, 0.3, 0.23, 0.13, 0.1),
        ...both(0.24, 0.05, 0.2, 0.22, 0.06, 0.08, 0.08),
      ],
    ),
    stretched = body(
      [0, 0.32, 0],
      [
        [-0.22, 0.34, 0, 0.44, 0.25, 0.24],
        [0.3, 0.33, 0, 0.4, 0.2, 0.18, 0.25],
        ...both(-0.32, 0.22, 0.17, 0.26, 0.2, 0.12, 0.1),
      ],
    ),
    paw = (points: Vec[], radii: number[]) => skin(SQUIRREL_PAW, () => limb(points, radii), fur * 0.6),
    tail = (points: Vec[], radii: number[]) => skin(SQUIRREL_TAIL, () => limb(points, radii), 0.017);
  return {
    head: cast(ROOM, () => {
      skin(SQUIRREL_HEAD, skull, fur * 0.7);
      for (const d of [1, -1]) ear(SQUIRREL_EAR, [-0.06, 0.15, d * 0.115], [-0.12, 1, d * 0.28], d, 0.27, 0.068, 0.004);
      eyes(0.135, 0.045, 0.168, 0.062, 0.6);
    }),
    sit: cast(ROOM, () => {
      skin(SQUIRREL, upright, fur);
      for (const d of [1, -1])
        paw(
          [
            [0.16, 0.82, d * 0.17],
            [0.3, 0.68, d * 0.17],
            [0.39, 0.76, d * 0.055],
          ],
          [0.07, 0.055, 0.045],
        );
      const nut = [0.43, 0.79, 0];
      skin(
        ACORN,
        () => blob(nut, X, Y, Z, 0.062, 0.085, 0.062, KIND, 0, 0, 8, 12),
        0,
        0,
        // Painted around its own middle.
        (d, o) => [0, 1, 2].map((i) => d[o + i] - nut[i]),
      );
      tail(
        [
          [-0.32, 0.14, 0],
          [-0.62, 0.3, 0],
          [-0.62, 0.78, 0],
          [-0.46, 1.16, 0],
          [-0.66, 1.42, 0],
        ],
        [0.07, 0.15, 0.2, 0.18, 0.07],
      );
    }),
    run: cast(ROOM, () => {
      skin(SQUIRREL, stretched, fur, 1);
      for (const d of [1, -1]) {
        paw(
          [
            [0.5, 0.26, d * 0.12],
            [0.66, 0.12, d * 0.13],
            [0.8, 0.04, d * 0.12],
          ],
          [0.08, 0.055, 0.04],
        );
        paw(
          [
            [-0.4, 0.18, d * 0.18],
            [-0.52, 0.08, d * 0.19],
            [-0.66, 0.03, d * 0.18],
          ],
          [0.1, 0.06, 0.04],
        );
      }
      tail(
        [
          [-0.58, 0.36, 0],
          [-0.86, 0.46, 0],
          [-1.18, 0.56, 0],
          [-1.52, 0.52, 0],
        ],
        [0.07, 0.15, 0.17, 0.05],
      );
    }),
  };
});

const owlModel = once(() => {
  // Upright and full-chested, with a large round head sunk into the shoulders.
  const trunk = body(
      [0, 0.42, 0],
      [
        [0, 0.58, 0, 0.36, 0.5, 0.38],
        [0.06, 0.4, 0, 0.32, 0.36, 0.33, 0.2],
        [-0.26, 0.12, 0, 0.16, 0.26, 0.15, 0.15],
      ],
    ),
    skull = body(
      O,
      [
        [0, 0, 0, 0.345, 0.31, 0.375],
        [-0.04, -0.17, 0, 0.32, 0.24, 0.34, 0.2],
      ],
      36,
      36,
    ),
    /** Small round wings, held close. */
    wing = (d: number) => (u: number, v: number) => {
      const a = (v - 0.5) * 2,
        w = 0.22 * Math.sin(Math.min(1, u * 1.5 + 0.22) * Math.PI * 0.5) * (1 - smoothstep(0.5, 1, u) * 0.8),
        out = 0.39 * Math.sqrt(Math.max(0, 1 - ((u - 0.4) / 0.82) ** 2)) - 0.1 * a * a + 0.035;
      return [-0.05 - 0.17 * u + a * w, mix(0.93, 0.1, u), d * out];
    };
  /** One wide, rounded wing, spread to the side, seen from its shoulder. */
  const spread = (d: number) => (u: number, v: number) => {
    const chord =
      0.62 * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.45) / 0.55) ** 2.4)) * mix(0.8, 1, smoothstep(0, 0.3, u));
    return [0.1 * (1 - u) - 0.06 * Math.sin(v * Math.PI), 0.24 - 0.1 * u - chord * v, d * (0.2 + 1.05 * u)];
  };
  return {
    body: cast(ROOM, () => {
      skin(OWL, trunk, 0.005);
      for (const d of [1, -1])
        skin(OWL_FOOT, () => blob([0.2, 0.02, d * 0.14], X, Y, Z, 0.12, 0.05, 0.08, KIND, 0, 0, 6, 10), 0.003);
    }),
    folded: cast(ROOM, () => {
      for (const d of [1, -1]) skin(OWL_WING, () => sheet(12, 10, wing(d), [0, 0.42, 0]), 0, 0, bySheet);
    }),
    spread: [1, -1].map((d) =>
      cast(ROOM, () => skin(OWL_WING, () => sheet(14, 8, spread(d), [3, 0, 0]), 0, 0, bySheet)),
    ),
    head: cast(ROOM, () => {
      skin(OWL_HEAD, skull, 0.0035);
      skin(OWL_BEAK, () =>
        limb(
          [
            [0.3, -0.03, 0],
            [0.37, -0.065, 0],
            [0.365, -0.135, 0],
          ],
          [0.034, 0.03, 0.008],
        ),
      );
    }),
    /** Around the middle between the eyes, so shutting them is a squash. */
    eyes: cast(ROOM, () => eyes(0, 0, 0.148, 0.074, 2.2)),
  };
});

/** A folded paper boat: two outer panels, the well between them and the peak in the middle. */
const boat = (variant: number) =>
  cast(ROOM, () => {
    const panel = (part: number, a: Vec, b: Vec, c: Vec, d: Vec) =>
      skin(part, () => sheet(6, 4, (u, v) => mix3(mix3(a, b, u), mix3(d, c, u), v)), 0, variant);
    for (const d of [1, -1]) {
      for (const e of [1, -1]) {
        panel(HULL, [e, 0.46, 0], [0, 0.32, d * 0.33], [0, -0.03, d * 0.15], [e * 0.58, -0.03, 0]);
        panel(INSIDE, [e * 0.97, 0.45, 0], [0, 0.315, d * 0.32], [0, 0.1, d * 0.05], [e * 0.5, 0.1, 0]);
      }
      panel(SAIL, [-0.5, 0.14, d * 0.035], [0.5, 0.14, d * 0.035], [0.004, 0.8, d * 0.004], [-0.004, 0.8, d * 0.004]);
    }
  });
const boatModels = once(() => [0, 1, 2, 3].map(boat));

/** A disc for the soft shadow under whoever sits on the bridge. */
const shade = once(() =>
  cast(ROOM, () => skin(SHADE, () => sheet(1, 20, (u, v) => [Math.cos(v * TAU) * u, 0, Math.sin(v * TAU) * u]))),
);

/** Models everything ahead of time; doing it on the first frame would cause a hitch. */
export const visitorShapes = () => void [duck(), duckling(), hares(), squirrels(), owlModel(), boatModels(), shade()];

/** Smooth things and furry ones apart: only the second is drawn again for every layer of fur. */
const smooth: Part = { m: mesh(8000), i: null };
const furry: Part = { m: mesh(18000), i: null };
const shades: Part = { m: mesh(100), i: null };
export const visitorMeshes = [smooth.m, furry.m, shades.m];

const SIZE = { duck: 0.135, duckling: 0.088, hare: 0.138, squirrel: 0.118, owl: 0.145, boat: 0.14 };

type Placing = readonly [Vec, Vec3, Vec3, Vec3];
const facing = (o: Vec, yaw: number, pit = 0): Placing => [o, ...frameOf(yaw, pit)];
const put = (c: Cast, [o, F, U, S]: Placing, size: number, thick = 1) => stamp(c, o, F, U, S, size, thick);
/** A point given in the units of a model that stands somewhere. */
const on = ([o, F, U, S]: Placing, size: number, x: number, y: number) => offset(o, F, U, S, x * size, y * size, 0);

const hareHere = () => settings.rabbit && rabbit.st !== 'gone';
const squirrelHere = () => settings.squirrel && squirrel.st !== 'gone';

/** The owl standing or flying, and its head, which stays level and looks up a little, towards the camera. */
function owlPlacing() {
  const { p, yaw, lean, wings } = owlPose(),
    body = facing(p, yaw, -1.05 * lean),
    neck = on(body, SIZE.owl, 0, 1.16 + 0.012 * Math.sin(world.time * 1.6));
  return { body, wings, head: facing(neck, yaw + owl.look * (1 - lean), 0.12) };
}
/** Turns a wing about the length of the body, `a` above level. `d` is its side. */
const lifted = ([o, F, U, S]: Placing, d: number, a: number): Placing => {
  const c = Math.cos(a),
    s = Math.sin(a) * d;
  return [
    offset(o, F, U, S, 0, 0.74 * SIZE.owl, 0),
    offset([0, 0, 0], F, U, S, c, 0, s),
    U,
    offset([0, 0, 0], F, U, S, -s, 0, c),
  ];
};

function buildSmooth() {
  const t = world.time;
  if (ducksOut()) {
    const [mother] = ducks,
      size = SIZE.duck,
      paddle = Math.sin(t * 4.2),
      at = [mother.x, 0.003 * Math.sin(t * 2.3) - 0.004, mother.z],
      stand = facing(at, mother.yaw + 0.03 * paddle, 0.02 * paddle),
      look = 0.35 * Math.sin(t * 0.43) * Math.sin(t * 0.17),
      neck = on(stand, size, 0.66 + 0.025 * paddle, 0.8);
    put(duck().body, stand, size);
    put(duck().head, facing(neck, mother.yaw + look), size);
  }
  if (owlOut()) {
    const { head } = owlPlacing(),
      [, F, U, S] = head;
    put(owlModel().eyes, [on(head, SIZE.owl, 0.292, 0.015), F, U, S], SIZE.owl, owl.blink ? 0.1 : 1);
  }
  for (const b of boats) {
    const rock = Math.sin(t * 1.9 + b.color * 3);
    put(boatModels()[b.color], facing([b.x, mix(-0.16, 0, boatLift(b)), b.z], b.yaw, rock * 0.035), SIZE.boat);
  }
}

function buildFurry() {
  const t = world.time;
  if (ducksOut())
    for (let i = 1; i < ducks.length; i++) {
      const d = ducks[i],
        wag = Math.sin(t * 6.5 + i * 2),
        at = [d.x, 0.003 * Math.sin(t * 2.7 + i * 1.7) - 0.003, d.z];
      put(duckling(), facing(at, d.yaw + 0.06 * wag, 0.03 * wag), SIZE.duckling);
    }
  if (hareHere()) {
    const { p, hop, yaw } = rabbitPose(),
      size = SIZE.hare,
      model = hares()[settings.theme === 'winter' ? 1 : 0],
      stand = facing([p[0], p[1] + hop * 0.04, p[2]], yaw, hop * 0.16),
      n = rabbit.nibble,
      chew = n * 0.02 * Math.sin(t * 20),
      neck = on(stand, size, 0.52 + 0.08 * n, 0.76 - 0.3 * n + chew);
    put(model.body, stand, size, 1 + 0.012 * Math.sin(t * 3.4));
    put(model.head, facing(neck, yaw + (1 - n) * 0.25 * Math.sin(t * 0.6), 0.06 - 0.34 * n), size);
  }
  if (squirrelHere()) {
    const q = squirrel,
      size = SIZE.squirrel,
      { head, sit, run } = squirrels(),
      [a, b, c] = SQUIRREL_PATH,
      p = q.s < 0.6 ? mix3(a, b, q.s / 0.6) : mix3(b, c, (q.s - 0.6) / 0.4),
      out = Math.atan2(c[2] - a[2], c[0] - a[0]);
    if (q.st === 'sit') {
      // Side on, or the tail would hide behind the head.
      const yaw = 2.7 + 0.2 * Math.sin(t * 0.5),
        stand = facing(p, yaw);
      put(sit, stand, size);
      put(head, facing(on(stand, size, 0.12, 1.1 + 0.012 * Math.sin(t * 17)), yaw, -0.08), size);
    } else {
      const bound = Math.sin(t * 13),
        yaw = q.st === 'back' ? out + Math.PI : out,
        stand = facing([p[0], p[1] + Math.abs(bound) * 0.03, p[2]], yaw, bound * 0.14);
      put(run, stand, size);
      put(head, facing(on(stand, size, 0.78, 0.48), yaw, 0.05), size);
    }
  }
  if (owlOut()) {
    const { body, head, wings } = owlPlacing(),
      model = owlModel();
    put(model.body, body, SIZE.owl);
    put(model.head, head, SIZE.owl);
    if (owl.st === 'sit') put(model.folded, body, SIZE.owl);
    else [1, -1].forEach((d, i) => put(model.spread[i], lifted(body, d, wings), SIZE.owl));
  }
}

export function buildVisitors() {
  const hareIn = hareHere(),
    squirrelIn = squirrelHere();
  // The triangles change only when somebody comes, goes or gets up.
  const cast = [
    ducksOut(),
    hareIn,
    squirrelIn,
    squirrelIn && squirrel.st === 'sit',
    owlOut() && owl.st === 'sit',
    owlOut(),
    boats.length,
  ].join('|');
  if (changed('visitors', cast)) smooth.i = furry.i = shades.i = null;
  sculptInto(smooth, buildSmooth);
  sculptInto(furry, buildFurry);
  sculptInto(shades, () => {
    if (!hareIn) return;
    const { p, hop, yaw } = rabbitPose(),
      size = onDeck(p[0], p[2]) ? 0.15 * (1 - 0.3 * hop) : 0;
    put(shade(), facing([p[0], DECK_Y + 0.004, p[2]], yaw), size);
  });
}

function blended(draw: () => void) {
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  draw();
  gl.depthMask(true);
  gl.disable(gl.BLEND);
}

/** `fur` is the number of layers of hair, 0 for mirror images and shadows. */
export function drawVisitors(fur = 0) {
  if (smooth.m.n) drawMesh(smooth.m);
  if (fur && shades.m.n) blended(() => drawMesh(shades.m));
  if (!furry.m.n) return;
  drawMesh(furry.m);
  if (!fur) return;
  blended(() => {
    for (let i = 1; i <= fur; i++) {
      gl.uniform1f(actorProgram.u.uShell, i / fur);
      drawMesh(furry.m);
    }
  });
  gl.uniform1f(actorProgram.u.uShell, 0);
}
