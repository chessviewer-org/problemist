import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { physicalSize, readImageDimensions } from '../../src/image/dimensions.ts';

const SOI = [0xff, 0xd8];
const frame = (marker: number) => [0xff, marker, 0x00, 0x0b, 0x08, 0x01, 0x2c, 0x02, 0x58, 0x01, 0x01, 0x11, 0x00];
const APP0 = [0xff, 0xe0, 0x00, 0x06, 0xff, 0xc0, 0x00, 0x01];
const SIZE = { width: 600, height: 300 };
const read = (...bytes: number[]) => readImageDimensions(new Uint8Array(bytes));

describe('JPEG size', () => {
  test('is read from every kind of frame', () => {
    for (const marker of [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf])
      assert.deepEqual(read(...SOI, ...frame(marker)), SIZE, marker.toString(16));
  });

  test('is not read from tables that share the marker range', () => {
    for (const marker of [0xc4, 0xc8, 0xcc]) assert.equal(read(...SOI, ...frame(marker)), null, marker.toString(16));
  });

  test('skips segments, markers without a length and fill bytes', () => {
    assert.deepEqual(read(...SOI, ...APP0, ...frame(0xc0)), SIZE);
    assert.deepEqual(read(...SOI, 0xff, 0xd0, 0xff, 0xd7, ...frame(0xc0)), SIZE);
    assert.deepEqual(read(...SOI, 0x00, 0x12, ...frame(0xc0)), SIZE);
    assert.deepEqual(read(...SOI, ...APP0, 0xff, 0xff, ...frame(0xc2)), SIZE);
  });

  test('is unknown for a cut or broken file', () => {
    assert.equal(read(...SOI), null);
    assert.equal(read(...SOI, ...frame(0xc0).slice(0, 8)), null);
    assert.deepEqual(read(...SOI, ...frame(0xc0).slice(0, 9)), SIZE);
    assert.equal(read(...SOI, 0xff, 0xe0, 0x00, 0x01, ...frame(0xc0)), null);
    assert.equal(read(0xff, 0xd9, ...frame(0xc0)), null);
  });

  test('is read from a buffer and from a view with an offset', () => {
    const bytes = new Uint8Array([9, 9, 9, ...SOI, ...frame(0xc0)]);
    assert.deepEqual(readImageDimensions(bytes.subarray(3)), SIZE);
    assert.deepEqual(readImageDimensions(bytes.slice(3).buffer), SIZE);
  });
});

test('a PNG needs its whole signature and header', () => {
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  png[19] = 2;
  png[23] = 1;
  assert.deepEqual(readImageDimensions(png), { width: 2, height: 1 });
  assert.equal(readImageDimensions(png.subarray(0, 23)), null);
  png[7] = 0;
  assert.equal(readImageDimensions(png), null);
});

test('physicalSize needs a positive resolution', () => {
  assert.deepEqual(physicalSize(300, 100), { inches: 3, mm: 3 * 25.4 });
  assert.deepEqual(physicalSize(300, -1), { inches: 0, mm: 0 });
});
