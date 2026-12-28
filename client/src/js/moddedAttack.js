import {getInstalledMods, getModdedName} from './weaponSlots.js';

// Mods can't lower a crit below this
const LOWEST_CRIT = 2;

// A copy of an entry's attack with its mods worked in, to show and roll. The saved attack stays as it is.
// Damage and crit are the new numbers. The other two only matter for the roll:
// modAccurate is the Boost dice from mods, and advOnSuccess the Advantage that a successful attack gets.
export default function getModdedAttack(entry){
    const {attack} = entry;

    // The names are the ones in the spreadsheet's Effect column. Mods with that column blank are only text.
    const totals = {accurate: 0, advOnSuccess: 0, damage: 0, crit: 0};
    for(const {effect, amount} of getInstalledMods(entry)){
        if(effect in totals) totals[effect] += Number(amount);
    }

    return {
        ...attack,
        name: getModdedName(entry),
        damage: Number(attack.damage) + totals.damage,
        // A crit that is already below the lowest stays the same
        crit: Math.max(Math.min(attack.crit, LOWEST_CRIT), attack.crit + totals.crit),
        modAccurate: totals.accurate,
        advOnSuccess: totals.advOnSuccess
    };
}
