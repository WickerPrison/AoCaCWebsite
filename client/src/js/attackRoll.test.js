import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import getAttackRoll from './attackRoll.js';

const character = {
    agility: 3, brawn: 2, cunning: 4, intellect: 2, presence: 0, willpower: 2,
    skills: [{name: "Light Weapons", ranks: 1}, {name: "Ranged", ranks: 2}]
};

function getRoll(changes, attacker = character){
    return getAttackRoll({name: "Test", skill: "Light Weapons", attribute: "Brawn", specialAttribute: "None", finesse: false, accurate: null, ...changes}, attacker);
}

describe('getAttackRoll', () => {
    test("uses the damage attribute and the ranks in the weapon's skill", () => {
        const {name, proficiency, ability} = getRoll({name: "Club"});
        assert.deepEqual({name, proficiency, ability}, {name: "Club (Brawn)", proficiency: 1, ability: 1});
    });

    test("uses the skill's attribute when no attribute adds to the damage", () => {
        const {name, proficiency, ability} = getRoll({name: "Longbow", skill: "Ranged", attribute: "None"});
        assert.deepEqual({name, proficiency, ability}, {name: "Longbow (Agility)", proficiency: 2, ability: 1});
    });

    test('has no ranks in a skill that the character has not filled in', () => {
        const {proficiency, ability} = getRoll({skill: "Brawl"});
        assert.deepEqual({proficiency, ability}, {proficiency: 0, ability: 2});
    });

    test('Finesse uses Agility only when it is higher', () => {
        assert.equal(getRoll({finesse: true}).name, "Test (Agility)");
        assert.equal(getRoll({finesse: true}, {...character, brawn: 4}).name, "Test (Brawn)");
        assert.equal(getRoll({finesse: false}).name, "Test (Brawn)");
    });

    test('a special attribute is used only when it is higher', () => {
        assert.equal(getRoll({specialAttribute: "Cunning"}).name, "Test (Cunning)");
        assert.equal(getRoll({specialAttribute: "Presence"}).name, "Test (Brawn)");
    });

    test('Accurate adds Boost dice', () => {
        assert.equal(getRoll({accurate: 2}).boost, 2);
        assert.equal(getRoll({accurate: null}).boost, 0);
    });

    test("starts at Engaged, whatever the weapon's range is", () => {
        const {range, challenge, difficulty} = getRoll({skill: "Ranged", range: "Long"});
        assert.deepEqual({range, challenge, difficulty}, {range: "Engaged", challenge: 1, difficulty: 2});
    });
});
