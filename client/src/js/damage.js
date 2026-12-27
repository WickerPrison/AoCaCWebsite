export const damageTypes = ["Physical", "Silver", "Radiant", "Necrotic", "Cold", "Fire", "Lightning", "Poison"];

// Each type of damage is checked against the target's immunities, resistances and weaknesses on its own.
function applyDefenses({type, amount}, target){
    amount = Math.max(0, Number(amount) || 0);
    const immune = (target.damageImmunities ?? []).includes(type);
    // Above 0 is a resistance and below 0 is a weakness
    const resistance = Number(target.resistWeakArray?.find(entry => entry.name == type)?.value) || 0;
    const total = immune || amount == 0 ? 0 : Math.max(0, amount - resistance);
    return {type, amount, immune, resistance, total};
}

// The HP left after losing damage. A hit on a swarm kills one member, however big the hit is.
export function loseHp(hp, damage, {isSwarm = false, wholeSwarm = false} = {}){
    hp = Math.max(0, Number(hp) || 0);
    if(isSwarm && damage > 0) damage = wholeSwarm ? hp : 1;
    return Math.max(0, hp - damage);
}

// Takes damage off the temporary HP first, then takes what is left of it off the HP.
// Temporary HP works the same for a swarm. Only the damage that gets past it can kill members.
export function takeDamage(hp, damage, {tempHp = 0, ignoreTempHp = false, ...swarm} = {}){
    const hpBefore = loseHp(hp, 0);
    const tempHpBefore = loseHp(tempHp, 0);
    const absorbed = ignoreTempHp ? 0 : Math.min(tempHpBefore, damage);
    // The part of the damage that temporary HP didn't stop
    const hpDamage = damage - absorbed;
    return {
        hpDamage,
        hpBefore,
        hpAfter: loseHp(hpBefore, hpDamage, swarm),
        tempHpBefore,
        tempHpAfter: tempHpBefore - absorbed
    };
}

// Works out what one hit does to a monster or to one of its parts.
// damages is a list of {type, amount} with each type at most once. Damage Reduction comes off once, after the types are added up.
export function dealDamage({damages, pierce = 0, ignoreReduction = false, wholeSwarm = false, tempHp = 0, ignoreTempHp = false}, target, hp, isSwarm = false){
    const types = damages.map(damage => applyDefenses(damage, target));
    const reduction = ignoreReduction
        ? 0
        : Math.max(0, (Number(target.damageReduction) || 0) - Math.max(0, Number(pierce) || 0));
    const damage = Math.max(0, types.reduce((sum, {total}) => sum + total, 0) - reduction);

    return {types, reduction, damage, ...takeDamage(hp, damage, {tempHp, ignoreTempHp, isSwarm, wholeSwarm})};
}
