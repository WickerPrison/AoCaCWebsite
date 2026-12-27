// Works out what one healing does to a character. Healing Resistance comes off the amount, and HP never goes above the maximum.
export function heal(amount, {hp, maxHp, healingResistance}, {ignoreResistance = false, increaseResistance = true} = {}){
    const resistance = ignoreResistance ? 0 : healingResistance;
    const healing = Math.max(0, (Number(amount) || 0) - resistance);
    return {
        resistance,
        healing,
        // HP that is already above the maximum stays there
        hpAfter: Math.max(hp, Math.min(maxHp, hp + healing)),
        // Goes up afterwards, so it doesn't count against this healing
        resistanceAfter: healingResistance + (increaseResistance ? 1 : 0)
    };
}
