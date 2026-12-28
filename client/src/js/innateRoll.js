import {getCheckRoll} from './skillRoll.js';

// Builds the roll for casting a spell: the character's Innate skill against the spell's difficulty.
// Returns null when the spell has no Innate check, such as a spell attack, because its difficulty is blank.
// difficulty and stamina, which is what the spell costs, are text. So a difficulty of "0" is a check and only "" isn't.
export default function getInnateRoll(name, difficulty, stamina, character){
    if(difficulty === "") return null;

    const ranks = character.skills.find(skill => skill.name === "Innate")?.ranks ?? 0;
    const roll = getCheckRoll(name, "Willpower", ranks, character);
    roll.difficulty = Number(difficulty);
    roll.staminaCost = Number(stamina);
    return roll;
}
