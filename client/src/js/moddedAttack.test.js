import {describe, test} from 'node:test';
import assert from 'node:assert/strict';
import getModdedAttack from './moddedAttack.js';
import {weaponMods} from '../data/weaponMods.js';
import {MASTERWORK, getModOptions} from './weaponSlots.js';

const longsword = {name: "Longsword", isWeapon: true, weaponParts: ["Blade", "Grip"], damage: 3, crit: 3, accurate: 1};
const shield = {name: "Heavy Shield", isWeapon: true, weaponParts: ["Boss"], damage: 1, crit: 5};
const ADVANTAGE = "Generate 1 automatic Advantage on successful attacks";

// Only takes mods that the spreadsheet has for that slot, so a reworded mod fails here instead of having no effect
function getModded(attack, slots){
    const mods = Object.entries(slots).map(([slot, mod]) => {
        assert.ok(getModOptions(attack, slot).some(option => option.value === mod), `${mod} is not in the list for ${slot}`);
        return {slot, mod};
    });
    return getModdedAttack({attack, mods});
}

describe("getModdedAttack", () => {
    test("adds up Accurate from every mod, and leaves the weapon's own alone", () => {
        const {modAccurate, accurate} = getModded(longsword, {Blade: "Accurate +1", [MASTERWORK]: "Agile"});
        assert.deepEqual([modAccurate, accurate], [3, 1]);
    });

    test("adds up the Advantage on a success", () => {
        assert.equal(getModded(longsword, {Blade: ADVANTAGE, Grip: ADVANTAGE}).advOnSuccess, 2);
    });

    test("raises the damage", () => {
        assert.equal(getModded(shield, {Boss: "Damage +1", [MASTERWORK]: "Powerful"}).damage, 3);
    });

    test("lowers the crit, but not below 2", () => {
        const crits = [5, 3, 2, 1].map(crit => getModded({...longsword, crit}, {[MASTERWORK]: "Precise"}).crit);
        assert.deepEqual(crits, [4, 2, 2, 1]);
    });

    test("knows every effect in the spreadsheet", () => {
        const numbers = attack => [attack.damage, attack.crit, attack.modAccurate, attack.advOnSuccess];
        const plain = numbers(getModdedAttack({attack: shield, mods: []}));
        for(const {Name, Parts, Description, Effect, Value} of [...weaponMods.regular, ...weaponMods.masterwork]){
            if(!Effect && !Value) continue;
            const slot = Name ? MASTERWORK : Parts.split(" ")[0];
            const attack = {...shield, weaponParts: Name ? ["Blade"] : [slot]};
            const changed = numbers(getModdedAttack({attack, mods: [{slot, mod: Name || Description}]}));
            assert.ok(changed.every(Number.isFinite), `${Description} needs a number in Value`);
            assert.notDeepEqual(changed, plain, `${Description} has an unknown Effect: ${Effect}`);
        }
    });

    test("changes no numbers for other mods, and never the saved attack", () => {
        const before = structuredClone(longsword);
        const modded = getModded(longsword, {Blade: "Vicious +1", [MASTERWORK]: "Brutal"});
        assert.deepEqual(modded, {...longsword, name: "Brutal Longsword", modAccurate: 0, advOnSuccess: 0});
        assert.deepEqual(longsword, before);
    });
});
