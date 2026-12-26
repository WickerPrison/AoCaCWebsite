import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {dealDamage, loseHp} from './damage.js';

const target = {
    damageReduction: 2,
    damageImmunities: ["Poison"],
    // The monster builder can save numbers as text
    resistWeakArray: [{name: "Fire", value: "3"}, {name: "Cold", value: -4}]
};

function hit(damages, options = {}){
    return {damages: Object.entries(damages).map(([type, amount]) => ({type, amount})), ...options};
}

describe('loseHp', () => {
    test('takes off the damage and stops at 0', () => {
        assert.equal(loseHp("20", 8), 12);
        assert.equal(loseHp(5, 8), 0);
        assert.equal(loseHp("", 8), 0);
    });

    test('a swarm loses one member, or all of them', () => {
        assert.equal(loseHp(5, 8, {isSwarm: true}), 4);
        assert.equal(loseHp(5, 8, {isSwarm: true, wholeSwarm: true}), 0);
        assert.equal(loseHp(5, 0, {isSwarm: true, wholeSwarm: true}), 5);
    });
});

describe('dealDamage', () => {
    test('takes Damage Reduction off the damage', () => {
        const result = dealDamage(hit({Physical: 10}), target, 20);
        assert.equal(result.damage, 8);
        assert.equal(result.hpAfter, 12);
    });

    test('takes off a resistance and adds a weakness', () => {
        assert.equal(dealDamage(hit({Fire: 12}), target, 20).hpAfter, 13);
        assert.equal(dealDamage(hit({Cold: 5}), target, 20).hpAfter, 13);
    });

    test('an immunity stops all damage of its type', () => {
        assert.equal(dealDamage(hit({Poison: 50}), target, 20).hpAfter, 20);
    });

    test('checks each type on its own, then takes Damage Reduction off once', () => {
        // Fire can't go below 0, so its spare resistance doesn't protect against the Physical damage
        const result = dealDamage(hit({Physical: 6, Fire: 1, Poison: 9}), target, 20);
        assert.deepEqual(result.types.map(type => type.total), [6, 0, 0]);
        assert.equal(result.damage, 4);
    });

    test('a weakness adds nothing when no damage of that type was dealt', () => {
        assert.equal(dealDamage(hit({Physical: 5, Cold: 0}), target, 20).damage, 3);
    });

    test('Pierce ignores Damage Reduction but never adds damage', () => {
        assert.equal(dealDamage(hit({Physical: 5}, {pierce: 1}), target, 20).damage, 4);
        assert.equal(dealDamage(hit({Physical: 5}, {pierce: 9}), target, 20).damage, 5);
    });

    test('ignoring Damage Reduction still counts resistances', () => {
        assert.equal(dealDamage(hit({Fire: 5}, {ignoreReduction: true}), target, 20).damage, 2);
    });

    test('never heals, and HP stops at 0', () => {
        assert.equal(dealDamage(hit({Physical: 1}), target, 20).hpAfter, 20);
        assert.equal(dealDamage(hit({Physical: 99}), target, 20).hpAfter, 0);
    });

    test('reads numbers that were typed in, and blanks as 0', () => {
        assert.equal(dealDamage(hit({Physical: "10"}, {pierce: ""}), target, "20").hpAfter, 12);
        assert.equal(dealDamage(hit({Physical: ""}), target, "").hpAfter, 0);
    });

    test('works for a monster with no defenses saved', () => {
        assert.equal(dealDamage(hit({Fire: 5}), {}, 20).hpAfter, 15);
    });

    test('a hit that gets past Damage Reduction kills one member of a swarm', () => {
        assert.equal(dealDamage(hit({Physical: 30}), target, 5, true).hpAfter, 4);
        assert.equal(dealDamage(hit({Physical: 2}), target, 5, true).hpAfter, 5);
    });

    test('a hit on the whole swarm kills every member if it gets past Damage Reduction', () => {
        assert.equal(dealDamage(hit({Physical: 3}, {wholeSwarm: true}), target, 5, true).hpAfter, 0);
        assert.equal(dealDamage(hit({Physical: 2}, {wholeSwarm: true}), target, 5, true).hpAfter, 5);
    });
});
