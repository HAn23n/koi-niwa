/** Mouse and fingers on the player's own garden, sent to the real listener without drawing anything. */
import type { Page } from '@playwright/test';
import type { Tool } from '../../src/domain/garden/editor';
import type { Item } from '../../src/domain/garden/layout';
import { openLab } from './lab';

/** Finger number, or 0 for the mouse, x, y, and which button is held (1 = middle, 2 = right). */
export type Step = ['down' | 'move' | 'up' | 'cancel' | 'blur', id: number, x: number, y: number, button?: number];

/** The state to begin with while building. Steps are then points of the ground, in metres. */
export interface Building {
  items?: Item[];
  selected?: Item;
  tool?: Tool;
}

/** What a gesture did to the view, to the pond and to the garden. */
export async function perform(page: Page, steps: Step[], wheel = 0, building?: Building) {
  await openLab(page);
  return page.evaluate(
    async ([gesture, deltaY, start]) => {
      const canvas = document.querySelector('canvas')!;
      canvas.setPointerCapture = () => {};
      const load = (path: string) => import(`/src/${path}.ts`);
      const m = Object.assign(
        {},
        ...(await Promise.all(
          [
            'app/input',
            'domain/boats',
            'domain/camera',
            'domain/fish',
            'domain/garden/editor',
            'domain/garden/layout',
            'domain/garden/orbit',
            'domain/garden/plot',
          ].map(load),
        )),
      );
      m.openPlot();
      if (start?.items) m.openPlot({ ...m.garden.layout, items: start.items });
      Object.assign(m.viewport, { w: 960, h: 540 });
      m.updateRect();
      m.setView('pond', true);
      m.listenToCanvas(canvas, new AbortController().signal);
      const boat = { x: 0, z: -3, vx: 0, vz: 0, yaw: 0, age: 0, color: 0 };
      if (start) {
        m.boats.push(boat);
        m.startEdit();
        if (start.selected) {
          const [x, z] = m.itemCentre(start.selected);
          m.select({ from: [x, 5, z], way: [0, -1, 0] });
        }
        if (start.tool) m.choose(start.tool);
      }
      const before = { ...m.orbit },
        cells = [...m.garden.cells],
        // All of them before the first step, because the camera may move.
        points = gesture.map(([, , x, y]) => (start ? m.worldToScreen(x, 0, y) : [x, y]));
      gesture.forEach(([type, id, , , button = 0], i) => {
        if (type === 'blur') return window.dispatchEvent(new Event('blur'));
        canvas.dispatchEvent(
          new PointerEvent(`pointer${type}`, {
            pointerId: id,
            isPrimary: id < 2,
            pointerType: button || !id ? 'mouse' : 'touch',
            clientX: points[i][0],
            clientY: points[i][1],
            button: type === 'move' ? -1 : button,
          }),
        );
      });
      if (deltaY) canvas.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
      const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      canvas.dispatchEvent(menu);
      const { tool, held, lifted, selected, problem, stroke } = m.edit,
        wet = (value: number) => m.garden.cells.filter((c: number, i: number) => c === value && cells[i] !== c).length;
      return {
        before,
        after: { ...m.orbit },
        pellets: m.pond.pellets.length,
        menuStopped: menu.defaultPrevented,
        items: m.garden.layout.items,
        dug: wet(1),
        filled: wet(0),
        steps: +m.canUndo(),
        edit: { tool, held, lifted, selected, problem, painting: !!stroke },
        boatPushed: !!(boat.vx || boat.vz),
      };
    },
    [steps, wheel, building] as const,
  );
}

/** Two fingers around (480, 270): how far apart and at what angle, in degrees. */
export const pair = (apart: number, angle: number, middle = [480, 270]): [number, number][] => {
  const a = (angle * Math.PI) / 180,
    x = (Math.cos(a) * apart) / 2,
    y = (Math.sin(a) * apart) / 2;
  return [
    [middle[0] - x, middle[1] - y],
    [middle[0] + x, middle[1] + y],
  ];
};
export const twoFingers = (from: [number, number][], to: [number, number][]): Step[] => [
  ['down', 1, ...from[0]],
  ['down', 2, ...from[1]],
  ['move', 1, ...to[0]],
  ['move', 2, ...to[1]],
  ['up', 1, ...to[0]],
  ['up', 2, ...to[1]],
];
