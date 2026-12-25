import assert from 'node:assert/strict';
import { readReturnPath } from '../utils/returnPath.js';

const from = (value) => readReturnPath(`?from=${encodeURIComponent(value)}`);

assert.equal(from('/accept-invite?token=abc_-1'), '/accept-invite?token=abc_-1');
assert.equal(from('https://evil.example'), null);
assert.equal(from('//evil.example'), null);
assert.equal(from('/\\evil.example'), null);
assert.equal(readReturnPath(''), null);

console.log('Return path checks passed.');
