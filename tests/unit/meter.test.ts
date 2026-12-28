import { expect, it } from 'vitest';
import { isIntegrated, shortCardName } from '@/engine/meter';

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

it.each([
  ['Intel(R) UHD Graphics', true],
  ['Intel(R) Iris(R) Xe Graphics', true],
  ['AMD Radeon(TM) Graphics', true],
  ['AMD Radeon(TM) Vega 8 Graphics', true],
  ['Intel(R) Arc(TM) A770 Graphics', false],
  ['NVIDIA GeForce RTX 4050 Laptop GPU', false],
  ['AMD Radeon RX 7600', false],
  ['Apple M2', false],
  ['Adreno (TM) 740', false],
])('knows whether %s sits inside the processor', (card, inside) => {
  expect(isIntegrated(card)).toBe(inside);
});
