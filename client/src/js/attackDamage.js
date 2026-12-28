import {getHighestAttribute} from './skillRoll.js';
import getAttackAttribute from './attackAttribute.js';

// The damage of an attack before successes: the total, such as 3, and how it adds up, such as "1 + Brawn".
// attacker is the monster or character that has the attack.
export default function getAttackDamage(attack, attacker){
    let total = Number(attack.damage);
    const added = [];

    if(attack.attribute !== "None"){
        // Finesse adds Agility instead when it's higher
        const attribute = attack.finesse ? getHighestAttribute([attack.attribute, "Agility"], attacker) : attack.attribute;
        total += Number(attacker[attribute.toLowerCase()]);
        added.push(attribute);
    }

    // Both properties add half of the attribute that the attack is rolled with, rounded up
    if(attack.underpowered || attack.unwieldy){
        const attribute = getAttackAttribute(attack, attacker);
        total += Math.ceil(Number(attacker[attribute.toLowerCase()]) / 2);
        added.push(`${attribute}/2`);
    }

    if(added.length === 0) added.push("None");

    return {total, parts: [attack.damage, ...added].join(" + ")};
}
