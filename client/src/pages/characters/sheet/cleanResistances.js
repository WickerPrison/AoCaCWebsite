// The Monster Builder's number boxes can hold text, fractions or nothing while the player types.
// This gives whole numbers, without the damage types that are at 0.
export default function cleanResistances(resistWeakArray){
    return resistWeakArray
        .map(({name, value}) => ({name, value: Math.trunc(Number(value)) || 0}))
        .filter(({value}) => value !== 0);
}
