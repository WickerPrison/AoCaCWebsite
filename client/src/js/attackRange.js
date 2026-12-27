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

// Makes a new roll an attack roll, which is what gives it the dropdown.
// Every attack has one of its Difficulty dice upgraded to a Challenge die.
export function addAttackRange(roll, skill, range = "Engaged"){
    return {...roll, skill, range, difficulty: getDifficulty(range, skill) - 1, challenge: 1};
}

// Moves an attack roll to another range. Only the difference between the two is added or taken away,
// so dice that the player added or upgraded, such as for cover, are kept.
export function changeRange(roll, range){
    // A number that the player typed in is text
    const difficulty = Number(roll.difficulty) + getDifficulty(range, roll.skill) - getDifficulty(roll.range, roll.skill);
    // With too few Difficulty dice left, because they were upgraded, the rest comes off the Challenge dice
    const missing = Math.max(0, -difficulty);
    return {...roll, range, difficulty: difficulty + missing, challenge: Math.max(0, roll.challenge - missing)};
}
