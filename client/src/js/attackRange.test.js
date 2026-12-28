import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {addAttackRange, changeEncumbrance, changeRange, getRangeOptions, startAttackRoll} from './attackRange.js';

const ranges = ["Engaged", "Extended", "Short", "Medium", "Long", "Extreme"];
const noDice = {difficulty: 0, challenge: 0};

// The Difficulty and Challenge dice after moving a roll to each range
function getDice(roll){
    return ranges.map(range => {
        const {difficulty, challenge} = changeRange(roll, range);
        return [difficulty, challenge];
    });
}

describe('addAttackRange', () => {
    test('starts at Engaged with one die upgraded', () => {
        assert.deepEqual(addAttackRange(noDice, "Light Weapons"), {skill: "Light Weapons", range: "Engaged", encumbrance: undefined, difficulty: 1, challenge: 1});
    });

    test('is harder at Engaged with the Ranged skill', () => {
        assert.deepEqual(addAttackRange(noDice, "Ranged"), {skill: "Ranged", range: "Engaged", encumbrance: undefined, difficulty: 2, challenge: 1});
    });

    test('can start at another range', () => {
        assert.deepEqual(addAttackRange(noDice, "Ranged", "Extreme"), {skill: "Ranged", range: "Extreme", encumbrance: undefined, difficulty: 3, challenge: 1});
    });
});

describe('changeRange', () => {
    test('has the difficulty of the new range, with one die upgraded', () => {
        assert.deepEqual(getDice(addAttackRange(noDice, "Light Weapons")), [[1, 1], [1, 1], [0, 1], [1, 1], [2, 1], [3, 1]]);
        assert.deepEqual(getDice(addAttackRange(noDice, "Ranged")), [[2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [3, 1]]);
    });

    test('gives the same dice after going through Short', () => {
        const roll = changeRange(addAttackRange(noDice, "Ranged"), "Short");
        assert.deepEqual(getDice(roll), [[2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [3, 1]]);
    });

    test('keeps dice that the player added', () => {
        const roll = {...addAttackRange(noDice, "Ranged", "Medium"), difficulty: 2, boost: 2};
        const {range, difficulty, challenge, boost} = changeRange(roll, "Long");
        assert.deepEqual({range, difficulty, challenge, boost}, {range: "Long", difficulty: 3, challenge: 1, boost: 2});
    });

    test('works with a number that the player typed in, which is text', () => {
        const {difficulty, challenge} = changeRange({...addAttackRange(noDice, "Brawl"), difficulty: "2", challenge: "1"}, "Long");
        assert.deepEqual([difficulty, challenge], [3, 1]);
    });

    test('takes dice from Challenge when all the Difficulty dice were upgraded', () => {
        const {difficulty, challenge} = changeRange({...addAttackRange(noDice, "Ranged", "Medium"), difficulty: 0, challenge: 2}, "Short");
        assert.deepEqual([difficulty, challenge], [0, 1]);
    });
});

describe('startAttackRoll', () => {
    test('Accurate adds Boost dice and Inaccurate adds Penalty dice', () => {
        const {boost, penalty} = startAttackRoll(noDice, {skill: "Ranged", accurate: 1, inaccurate: 2});
        assert.deepEqual([boost, penalty], [1, 2]);
    });

    test('adds neither when they were never filled in', () => {
        const {boost, penalty} = startAttackRoll(noDice, {skill: "Ranged", accurate: null});
        assert.deepEqual([boost, penalty], [0, 0]);
    });

    test('Accurate from mods adds more Boost dice', () => {
        assert.equal(startAttackRoll(noDice, {skill: "Ranged", accurate: 1, modAccurate: 2}).boost, 3);
        assert.equal(startAttackRoll(noDice, {skill: "Ranged", modAccurate: 2}).boost, 2);
    });

    test('keeps the Stamina cost of the attack', () => {
        assert.equal(startAttackRoll(noDice, {skill: "Innate", stamina: 2}).staminaCost, 2);
        assert.equal(startAttackRoll(noDice, {skill: "Innate"}).staminaCost, 0);
    });

    test('Unwieldy upgrades the difficulty once more for each Encumbrance', () => {
        const roll = startAttackRoll(noDice, {skill: "Brawl", unwieldy: true});
        assert.deepEqual([roll.encumbrance, roll.difficulty, roll.challenge], [1, 0, 2]);
        const heavier = [2, "3"].map(encumbrance => changeEncumbrance(roll, encumbrance));
        assert.deepEqual(heavier.map(({difficulty, challenge}) => [difficulty, challenge]), [[1, 2], [0, 3]]);
    });

    test('an Unwieldy attack gets the same dice whichever is changed first', () => {
        const roll = startAttackRoll(noDice, {skill: "Ranged", unwieldy: true});
        const rangeFirst = changeEncumbrance(changeRange(roll, "Short"), 3);
        const rangeLast = changeRange(changeEncumbrance(roll, 3), "Short");
        assert.deepEqual(rangeFirst, rangeLast);
        assert.deepEqual([rangeLast.difficulty, rangeLast.challenge], [1, 2]);
    });
});

describe('getRangeOptions', () => {
    test('shows the distance and difficulty', () => {
        assert.deepEqual(getRangeOptions("Ranged")[0], ["Engaged", "Engaged (5 cm): Difficulty 3"]);
        assert.deepEqual(getRangeOptions("Brawl")[2], ["Short", "Short (15 cm): Difficulty 1"]);
    });
});
