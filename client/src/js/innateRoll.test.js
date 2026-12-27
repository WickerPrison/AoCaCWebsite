import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import getInnateRoll from './innateRoll.js';

const character = {willpower: 3, skills: [{name: "Innate", ranks: 1}, {name: "Stealth", ranks: 4}]};

describe('getInnateRoll', () => {
    test("has the character's Innate dice and the spell's Difficulty dice", () => {
        const {name, proficiency, ability, difficulty, challenge} = getInnateRoll("Fear Aura", "2", character);
        assert.deepEqual({name, proficiency, ability, difficulty, challenge}, {name: "Fear Aura (Willpower)", proficiency: 1, ability: 2, difficulty: 2, challenge: 0});
    });

    test('has no Difficulty dice when the difficulty is 0', () => {
        assert.equal(getInnateRoll("Claws", "0", character).difficulty, 0);
    });

    test('is null when the difficulty is blank', () => {
        assert.equal(getInnateRoll("Elemental Touch", "", character), null);
    });

    test('only has Willpower dice without ranks in Innate', () => {
        const {proficiency, ability} = getInnateRoll("Blur", "1", {willpower: 2, skills: []});
        assert.deepEqual([proficiency, ability], [0, 2]);
    });
});
