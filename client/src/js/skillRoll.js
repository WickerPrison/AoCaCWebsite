import {RollData, upgradeRoll} from './rollDice.js';

// The short names that the character sheet shows after each skill
const attributeNames = {
    Ag: "Agility",
    Br: "Brawn",
    Cu: "Cunning",
    In: "Intellect",
    Pr: "Presence",
    Wi: "Willpower"
};

// Builds the roll for any check with an attribute, such as "Brawn", and ranks in a skill
export function getCheckRoll(name, attribute, ranks, character){
    const value = character[attribute.toLowerCase()];
    const roll = new RollData();
    roll.name = `${name} (${attribute})`;
    // The higher of the two numbers is how many dice there are, and the lower one is how many of them are upgraded
    roll.ability = Math.max(value, ranks);
    roll.upgradeAbility = Math.min(value, ranks);
    return upgradeRoll(roll);
}

// The one that the character or monster has the most of, or the first one when they are the same
export function getHighestAttribute(attributes, character){
    const getValue = attribute => Number(character[attribute.toLowerCase()]);
    return attributes.reduce((highest, current) => getValue(current) > getValue(highest) ? current : highest);
}

// Builds the roll for a skill check. attributes is one short name or a choice, such as "In" or "Cu/In".
// With a choice, the character's highest attribute counts.
export default function getSkillRoll(skillName, attributes, ranks, character){
    const choices = attributes.split("/").map(shortName => attributeNames[shortName]);
    return getCheckRoll(skillName, getHighestAttribute(choices, character), ranks, character);
}
