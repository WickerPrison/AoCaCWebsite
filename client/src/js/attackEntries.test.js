import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import {addEntries, getSavedEntries} from './attackEntries.js';

const longsword = {_id: "1", name: "Longsword"};
const dagger = {_id: "2", name: "Dagger"};
const vicious = {attack: longsword, mods: [{slot: "Blade", mod: "Vicious +1"}]};

describe("addEntries", () => {
    test("adds a second one without mods when the character already has that attack", () => {
        assert.deepEqual(addEntries([vicious], [longsword, dagger]), [
            vicious,
            {attack: longsword, mods: []},
            {attack: dagger, mods: []}
        ]);
    });
});

describe("getSavedEntries", () => {
    test("keeps the mods and only the id of the attack", () => {
        assert.deepEqual(getSavedEntries([vicious]), [{attack: "1", mods: [{slot: "Blade", mod: "Vicious +1"}]}]);
    });
});
