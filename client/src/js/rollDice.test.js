import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import {RollData, rollDice} from './rollDice.js';

// Without dice, only the automatic results count
function getAdvantage(changes){
    const {advantage, autoAdvantage} = rollDice({...new RollData(), ...changes});
    return [advantage, autoAdvantage];
}

describe("rollDice", () => {
    test("adds advOnSuccess only when the roll succeeds", () => {
        assert.deepEqual(getAdvantage({autoSuccess: 1, advOnSuccess: 2}), [2, 2]);
        assert.deepEqual(getAdvantage({autoSuccess: 0, advOnSuccess: 2}), [0, 0]);
        assert.deepEqual(getAdvantage({autoSuccess: -1, advOnSuccess: 2}), [0, 0]);
    });

    test("adds it to the automatic advantage that every roll gets", () => {
        assert.deepEqual(getAdvantage({autoSuccess: 1, autoAdvantage: 1, advOnSuccess: 1}), [2, 2]);
        assert.deepEqual(getAdvantage({autoSuccess: 1}), [0, 0]);
    });
});
