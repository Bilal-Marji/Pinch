import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeForecast } from '../weather-summary.ts';

// 12 hours of forecast with every value the same unless overridden.
function hours({ temp = 2, rain = 0, showers = 0, snow = 0, code = 3 } = {}, overrides = {}) {
  const fill = (v) => Array.from({ length: 12 }, () => v);
  return {
    temperature_2m: overrides.temperature_2m ?? fill(temp),
    rain: overrides.rain ?? fill(rain),
    showers: overrides.showers ?? fill(showers),
    snowfall: overrides.snowfall ?? fill(snow),
    weather_code: overrides.weather_code ?? fill(code),
  };
}

test('freezing rain wins over everything else', () => {
  const w = summarizeForecast(hours({ temp: -1, snow: 0.5 }, { weather_code: [3, 3, 66, 3, 3, 3, 3, 3, 3, 3, 3, 3] }));
  assert.equal(w.freezingRain, true);
  assert.match(w.summary, /^Freezing rain is forecast, so ice is likely/);
});

test('snow totals across the hours', () => {
  const w = summarizeForecast(hours({ temp: -2, snow: 0.25, code: 71 }));
  assert.equal(w.snowCm, 3);
  assert.match(w.summary, /About 3 cm of snow/);
});

test('rain then freezing warns about ice', () => {
  const w = summarizeForecast(hours({}, { temperature_2m: [4, 3, 2, 1, 0, -1, -2, -2, -3, -3, -3, -2], rain: [0.5, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }));
  assert.match(w.summary, /drops to -3°C, so ice may form/);
});

test('rain above freezing says salt may wash away', () => {
  const w = summarizeForecast(hours({ temp: 5, rain: 0.3 }));
  assert.match(w.summary, /may wash away/);
});

test('dry and above freezing says salt may not be needed', () => {
  const w = summarizeForecast(hours({ temp: 6 }));
  assert.match(w.summary, /may not be needed yet/);
  assert.equal(w.coldNote, null);
});

test('below -10°C adds the Town of Oakville note', () => {
  const w = summarizeForecast(hours({ temp: -12 }));
  assert.match(w.summary, /low of -12°C/);
  assert.match(w.coldNote, /less effective below -10°C/);
});

test('no summary ever contains a salt amount', () => {
  for (const w of [hours({ temp: -12 }), hours({ temp: 5, rain: 1 }), hours({ temp: -2, snow: 0.4 })].map(summarizeForecast)) {
    assert.doesNotMatch(w.summary, /g\/m|g per|grams/);
  }
});
