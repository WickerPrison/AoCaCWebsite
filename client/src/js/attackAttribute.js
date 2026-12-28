import {getHighestAttribute} from './skillRoll.js';
import {skillsDict} from './skills.js';

// The attribute that a character or monster attacks with:
// the one that adds to the damage, or the skill's own when none does. Finesse and a special attribute can replace it if they're higher.
export default function getAttackAttribute(attack, attacker){
    const choices = attack.attribute === "None" ? [...skillsDict[attack.skill]] : [attack.attribute];
    if(attack.finesse) choices.push("Agility");
    if(attack.specialAttribute !== "None") choices.push(attack.specialAttribute);
    return getHighestAttribute(choices, attacker);
}
