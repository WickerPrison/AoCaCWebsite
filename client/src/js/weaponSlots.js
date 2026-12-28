import {weaponMods} from '../data/weaponMods.js';

export const MASTERWORK = "Masterwork";

// Where an attack can have a mod: each of its parts, plus one masterwork mod. Attacks without parts can't have any.
export function getSlots(attack){
    if(!attack.isWeapon || attack.weaponParts.length === 0) return [];
    return [...attack.weaponParts, MASTERWORK];
}

// The mods that fit in a slot. value is what gets saved, which is the description for mods without a name.
export function getModOptions(attack, slot){
    if(slot !== MASTERWORK){
        return weaponMods.regular
            .filter(mod => mod.Parts.includes(slot))
            .map(({Description}) => ({value: Description, label: Description}));
    }
    return weaponMods.masterwork
        .filter(mod => mod.Parts === "Any" || attack.weaponParts.some(part => mod.Parts.includes(part)))
        .map(({Name, Description}) => ({value: Name, label: `${Name}: ${Description}`}));
}

// The mod that is saved in a slot, or blank
export function getMod(mods, slot){
    return mods.find(saved => saved.slot === slot)?.mod ?? "";
}

// The saved mods with one slot changed. A blank mod empties the slot.
export function changeMod(mods, slot, mod){
    const others = mods.filter(saved => saved.slot !== slot);
    return mod ? [...others, {slot, mod}] : others;
}

// Such as "Accurate +1 (Blade), Agile: Accurate +2 (Masterwork)", or blank without mods
export function getModsText({attack, mods}){
    return getSlots(attack).map(slot => {
        const mod = getMod(mods, slot);
        if(!mod) return "";
        // A mod that is no longer in the spreadsheet still shows what was saved
        const label = getModOptions(attack, slot).find(option => option.value === mod)?.label ?? mod;
        return `${label} (${slot})`;
    }).filter(Boolean).join(", ");
}
