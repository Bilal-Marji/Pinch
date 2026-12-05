import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateTilt, flattenedSize } from '../salt.ts';

// Corners of the 55.8 by 35.5 cm sheet as a pinhole camera sees it from five angles, long side
// leaning away from the camera. Order: top left, top right, bottom right, bottom left.
const VIEWS = {
  0: [[265, 238], [1235, 238], [1235, 1762], [265, 1762]],
  15: [[335, 369], [1165, 369], [1286, 1814], [214, 1814]],
  30: [[406, 532], [1094, 532], [1288, 1733], [212, 1733]],
  45: [[477, 696], [1023, 696], [1209, 1511], [291, 1511]],
  55: [[526, 798], [974, 798], [1115, 1329], [385, 1329]],
};
const LONG_OVER_SHORT = 0.558 / 0.355;
const quad = (pts) => pts.map(([x, y]) => ({ x, y }));
// The same view with the phone turned on its side: x and y swap, corner order kept clockwise from top left.
const sideways = (pts) => quad([pts[3], pts[0], pts[1], pts[2]].map(([x, y]) => [y, x]));

test('the camera angle is worked out from the corners to within 4 degrees', () => {
  for (const [angle, pts] of Object.entries(VIEWS)) {
    const tilt = estimateTilt(quad(pts), LONG_OVER_SHORT);
    assert.ok(Math.abs(tilt.degrees - Number(angle)) <= 4, `${angle} degrees read as ${tilt.degrees}`);
    assert.equal(tilt.longSideVertical, true, `${angle} degrees: the long side runs up the photo`);
  }
});

test('it also works with the phone turned sideways', () => {
  for (const angle of [0, 30, 45]) {
    const tilt = estimateTilt(sideways(VIEWS[angle]), LONG_OVER_SHORT);
    assert.ok(Math.abs(tilt.degrees - angle) <= 4, `${angle} degrees read as ${tilt.degrees}`);
    assert.equal(tilt.longSideVertical, false);
  }
});

test('a steep photo keeps the sheet the right way round when flattened', () => {
  // At 55 degrees the sheet looks wider than it is tall, but its long side still runs up the photo.
  const q = quad(VIEWS[55]);
  const tilt = estimateTilt(q, LONG_OVER_SHORT);
  const size = flattenedSize(q, 1 / LONG_OVER_SHORT, 1400, tilt.longSideVertical);
  assert.ok(size.height > size.width, JSON.stringify(size));
  assert.ok(Math.abs(size.width / size.height - 0.355 / 0.558) < 0.01);
  // The side facing the camera keeps its full detail: about 589 px across in the photo.
  assert.ok(size.width >= 560 && size.width <= 600, JSON.stringify(size));
});

test('corners that no camera angle explains read as zero, not as a wild angle', () => {
  const tilt = estimateTilt(quad([[0, 0], [1000, 0], [1000, 100], [0, 100]]), LONG_OVER_SHORT);
  assert.ok(tilt.degrees >= 0 && tilt.degrees <= 90);
  assert.equal(estimateTilt(quad([[0, 0], [0, 0], [0, 0], [0, 0]]), LONG_OVER_SHORT).degrees, 0);
});

test('without a direction given, the view is sized from the side that looks longer', () => {
  const size = flattenedSize(quad(VIEWS[0]), 1 / LONG_OVER_SHORT, 1400);
  assert.deepEqual({ w: size.width, h: size.height }, { w: 891, h: 1400 });
});
