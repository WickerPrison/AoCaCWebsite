import getSkillRoll from './skillRoll.js';

// Builds the roll for getting rid of a critical injury: the character's Resilience against the injury's severity.
// severity is text, because it comes from the Critical Injuries table.
export default function getInjuryCheck(severity, character){
    const ranks = character.skills.find(skill => skill.name === "Resilience")?.ranks ?? 0;
    const roll = getSkillRoll("Resilience", "Br", ranks, character);
    roll.difficulty = Number(severity);
    return roll;
}
