/** A blank page that can load single modules from the dev server, plus counters for everything that could leak. */
import type { CDPSession, Page } from '@playwright/test';

export async function openLab(page: Page) {
  await page.addInitScript(() => {
    // Counts WebGL objects that were created and not deleted.
    const live: Record<string, Set<unknown>> = {};
    (window as never as { live: typeof live }).live = live;
    const p = WebGL2RenderingContext.prototype as never as Record<string, (...a: unknown[]) => unknown>;
    for (const kind of ['Texture', 'Buffer', 'Framebuffer', 'Renderbuffer', 'Program', 'Shader', 'VertexArray']) {
      const set = (live[kind] = new Set()),
        create = p[`create${kind}`],
        remove = p[`delete${kind}`];
      p[`create${kind}`] = function (...a) {
        const o = create.apply(this, a);
        set.add(o);
        return o;
      };
      p[`delete${kind}`] = function (o, ...rest) {
        set.delete(o);
        return remove.call(this, o, ...rest);
      };
    }
  });
  await page.route('**/lab', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><body style="margin:0"><canvas style="display:block;width:320px;height:180px"></canvas></body>',
    }),
  );
  await page.goto('/lab');
}

export const liveObjects = (page: Page): Promise<Record<string, number>> =>
  page.evaluate(() =>
    Object.fromEntries(
      Object.entries((window as never as { live: Record<string, Set<unknown>> }).live).map(([k, v]) => [k, v.size]),
    ),
  );

export async function measure(cdp: CDPSession) {
  await cdp.send('HeapProfiler.collectGarbage');
  const { metrics } = await cdp.send('Performance.getMetrics');
  const get = (name: string) => metrics.find((m) => m.name === name)!.value;
  return {
    heapMB: get('JSHeapUsedSize') / 1e6,
    listeners: get('JSEventListeners'),
    nodes: get('Nodes'),
    audio: get('AudioHandlers'),
  };
}
