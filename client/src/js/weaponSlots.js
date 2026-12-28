import {weaponMods} from '../data/weaponMods.js';

export const MASTERWORK = "Masterwork";

// Where an attack can have a mod: each of its parts, plus one masterwork mod. Attacks without parts can't have any.
export function getSlots(attack){
    if(!attack.isWeapon || attack.weaponParts.length === 0) return [];
    return [...attack.weaponParts, MASTERWORK];
}

// The mods that fit in a slot. value is what gets saved, which is the description for mods without a name.
// label is for the list to choose from. effect and amount are what the site applies by itself, such as "accurate" and "1", or blank.
export function getModOptions(attack, slot){
    if(slot !== MASTERWORK){
        return weaponMods.regular
            .filter(mod => mod.Parts.includes(slot))
            .map(mod => getModOption(mod, mod.Description, mod.Description));
    }
    return weaponMods.masterwork
        .filter(mod => mod.Parts === "Any" || attack.weaponParts.some(part => mod.Parts.includes(part)))
        .map(mod => getModOption(mod, mod.Name, `${mod.Name}: ${mod.Description}`));
}

function getModOption({Description, Effect, Value}, value, label){
    return {value, label, description: Description, effect: Effect, amount: Value};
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

// The attack's name with its masterwork mod in front, such as "Brutal Battle Axe"
export function getModdedName({attack, mods}){
    const masterwork = getSlots(attack).includes(MASTERWORK) ? getMod(mods, MASTERWORK) : "";
    return [masterwork, attack.name].filter(Boolean).join(" ");
}

// The mods on a weapon in the order of its slots, each as {slot, description, effect, amount}
export function getInstalledMods({attack, mods}){
    return getSlots(attack).filter(slot => getMod(mods, slot)).map(slot => {
        const mod = getMod(mods, slot);
        // A mod that is no longer in the spreadsheet still shows what was saved, but has no effect
        const {description, effect, amount} = getModOptions(attack, slot).find(option => option.value === mod) ?? {description: mod};
        return {slot, description, effect, amount};
    });
}

// Such as "Accurate +1 (Blade), Masterwork: Vicious +2", or blank without mods. A masterwork mod's name is in the weapon's name instead.
export function getModsText(entry){
    return getInstalledMods(entry)
        .map(({slot, description}) => slot === MASTERWORK ? `${slot}: ${description}` : `${description} (${slot})`)
        .join(", ");
}
