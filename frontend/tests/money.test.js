import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    isMoneyInput,
    normaliseMoney
} from '../src/utils/money.js';

// Accept valid monetary input
test('accept valid monetary input', () => {
    assert.equal(isMoneyInput('3000'), true);
    assert.equal(isMoneyInput('3,000.50'), true);
});

// Reject excessive decimal places
test('reject more than two decimal places', () => {
    assert.equal(isMoneyInput('3000.001'), false);
});

// Reject invalid characters
test('reject invalid characters', () => {
    assert.equal(isMoneyInput('abc'), false);
    assert.equal(isMoneyInput('-100'), false);
});

// Remove thousands separators
test('normalise monetary input', () => {
    assert.equal(normaliseMoney('3,000.50'), '3000.50');
});

// Reject incorrect comma placement
test('reject invalid comma placement', () => {
    assert.equal(normaliseMoney('3,00'), null);
});

// Require a positive trip budget
test('reject zero trip budget', () => {
    assert.equal(normaliseMoney('0.00'), null);
});

// Allow zero-cost expenses
test('accept zero-cost expenses', () => {
    assert.equal(normaliseMoney('0.00', true), '0.00');
});

// Reject amounts exceeding the backend limit
test('reject excessive monetary amounts', () => {
    assert.equal(normaliseMoney('10000000000'), null);
});
