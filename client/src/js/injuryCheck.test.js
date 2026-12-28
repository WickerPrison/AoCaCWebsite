import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import getInjuryCheck from './injuryCheck.js';

// The name and the dice of the roll, for a character with 3 Brawn
function getDice(severity, skills){
    const {name, proficiency, ability, challenge, difficulty} = getInjuryCheck(severity, {brawn: 3, skills});
    return {name, proficiency, ability, challenge, difficulty};
}

describe('getInjuryCheck', () => {
    test('rolls Resilience with as many Difficulty dice as the severity', () => {
        assert.deepEqual(getDice("4", [{name: "Stealth", ranks: 3}, {name: "Resilience", ranks: 1}]), {name: "Resilience (Brawn)", proficiency: 1, ability: 2, challenge: 0, difficulty: 4});
    });

    test('rolls only Brawn without ranks in Resilience', () => {
        assert.deepEqual(getDice("3", []), {name: "Resilience (Brawn)", proficiency: 0, ability: 3, challenge: 0, difficulty: 3});
    });
});
