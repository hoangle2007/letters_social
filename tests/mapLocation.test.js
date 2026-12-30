import test from 'node:test';
import assert from 'node:assert/strict';
import { formatLocation, hasMapboxToken, normalizeLocation } from '../src/services/mapLocation.js';

test('normalizeLocation accepts Mapbox center coordinates', () => {
  assert.deepEqual(normalizeLocation([106.7009, 10.7769]), { lng: 106.7009, lat: 10.7769 });
});

test('normalizeLocation rejects invalid centers', () => {
  assert.equal(normalizeLocation(null), null);
  assert.equal(normalizeLocation([106.7]), null);
});

test('formatLocation renders five decimal places', () => {
  assert.equal(formatLocation({ lng: 106.7009, lat: 10.7769 }), '106.70090, 10.77690');
  assert.equal(formatLocation(null), 'Chưa chọn vị trí');
});

test('hasMapboxToken only accepts non-empty public tokens', () => {
  assert.equal(hasMapboxToken('pk.example'), true);
  assert.equal(hasMapboxToken(''), false);
  assert.equal(hasMapboxToken(undefined), false);
});
