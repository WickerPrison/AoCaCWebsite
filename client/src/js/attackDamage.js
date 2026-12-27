import {getHighestAttribute} from './skillRoll.js';

// The damage of an attack before successes: the total, such as 3, and how it adds up, such as "1 + Brawn".
// attacker is the monster or character that has the attack.
export default function getAttackDamage(attack, attacker){
    // Finesse adds Agility instead when it's higher
    function getUsedAttribute(attribute){
        return attack.finesse ? getHighestAttribute([attribute, "Agility"], attacker) : attribute;
    }

    let total = Number(attack.damage);
    const added = [];

    if(attack.attribute !== "None"){
        const attribute = getUsedAttribute(attack.attribute);
        total += Number(attacker[attribute.toLowerCase()]);
        added.push(attribute);
    }

    if(attack.halfAttribute !== "None"){
        const attribute = getUsedAttribute(attack.halfAttribute);
        total += Math.ceil(Number(attacker[attribute.toLowerCase()]) / 2);
        added.push(`${attribute}/2`);
    }

    if(added.length === 0) added.push("None");

    return {total, parts: [attack.damage, ...added].join(" + ")};
}
