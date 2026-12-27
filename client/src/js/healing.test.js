import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {heal} from './healing.js';

const character = {hp: 5, maxHp: 17, healingResistance: 2};

describe('heal', () => {
    test('takes Healing Resistance off the healing, then raises it by 1', () => {
        const result = heal(8, character);
        assert.equal(result.healing, 6);
        assert.equal(result.hpAfter, 11);
        assert.equal(result.resistanceAfter, 3);
    });

    test('can ignore Healing Resistance and still raise it', () => {
        const result = heal(8, character, {ignoreResistance: true});
        assert.equal(result.hpAfter, 13);
        assert.equal(result.resistanceAfter, 3);
    });

    test('can leave Healing Resistance as it is', () => {
        const result = heal(8, character, {increaseResistance: false});
        assert.equal(result.hpAfter, 11);
        assert.equal(result.resistanceAfter, 2);
    });

    test('stops at the maximum', () => {
        assert.equal(heal(99, character).hpAfter, 17);
    });

    test('never lowers HP', () => {
        assert.equal(heal(1, character).hpAfter, 5);
        assert.equal(heal(8, {...character, hp: 20}).hpAfter, 20);
    });

    test('reads a typed number, and a blank as 0', () => {
        assert.equal(heal("8", character).hpAfter, 11);
        assert.equal(heal("", character).hpAfter, 5);
    });
});
