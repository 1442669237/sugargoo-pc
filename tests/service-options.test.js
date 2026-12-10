import test from 'node:test'
import assert from 'node:assert/strict'
import { serviceCost } from '../src/views/cart/service-options.js'

test('photo quantity applies only to photography when combining services', () => {
  assert.equal(serviceCost({ keys: ['photo', 'fragile', 'inspect'], quantity: 3 }), 1600)
  assert.equal(serviceCost({ keys: ['inspect'], quantity: 3 }), 0)
  assert.equal(serviceCost(), 0)
})
