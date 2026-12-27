import {getCheckRoll, getHighestAttribute} from './skillRoll.js';
import {skillsDict} from './skills.js';

// The attribute that a character attacks with, by the same rules as a monster's attack:
// the one that adds to the damage, or the skill's own when none does. Finesse and a special attribute can replace it if they're higher.
function getAttackAttribute(attack, character){
    const choices = attack.attribute === "None" ? [...skillsDict[attack.skill]] : [attack.attribute];
    if(attack.finesse) choices.push("Agility");
    if(attack.specialAttribute !== "None") choices.push(attack.specialAttribute);
    return getHighestAttribute(choices, character);
}

// Builds the roll for one of the character's attacks
export default function getAttackRoll(attack, character){
    const ranks = character.skills.find(skill => skill.name === attack.skill)?.ranks ?? 0;
    const roll = getCheckRoll(attack.name, getAttackAttribute(attack, character), ranks, character);
    // Most standard weapons have no number for Accurate at all
    roll.boost = attack.accurate || 0;
    // What a monster's attack starts with
    roll.challenge = 1;
    roll.difficulty = 1;
    return roll;
}
