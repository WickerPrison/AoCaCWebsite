import {upgradeRoll} from './rollDice.js';

function DieDistribution(sides){
    this.sides = sides;
    this.outcomes = [];
    this.add = function(count, {successes = 0, advantage = 0, conquests = 0, calamities = 0} = {}){
        this.outcomes.push({count, successes, advantage, conquests, calamities});
    };
}

function DiceDistribution(){
    this.posibilityCount = 1;
    this.outcomes = [{count: 1, successes: 0, advantage: 0, conquests: 0, calamities: 0}];

    this.add = function(dist){
        this.posibilityCount *= dist.sides;
        const combined = {};
        for(const current of this.outcomes){
            for(const face of dist.outcomes){
                const successes = current.successes + face.successes;
                const advantage = current.advantage + face.advantage;
                const conquests = current.conquests + face.conquests;
                const calamities = current.calamities + face.calamities;
                const key = `${successes},${advantage},${conquests},${calamities}`;

                if(!combined[key]){
                    combined[key] = {count: 0, successes, advantage, conquests, calamities};
                }
                combined[key].count += current.count * face.count;
            }
        }
        this.outcomes = Object.values(combined);
    };
}

function proficiencyStats(){
    const dist = new DieDistribution(12);
    dist.add(1);
    dist.add(2, {successes: 1});
    dist.add(2, {successes: 2});
    dist.add(1, {advantage: 1});
    dist.add(3, {successes: 1, advantage: 1});
    dist.add(2, {advantage: 2});
    dist.add(1, {successes: 1, conquests: 1});
    return dist;
}

function abilityStats(){
    const dist = new DieDistribution(8);
    dist.add(1);
    dist.add(2, {successes: 1});
    dist.add(1, {successes: 2});
    dist.add(2, {advantage: 1});
    dist.add(1, {successes: 1, advantage: 1});
    dist.add(1, {advantage: 2});
    return dist;
}

function boostStats(){
    const dist = new DieDistribution(6);
    dist.add(2);
    dist.add(1, {advantage: 2});
    dist.add(1, {advantage: 1});
    dist.add(1, {successes: 1, advantage: 1});
    dist.add(1, {successes: 1});
    return dist;
}

function challengeStats(){
    const dist = new DieDistribution(12);
    dist.add(1);
    dist.add(2, {successes: -1});
    dist.add(2, {successes: -2});
    dist.add(2, {advantage: -1});
    dist.add(2, {successes: -1, advantage: -1});
    dist.add(2, {advantage: -2});
    dist.add(1, {successes: -1, calamities: 1});
    return dist;
}

function difficultyStats(){
    const dist = new DieDistribution(8);
    dist.add(1);
    dist.add(1, {successes: -1});
    dist.add(1, {successes: -2});
    dist.add(3, {advantage: -1});
    dist.add(1, {advantage: -2});
    dist.add(1, {successes: -1, advantage: -1});
    return dist;
}

function penaltyStats(){
    const dist = new DieDistribution(6);
    dist.add(2);
    dist.add(2, {successes: -1});
    dist.add(2, {advantage: -1});
    return dist;
}

const diceStats = {
    proficiency: proficiencyStats,
    ability: abilityStats,
    boost: boostStats,
    challenge: challengeStats,
    difficulty: difficultyStats,
    penalty: penaltyStats
};

// The name of each die that a RollData rolls once its upgrades are applied, in the order rollDice rolls them.
function listDice(rollData){
    // upgradeRoll changes the roll it is given, so it gets a copy
    const upgraded = upgradeRoll({...rollData});
    const dice = [];
    for(const name of Object.keys(diceStats)){
        for(let i = 0; i < upgraded[name]; i++){
            dice.push(name);
        }
    }
    return dice;
}

// Every result a RollData can give, counting its upgrades and automatic successes and advantage.
function rollStats(rollData){
    const roll = new DiceDistribution();
    for(const name of listDice(rollData)){
        roll.add(diceStats[name]());
    }

    // the same on every roll, like a die with only one side
    const automatic = new DieDistribution(1);
    automatic.add(1, {successes: Number(rollData.autoSuccess) || 0, advantage: Number(rollData.autoAdvantage) || 0});
    roll.add(automatic);
    return roll;
}

// How many dice listDice would list, without building a list that a mistyped number could make enormous.
function countDice(rollData){
    const upgraded = upgradeRoll({...rollData});
    return Object.keys(diceStats).reduce((total, name) => total + (Number(upgraded[name]) || 0), 0);
}

// A copy of a DiceDistribution where every conquest is spent on an extra success, every calamity on an extra failure, or both.
// These are on top of the success or failure that the conquest or calamity face already gives.
function spendResults(roll, {conquests = false, calamities = false}){
    return {
        posibilityCount: roll.posibilityCount,
        outcomes: roll.outcomes.map(outcome => ({
            ...outcome,
            successes: outcome.successes + (conquests ? outcome.conquests : 0) - (calamities ? outcome.calamities : 0)
        }))
    };
}

// A copy of a DiceDistribution where every outcome that succeeds has this much more advantage.
// It goes after spendResults, because a spent conquest or calamity can decide whether the roll succeeds.
function addAdvantageOnSuccess(roll, amount = 0){
    return {
        posibilityCount: roll.posibilityCount,
        outcomes: roll.outcomes.map(outcome => outcome.successes > 0 ? {...outcome, advantage: outcome.advantage + amount} : outcome)
    };
}

// The chance of each net total in a DiceDistribution, from lowest to highest. type is "successes" or "advantage".
function netChances(roll, type){
    const counts = new Map();
    for(const outcome of roll.outcomes){
        counts.set(outcome[type], (counts.get(outcome[type]) || 0) + outcome.count);
    }
    return [...counts]
        .map(([total, count]) => ({total, chance: count / roll.posibilityCount}))
        .sort((a, b) => a.total - b.total);
}

// The chance that a roll has at least 1 of type: "successes", "conquests" or "calamities".
// Successes are net, so at least 1 of them means the roll succeeds.
function chanceOfAtLeastOne(roll, type){
    const count = roll.outcomes.reduce((sum, outcome) => outcome[type] >= 1 ? sum + outcome.count : sum, 0);
    return count / roll.posibilityCount;
}

export {
    DieDistribution, DiceDistribution, proficiencyStats, abilityStats, boostStats, challengeStats, difficultyStats, penaltyStats,
    rollStats, listDice, countDice, spendResults, addAdvantageOnSuccess, netChances, chanceOfAtLeastOne
}
