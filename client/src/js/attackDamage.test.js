import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import getAttackDamage from './attackDamage.js';

const character = {agility: 3, brawn: 2, cunning: 4, intellect: 2, presence: 0, willpower: 2};

function getDamage(changes, attacker = character){
    return getAttackDamage({damage: 1, skill: "Brawl", attribute: "None", specialAttribute: "None", finesse: false, ...changes}, attacker);
}

describe('getAttackDamage', () => {
    test('adds the damage attribute', () => {
        assert.deepEqual(getDamage({attribute: "Brawn"}), {total: 3, parts: "1 + Brawn"});
    });

    test('says None when no attribute adds to it', () => {
        assert.deepEqual(getDamage({damage: 6}), {total: 6, parts: "6 + None"});
    });

    test('Underpowered and Unwieldy add half of the attribute, rounded up', () => {
        const strong = {...character, brawn: 3};
        assert.deepEqual(getDamage({underpowered: true}, strong), {total: 3, parts: "1 + Brawn/2"});
        assert.deepEqual(getDamage({unwieldy: true}, strong), {total: 3, parts: "1 + Brawn/2"});
        assert.deepEqual(getDamage({underpowered: true, unwieldy: true}, strong), {total: 3, parts: "1 + Brawn/2"});
    });

    test('the half is of the attribute that the attack is rolled with', () => {
        assert.equal(getDamage({underpowered: true, skill: "Ranged"}).parts, "1 + Agility/2");
        assert.equal(getDamage({underpowered: true, skill: "Innate"}).parts, "1 + Willpower/2");
        assert.equal(getDamage({underpowered: true, specialAttribute: "Cunning"}).parts, "1 + Cunning/2");
    });

    test('adds numbers that are saved as text', () => {
        const monster = {...character, agility: "10", brawn: "9"};
        assert.deepEqual(getDamage({damage: "2", attribute: "Brawn", finesse: true}, monster), {total: 12, parts: "2 + Agility"});
    });

    test('Finesse adds Agility only when it is higher', () => {
        assert.deepEqual(getDamage({attribute: "Brawn", finesse: true}), {total: 4, parts: "1 + Agility"});
        assert.deepEqual(getDamage({underpowered: true, finesse: true}), {total: 3, parts: "1 + Agility/2"});
        assert.deepEqual(getDamage({attribute: "Brawn", finesse: true}, {...character, brawn: 5}), {total: 6, parts: "1 + Brawn"});
    });
});
