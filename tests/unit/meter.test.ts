import { expect, it } from 'vitest';
import { shortCardName } from '@/engine/meter';

it.each([
  [
    'ANGLE (NVIDIA, NVIDIA GeForce RTX 4050 Laptop GPU (0x000028A1) Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'NVIDIA GeForce RTX 4050 Laptop GPU',
  ],
  ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 'Apple M2'],
  ['ANGLE (Qualcomm, Vulkan 1.3.128 (Adreno (TM) 740 (0x43050A01)), Adreno Vulkan Driver)', 'Adreno (TM) 740'],
  ['Adreno (TM) 650', 'Adreno (TM) 650'],
  ['Mozilla', 'Mozilla'],
])('shortens %s', (raw, short) => {
  expect(shortCardName(raw)).toBe(short);
});
