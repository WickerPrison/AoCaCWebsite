import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import addSpellAttacks from './spellAttacks.js';

const dagger = {_id: "1", name: "Dagger"};
const touch = {_id: "2", name: "Elemental Touch"};
const strike = {_id: "3", name: "Elemental Strike"};
const temperature = {_id: "4", name: "Temperature Manipulation (Negative)"};
const spellAttacks = [touch, strike, temperature];

function getCharacter(changes){
    return {knownInnateSpells: [], magicksNatural: "", magicksDeveloped: "", attacks: [dagger], ...changes};
}

describe('addSpellAttacks', () => {
    test('adds the attack of a chosen spell', () => {
        const changes = {knownInnateSpells: ["Elemental Touch"]};
        assert.deepEqual(addSpellAttacks(changes, getCharacter(), spellAttacks), {...changes, attacks: [dagger, touch]});
    });

    test("finds a Fundamentalist spell's attack", () => {
        const {attacks} = addSpellAttacks({knownInnateSpells: ["Temperature Manipulation"]}, getCharacter(), spellAttacks);
        assert.deepEqual(attacks, [dagger, temperature]);
    });

    test('leaves the attacks out for a spell without one', () => {
        const changes = {knownInnateSpells: ["Elemental Touch", "Blur"]};
        const character = getCharacter({knownInnateSpells: ["Elemental Touch"]});
        assert.deepEqual(addSpellAttacks(changes, character, spellAttacks), changes);
    });

    test('removes the attack when the spell is no longer chosen', () => {
        const character = getCharacter({knownInnateSpells: ["Elemental Touch"], attacks: [touch, dagger]});
        assert.deepEqual(addSpellAttacks({knownInnateSpells: []}, character, spellAttacks).attacks, [dagger]);
    });

    test("doesn't add an attack twice", () => {
        const character = getCharacter({attacks: [touch, dagger]});
        assert.deepEqual(addSpellAttacks({knownInnateSpells: ["Elemental Touch"]}, character, spellAttacks).attacks, [dagger, touch]);
    });

    test('swaps the attack when One With the Magicks changes', () => {
        const character = getCharacter({magicksDeveloped: "Elemental Strike", attacks: [dagger, strike]});
        assert.deepEqual(addSpellAttacks({magicksDeveloped: "Enrage"}, character, spellAttacks).attacks, [dagger]);
        assert.deepEqual(addSpellAttacks({magicksNatural: "Elemental Touch"}, character, spellAttacks).attacks, [dagger, strike, touch]);
    });

    test('keeps the attack while the spell is still chosen in the other place', () => {
        const character = getCharacter({knownInnateSpells: ["Elemental Strike"], magicksDeveloped: "Elemental Strike", attacks: [strike]});
        const changes = {magicksDeveloped: ""};
        assert.deepEqual(addSpellAttacks(changes, character, spellAttacks), changes);
    });
});
