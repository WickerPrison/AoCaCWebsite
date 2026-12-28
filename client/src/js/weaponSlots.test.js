import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import {MASTERWORK, changeMod, getMod, getModOptions, getModsText, getSlots} from './weaponSlots.js';

const longsword = {_id: "1", isWeapon: true, weaponParts: ["Blade", "Grip"]};
const shield = {_id: "2", isWeapon: true, weaponParts: ["Boss"]};
const names = options => options.map(option => option.value);

describe("getSlots", () => {
    test("gives each part a slot, plus one for a masterwork mod", () => {
        assert.deepEqual(getSlots(longsword), ["Blade", "Grip", MASTERWORK]);
    });

    test("gives none to weapons without parts and to other attacks", () => {
        assert.deepEqual(getSlots({isWeapon: true, weaponParts: []}), []);
        assert.deepEqual(getSlots({isWeapon: false, weaponParts: ["Blade"]}), []);
    });
});

describe("getModOptions", () => {
    test("only has the mods for that part", () => {
        assert.ok(names(getModOptions(longsword, "Blade")).includes("Vicious +1"));
        assert.ok(!names(getModOptions(longsword, "Grip")).includes("Vicious +1"));
    });

    test("only has the masterwork mods that fit one of the weapon's parts", () => {
        const forLongsword = names(getModOptions(longsword, MASTERWORK));
        assert.ok(forLongsword.includes("Agile"));
        assert.ok(forLongsword.includes("Serrated Edge"));
        assert.ok(!forLongsword.includes("Fortified"));
        assert.ok(names(getModOptions(shield, MASTERWORK)).includes("Fortified"));
    });
});

describe("changeMod", () => {
    test("replaces the mod in that slot and leaves the others alone", () => {
        let mods = changeMod([], "Blade", "Vicious +1");
        mods = changeMod(mods, "Grip", "Accurate +1");
        mods = changeMod(mods, "Blade", "Accurate +1");
        assert.equal(mods.length, 2);
        assert.equal(getMod(mods, "Blade"), "Accurate +1");
        assert.equal(getMod(mods, "Grip"), "Accurate +1");
    });

    test("empties the slot when the mod is blank", () => {
        assert.deepEqual(changeMod([{slot: "Blade", mod: "Vicious +1"}], "Blade", ""), []);
    });
});

describe("getModsText", () => {
    test("lists the mods in the order of the slots", () => {
        const mods = [{slot: MASTERWORK, mod: "Agile"}, {slot: "Blade", mod: "Vicious +1"}];
        assert.equal(getModsText({attack: longsword, mods}), "Vicious +1 (Blade), Agile: Accurate +2 (Masterwork)");
        assert.equal(getModsText({attack: longsword, mods: []}), "");
    });

    test("still shows a mod that is no longer in the spreadsheet", () => {
        assert.equal(getModsText({attack: longsword, mods: [{slot: "Blade", mod: "Old mod"}]}), "Old mod (Blade)");
    });
});
