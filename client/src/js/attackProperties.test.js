import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import getAttackProperties from './attackProperties.js';

describe('getAttackProperties', () => {
    test('puts the properties that the site applies in front of the text', () => {
        const attack = {accurate: 2, inaccurate: 1, finesse: true, underpowered: true, unwieldy: true, properties: "Pierce 1"};
        assert.equal(getAttackProperties(attack), "Accurate 2, Inaccurate 1, Finesse, Underpowered, Unwieldy, Pierce 1");
    });

    test("doesn't repeat a property that the text already has", () => {
        const attack = {accurate: 2, finesse: true, properties: "Finesse, Accurate 2 if used in two hands"};
        assert.equal(getAttackProperties(attack), "Finesse, Accurate 2 if used in two hands");
    });

    test("doesn't mistake Inaccurate for Accurate", () => {
        assert.equal(getAttackProperties({accurate: 1, inaccurate: 2, properties: "Inaccurate 2"}), "Accurate 1, Inaccurate 2");
    });

    test('is blank for an attack without properties', () => {
        assert.equal(getAttackProperties({accurate: null, finesse: false}), "");
    });

    test('puts the Stamina cost before everything else', () => {
        assert.equal(getAttackProperties({stamina: 2, accurate: 1, properties: "Pierce 1"}), "Costs 2 Stamina. Accurate 1, Pierce 1");
        assert.equal(getAttackProperties({stamina: 1, properties: ""}), "Costs 1 Stamina");
    });

    test("doesn't repeat a cost that the text starts with", () => {
        assert.equal(getAttackProperties({stamina: 2, finesse: true, properties: "Costs 2 Stamina. Burn 1"}), "Costs 2 Stamina. Finesse, Burn 1");
        assert.equal(getAttackProperties({stamina: 2, properties: "Costs 2 Stamina"}), "Costs 2 Stamina");
    });

    test('leaves the cost out of a free attack', () => {
        assert.equal(getAttackProperties({stamina: 0, properties: "Pierce 1"}), "Pierce 1");
        assert.equal(getAttackProperties({properties: "Pierce 1"}), "Pierce 1");
    });
});
