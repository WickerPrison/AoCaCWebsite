import {createEntry} from './attackEntries.js';

// The spells that a character has chosen, on the cards and in One With the Magicks
function getChosenSpells({knownInnateSpells, magicksNatural, magicksDeveloped}){
    return [...knownInnateSpells, magicksNatural, magicksDeveloped];
}

// An attack has the name of its spell. A Fundamentalist's has the version too, such as "Temperature Manipulation (Negative)".
function getSpellName(attack){
    return attack.name.replace(/ \((Positive|Negative)\)$/, "");
}

// changes is what the player just chose, such as {magicksNatural: "Elemental Touch"}.
// If that adds or removes a spell that has a spell attack, the character's new list of attacks is put in with the changes.
export default function addSpellAttacks(changes, character, spellAttacks){
    const before = getChosenSpells(character);
    const after = getChosenSpells({...character, ...changes});
    const added = spellAttacks.filter(attack => after.includes(getSpellName(attack)) && !before.includes(getSpellName(attack)));
    const removed = spellAttacks.filter(attack => before.includes(getSpellName(attack)) && !after.includes(getSpellName(attack)));
    if(added.length === 0 && removed.length === 0) return changes;

    // The added ones are taken out first too, so that an attack the character already had isn't there twice
    const changedIds = [...added, ...removed].map(attack => attack._id);
    const others = character.attacks.filter(({attack}) => !changedIds.includes(attack._id));
    return {...changes, attacks: [...others, ...added.map(createEntry)]};
}
