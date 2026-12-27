import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {getCrit, getCritRange, rollD100} from './critRoll.js';
import {criticalInjuries} from '../data/criticalInjuries.js';

describe('getCrit', () => {
    test('finds each injury from its lowest to its highest number', () => {
        // The first injury has no lowest number and the last one has no highest
        for(const {d100min, d100max, Name} of criticalInjuries){
            if(d100min !== "-1") assert.equal(getCrit(Number(d100min)).Name, Name);
            if(d100max !== "-1") assert.equal(getCrit(Number(d100max)).Name, Name);
        }
    });

    test('goes to the first injury below 1 and to the last one above the table', () => {
        assert.equal(getCrit(-30).Name, "Minor Nick");
        assert.equal(getCrit(0).Name, "Minor Nick");
        assert.equal(getCrit(500).Name, "Death");
    });
});

describe('getCritRange', () => {
    test('writes the numbers like the table on the Critical Injuries page', () => {
        assert.equal(getCritRange(getCrit(1)), "1-5");
        assert.equal(getCritRange(getCrit(128)), "126-130");
        assert.equal(getCritRange(getCrit(500)), "151+");
    });
});

describe('rollD100', () => {
    test('goes from 1 to 100', t => {
        const random = t.mock.method(Math, 'random', () => 0);
        assert.equal(rollD100(), 1);
        random.mock.mockImplementation(() => 0.9999);
        assert.equal(rollD100(), 100);
    });
});
