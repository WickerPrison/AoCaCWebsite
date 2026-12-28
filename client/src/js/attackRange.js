import {upgradeRoll} from './rollDice.js';

// The difficulty of an attack at each range band, before any upgrades, and the band's distance on the table
const rangeBands = {
    "Engaged": {distance: "5 cm", difficulty: 2},
    "Extended": {distance: "8 cm", difficulty: 2},
    "Short": {distance: "15 cm", difficulty: 1},
    "Medium": {distance: "30 cm", difficulty: 2},
    "Long": {distance: "70 cm", difficulty: 3},
    "Extreme": {distance: "120 cm", difficulty: 4}
};

// Attacks with the Ranged skill are harder up close
function getDifficulty(range, skill){
    return range === "Engaged" && skill === "Ranged" ? 3 : rangeBands[range].difficulty;
}

// The choices for the dropdown, such as ["Short", "Short (15 cm): Difficulty 1"]
export function getRangeOptions(skill){
    return Object.entries(rangeBands).map(([range, {distance}]) => [range, `${range} (${distance}): Difficulty ${getDifficulty(range, skill)}`]);
}

// The dice against an attack, before the player changes anything. Every attack has one of its Difficulty dice upgraded,
// and an Unwieldy one has another upgrade for each Encumbrance of the item.
function getStartingDice({skill, range, encumbrance = 0}){
    const {difficulty, challenge} = upgradeRoll({difficulty: getDifficulty(range, skill), challenge: 0, upgradeDifficulty: 1 + Number(encumbrance)});
    return {difficulty, challenge};
}

// Makes a new roll an attack roll, which is what gives it the dropdown.
// Only an Unwieldy attack has an encumbrance, which gives it a box for that too.
export function addAttackRange(roll, skill, range = "Engaged", encumbrance){
    return {...roll, skill, range, encumbrance, ...getStartingDice({skill, range, encumbrance})};
}

// Adds what the attack itself decides, for characters and monsters: the dice from its properties and mods, its Stamina cost and the starting range.
// How much an Unwieldy item weighs isn't saved, so it starts at 1.
export function startAttackRoll(roll, attack){
    // Most standard weapons have no number for Accurate and Inaccurate at all
    const withProperties = {
        ...roll,
        boost: (attack.accurate || 0) + (attack.modAccurate || 0),
        penalty: attack.inaccurate || 0,
        staminaCost: attack.stamina || 0,
        advOnSuccess: attack.advOnSuccess || 0
    };
    return addAttackRange(withProperties, attack.skill, "Engaged", attack.unwieldy ? 1 : undefined);
}

export function changeRange(roll, range){
    return changeAttack(roll, {range});
}

export function changeEncumbrance(roll, encumbrance){
    return changeAttack(roll, {encumbrance});
}

// Moves an attack roll to another range or encumbrance. Only the difference between the two is added or taken away,
// so dice that the player added or upgraded, such as for cover, are kept.
function changeAttack(roll, changes){
    const before = getStartingDice(roll);
    const after = getStartingDice({...roll, ...changes});
    // A number that the player typed in is text
    const difficulty = Number(roll.difficulty) + after.difficulty - before.difficulty;
    const challenge = Number(roll.challenge) + after.challenge - before.challenge;
    // With too few dice of one kind left, because the player changed them, the rest comes off the other kind
    return {
        ...roll,
        ...changes,
        difficulty: Math.max(0, difficulty + Math.min(0, challenge)),
        challenge: Math.max(0, challenge + Math.min(0, difficulty))
    };
}
