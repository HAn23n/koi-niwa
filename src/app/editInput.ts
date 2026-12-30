/** The mouse and fingers while the player builds: what a press does to the brush, the item in the hand and the selection. */
import { rayAt } from '@/domain/camera';
import { aim, cancel, drop, edit, endPaint, itemAt, lift, paintTo, select } from '@/domain/garden/editor';
import { itemCentre } from '@/domain/garden/layout';
import { same } from '@/domain/garden/rules';
import { plotPoint } from '@/domain/interactions';

/** A press that stays within this many pixels is a tap. */
export const DRAG_START = 9;

/** The first finger or the left button, from down to up. */
let press: {
  id: number;
  x: number;
  y: number;
  dragging: boolean;
  /** What it does when it moves. Null leaves that to the camera. */
  use: 'paint' | 'move' | null;
  /** From the pointer to the middle of the item it took hold of, so that this does not jump. */
  reach: number[];
} | null = null;

/** True when building takes the event, so that the camera must leave it alone. Ask only about the first finger and the
 * left button; `cancel` drops what they began, also when a second finger comes. */
export function handleEdit(kind: 'down' | 'move' | 'up' | 'cancel', e: PointerEvent): boolean {
  const { pointerId: id, clientX: x, clientY: y } = e;
  if (kind === 'cancel') {
    // With nothing begun `cancel` would put the tool away.
    if (press?.use && (edit.stroke || edit.lifted)) cancel();
    press = null;
    return edit.on;
  }
  const at = plotPoint(x, y);
  if (kind === 'down') {
    press = null;
    if (!edit.on || !at) return false;
    press = { id, x, y, dragging: false, use: null, reach: [0, 0] };
    const { tool, held, selected } = edit;
    if (tool === 'dig' || tool === 'fill') {
      press.use = 'paint';
      paintTo(at[0], at[1]);
    } else if (held) aim(at[0], at[1]);
    else if (selected && same(selected, itemAt(rayAt(x, y)) ?? undefined)) {
      press.use = 'move';
      press.reach = itemCentre(selected).map((c, k) => c - at[k]);
    }
    return !!press.use;
  }

  const mine = press?.id === id ? press : null;
  if (kind === 'move') {
    if (mine && !mine.dragging && Math.hypot(x - mine.x, y - mine.y) > DRAG_START) {
      mine.dragging = true;
      if (mine.use === 'move') lift();
    }
    // A key may have put away the stroke or the item meanwhile; then the rest of the drag does nothing.
    if (!edit.on || !at) return !!mine?.use;
    if (mine?.use === 'paint') {
      if (edit.stroke) paintTo(at[0], at[1]);
    } else if (mine?.use === 'move') {
      if (edit.lifted) aim(at[0] + mine.reach[0], at[1] + mine.reach[1]);
    } else if (e.pointerType === 'mouse' && !mine?.dragging) aim(at[0], at[1]);
    return !!mine?.use;
  }

  if (mine) press = null;
  if (!edit.on || !mine) return edit.on || !!mine;
  if (mine.use === 'paint') endPaint();
  else if (mine.dragging) {
    // Where it does not fit it goes back, or it would stay in the air after the finger has gone.
    if (mine.use === 'move' && edit.lifted && drop()) cancel();
  } else if (edit.held) {
    if (at) aim(at[0], at[1]);
    drop();
  } else if (edit.tool === 'look') select(rayAt(x, y));
  return true;
}
