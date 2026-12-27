import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import getSkillRoll from './skillRoll.js';

const character = {agility: 3, brawn: 2, cunning: 4, intellect: 2, presence: 0, willpower: 2};

// The name and the two kinds of dice that a skill can give
function getDice(...skill){
    const {name, proficiency, ability} = getSkillRoll(...skill, character);
    return {name, proficiency, ability};
}

describe('getSkillRoll', () => {
    test('upgrades one die for each rank', () => {
        assert.deepEqual(getDice("Stealth", "Ag", 1), {name: "Stealth (Agility)", proficiency: 1, ability: 2});
    });

    test('has as many dice as ranks when there are more ranks than the attribute', () => {
        assert.deepEqual(getDice("Athletics", "Br", 5), {name: "Athletics (Brawn)", proficiency: 2, ability: 3});
    });

    test('only has proficiency dice when both are the same', () => {
        assert.deepEqual(getDice("Stealth", "Ag", 3), {name: "Stealth (Agility)", proficiency: 3, ability: 0});
    });

    test('only has ability dice without ranks', () => {
        assert.deepEqual(getDice("Arcana", "In", 0), {name: "Arcana (Intellect)", proficiency: 0, ability: 2});
    });

    test('has no dice when both are 0', () => {
        assert.deepEqual(getDice("Charm", "Pr", 0), {name: "Charm (Presence)", proficiency: 0, ability: 0});
    });

    test('uses the highest attribute when the skill has a choice, or the first one when they are the same', () => {
        assert.deepEqual(getDice("Medicine", "Cu/In", 1), {name: "Medicine (Cunning)", proficiency: 1, ability: 3});
        assert.equal(getDice("Coercion", "Br/Wi", 1).name, "Coercion (Brawn)");
    });

    test('leaves no upgrades to apply, and no dice against the player', () => {
        const {upgradeAbility, upgradeDifficulty, difficulty, challenge, penalty} = getSkillRoll("Stealth", "Ag", 2, character);
        assert.deepEqual([upgradeAbility, upgradeDifficulty, difficulty, challenge, penalty], [0, 0, 0, 0, 0]);
    });
});
