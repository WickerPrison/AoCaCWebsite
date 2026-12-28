import {getCheckRoll} from './skillRoll.js';
import {startAttackRoll} from './attackRange.js';
import getAttackAttribute from './attackAttribute.js';

// Builds the roll for one of the character's attacks
export default function getAttackRoll(attack, character){
    const ranks = character.skills.find(skill => skill.name === attack.skill)?.ranks ?? 0;
    const roll = getCheckRoll(attack.name, getAttackAttribute(attack, character), ranks, character);
    return startAttackRoll(roll, attack);
}
