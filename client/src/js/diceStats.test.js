import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {RollData, rollDice} from './rollDice.js';
import {
    DieDistribution, DiceDistribution, proficiencyStats, abilityStats, boostStats,
    challengeStats, difficultyStats, penaltyStats, rollStats, listDice, countDice, spendResults,
    addAdvantageOnSuccess, netChances, chanceOfAtLeastOne
} from './diceStats.js';

// In the order that rollDice rolls them.
const dice = [
    {name: 'proficiency', sides: 12, getStats: proficiencyStats},
    {name: 'ability', sides: 8, getStats: abilityStats},
    {name: 'boost', sides: 6, getStats: boostStats},
    {name: 'challenge', sides: 12, getStats: challengeStats},
    {name: 'difficulty', sides: 8, getStats: difficultyStats},
    {name: 'penalty', sides: 6, getStats: penaltyStats}
];

function totalCount(outcomes){
    return outcomes.reduce((total, outcome) => total + outcome.count, 0);
}

// Turns a list of outcomes into {'successes,advantage,conquests,calamities': count}.
function tally(outcomes){
    const counts = {};
    for(const {count, successes, advantage, conquests, calamities} of outcomes){
        const key = [successes, advantage, conquests, calamities].join();
        counts[key] = (counts[key] || 0) + count;
    }
    return counts;
}

function combine(pool){
    const roll = new DiceDistribution();
    for(const die of dice){
        for(let i = 0; i < (pool[die.name] || 0); i++){
            roll.add(die.getStats());
        }
    }
    return roll;
}

// Runs every possible roll of the pool through rollDice, by choosing what Math.random returns.
function rollEveryWay(t, pool){
    const sides = dice.flatMap(die => Array(pool[die.name] || 0).fill(die.sides));
    const possibilities = sides.reduce((total, s) => total * s, 1);
    let randomValues = [];
    t.mock.method(Math, 'random', () => randomValues.shift());

    const results = [];
    for(let i = 0; i < possibilities; i++){
        let rest = i;
        randomValues = sides.map(s => {
            const side = rest % s;
            rest = Math.floor(rest / s);
            return (side + 0.5) / s;
        });
        results.push({count: 1, ...rollDice(Object.assign(new RollData(), pool))});
    }
    return results;
}

describe('DieDistribution', () => {
    test('starts with no outcomes', () => {
        const dist = new DieDistribution(6);
        assert.equal(dist.sides, 6);
        assert.deepEqual(dist.outcomes, []);
    });

    test('add fills in zero for anything left out', () => {
        const dist = new DieDistribution(6);
        dist.add(2);
        dist.add(1, {successes: 1, advantage: -1});
        assert.deepEqual(dist.outcomes, [
            {count: 2, successes: 0, advantage: 0, conquests: 0, calamities: 0},
            {count: 1, successes: 1, advantage: -1, conquests: 0, calamities: 0}
        ]);
    });
});

describe('single dice', () => {
    for(const {name, sides, getStats} of dice){
        test(`${name} counts every side once`, () => {
            const dist = getStats();
            assert.equal(dist.sides, sides);
            assert.equal(totalCount(dist.outcomes), sides);
        });

        test(`${name} has the same faces as rollDice`, t => {
            assert.deepEqual(tally(getStats().outcomes), tally(rollEveryWay(t, {[name]: 1})));
        });
    }
});

describe('DiceDistribution', () => {
    test('with no dice has one blank outcome', () => {
        const roll = new DiceDistribution();
        assert.equal(roll.posibilityCount, 1);
        assert.deepEqual(tally(roll.outcomes), {'0,0,0,0': 1});
    });

    test('with one die matches that die', () => {
        const roll = combine({boost: 1});
        assert.equal(roll.posibilityCount, 6);
        assert.deepEqual(tally(roll.outcomes), tally(boostStats().outcomes));
    });

    test('two penalty dice give the counts worked out by hand', () => {
        const roll = combine({penalty: 2});
        assert.equal(roll.posibilityCount, 36);
        assert.deepEqual(tally(roll.outcomes), {
            '0,0,0,0': 4,
            '-1,0,0,0': 8,
            '0,-1,0,0': 8,
            '-2,0,0,0': 4,
            '0,-2,0,0': 4,
            '-1,-1,0,0': 8
        });
    });

    test('keeps successes and advantage from the same face together', () => {
        const both = combine({boost: 2}).outcomes.filter(o => o.successes >= 1 && o.advantage >= 1);
        assert.equal(totalCount(both), 15);
    });

    test('lists each result only once', () => {
        const {outcomes} = combine({ability: 2, difficulty: 2});
        assert.equal(outcomes.length, Object.keys(tally(outcomes)).length);
    });

    test('does not cancel conquests with calamities', () => {
        const both = combine({proficiency: 1, challenge: 1}).outcomes.filter(o => o.conquests && o.calamities);
        assert.deepEqual(both, [{count: 1, successes: 0, advantage: 0, conquests: 1, calamities: 1}]);
    });

    test('gives the same result in any order', () => {
        const forward = new DiceDistribution();
        forward.add(abilityStats());
        forward.add(challengeStats());
        const backward = new DiceDistribution();
        backward.add(challengeStats());
        backward.add(abilityStats());
        assert.deepEqual(tally(forward.outcomes), tally(backward.outcomes));
    });

    test('does not change the dice added to it', () => {
        const die = boostStats();
        const roll = new DiceDistribution();
        roll.add(die);
        roll.add(die);
        assert.deepEqual(die.outcomes, boostStats().outcomes);
    });

    for(const pool of [
        {boost: 2, challenge: 1},
        {ability: 2, difficulty: 2},
        {proficiency: 1, ability: 1, boost: 1, difficulty: 1, penalty: 1}
    ]){
        const label = Object.entries(pool).map(([name, count]) => `${count} ${name}`).join(', ');
        test(`matches every possible roll of ${label}`, t => {
            const rolls = rollEveryWay(t, pool);
            const roll = combine(pool);
            assert.equal(roll.posibilityCount, rolls.length);
            assert.deepEqual(tally(roll.outcomes), tally(rolls));
        });
    }
});

describe('rollStats', () => {
    const roll = values => Object.assign(new RollData(), values);

    test('rolls the dice in the RollData', () => {
        const pool = {ability: 2, boost: 1, difficulty: 1};
        assert.deepEqual(tally(rollStats(roll(pool)).outcomes), tally(combine(pool).outcomes));
    });

    test('applies upgrades the way a roll does', () => {
        const stats = rollStats(roll({ability: 1, upgradeAbility: 2, difficulty: 2, upgradeDifficulty: 1}));
        const expected = combine({proficiency: 1, ability: 1, difficulty: 1, challenge: 1});
        assert.deepEqual(tally(stats.outcomes), tally(expected.outcomes));
    });

    test('adds automatic successes and advantage to every result', () => {
        const stats = rollStats(roll({penalty: 1, autoSuccess: 2, autoAdvantage: -1}));
        assert.equal(stats.posibilityCount, 6);
        assert.deepEqual(tally(stats.outcomes), {'2,-1,0,0': 2, '1,-1,0,0': 2, '2,-2,0,0': 2});
    });

    test('reads typed numbers, which are text', () => {
        const stats = rollStats(roll({boost: '2', penalty: '', autoSuccess: '1', autoAdvantage: ''}));
        const expected = rollStats(roll({boost: 2, autoSuccess: 1}));
        assert.deepEqual(tally(stats.outcomes), tally(expected.outcomes));
    });

    test('does not change the RollData', () => {
        const data = roll({ability: 2, upgradeAbility: 1, difficulty: 1, upgradeDifficulty: 1});
        const before = {...data};
        rollStats(data);
        countDice(data);
        assert.deepEqual({...data}, before);
    });
});

describe('listDice', () => {
    const list = values => listDice(Object.assign(new RollData(), values));

    test('lists the dice in the order rollDice rolls them', () => {
        assert.deepEqual(
            list({penalty: 1, difficulty: 1, challenge: 1, boost: 2, ability: 1, proficiency: 1}),
            ['proficiency', 'ability', 'boost', 'boost', 'challenge', 'difficulty', 'penalty']
        );
    });

    test('lists the dice after upgrades', () => {
        assert.deepEqual(
            list({ability: '3', upgradeAbility: 2, upgradeDifficulty: 1, autoSuccess: 2}),
            ['proficiency', 'proficiency', 'ability', 'difficulty']
        );
    });

    test('is empty for an empty roll', () => {
        assert.deepEqual(list({}), []);
    });
});

describe('countDice', () => {
    test('counts dice after upgrades', () => {
        const data = Object.assign(new RollData(), {ability: '1', boost: 2, upgradeAbility: 2, autoSuccess: 3});
        assert.equal(countDice(data), 4);
    });

    test('is zero for an empty roll', () => {
        assert.equal(countDice(new RollData()), 0);
    });
});

describe('netChances', () => {
    test('adds up every result with the same net successes, lowest first', () => {
        assert.deepEqual(netChances(combine({penalty: 2}), 'successes'), [
            {total: -2, chance: 4 / 36},
            {total: -1, chance: 16 / 36},
            {total: 0, chance: 16 / 36}
        ]);
    });

    test('adds up every result with the same net advantage, lowest first', () => {
        assert.deepEqual(netChances(combine({boost: 1, penalty: 1}), 'advantage'), [
            {total: -1, chance: 6 / 36},
            {total: 0, chance: 16 / 36},
            {total: 1, chance: 10 / 36},
            {total: 2, chance: 4 / 36}
        ]);
    });

    for(const type of ['successes', 'advantage']){
        test(`${type} add up to 1`, () => {
            const chances = netChances(combine({proficiency: 2, ability: 1, boost: 1, challenge: 1, difficulty: 2}), type);
            const total = chances.reduce((sum, {chance}) => sum + chance, 0);
            assert.ok(Math.abs(total - 1) < 1e-9);
        });
    }
});

describe('chanceOfAtLeastOne', () => {
    test('needs at least 1 net success', () => {
        assert.equal(chanceOfAtLeastOne(combine({boost: 1}), 'successes'), 2 / 6);
    });

    test('takes failures away from successes', () => {
        // a success on the boost die (2 sides) without a failure on the penalty die (4 sides)
        assert.equal(chanceOfAtLeastOne(combine({boost: 1, penalty: 1}), 'successes'), 8 / 36);
    });

    test('is 0 when no result has a success', () => {
        assert.equal(chanceOfAtLeastOne(combine({difficulty: 2}), 'successes'), 0);
    });

    test('is 1 when automatic successes cover every result', () => {
        const stats = rollStats(Object.assign(new RollData(), {penalty: 1, autoSuccess: 2}));
        assert.equal(chanceOfAtLeastOne(stats, 'successes'), 1);
    });

    test('counts two conquests in one roll only once', () => {
        // every roll except the 11 * 11 where neither die shows a conquest
        assert.equal(chanceOfAtLeastOne(combine({proficiency: 2}), 'conquests'), 23 / 144);
    });

    test('does not let a calamity cancel a conquest', () => {
        const roll = combine({proficiency: 1, challenge: 1});
        assert.equal(chanceOfAtLeastOne(roll, 'conquests'), 12 / 144);
        assert.equal(chanceOfAtLeastOne(roll, 'calamities'), 12 / 144);
    });

    test('is 0 for conquests and calamities without the dice that have them', () => {
        const roll = combine({ability: 2, boost: 1, difficulty: 2, penalty: 1});
        assert.equal(chanceOfAtLeastOne(roll, 'conquests'), 0);
        assert.equal(chanceOfAtLeastOne(roll, 'calamities'), 0);
    });
});

describe('spendResults', () => {
    const chanceOf = (roll, total) => netChances(roll, 'successes').find(chance => chance.total === total)?.chance;

    test('changes nothing when neither is spent', () => {
        const roll = combine({proficiency: 1, challenge: 1});
        assert.deepEqual(tally(spendResults(roll, {}).outcomes), tally(roll.outcomes));
    });

    test('makes a conquest worth 2 successes', () => {
        // the conquest side joins the 2 double success sides
        const roll = spendResults(combine({proficiency: 1}), {conquests: true});
        assert.equal(chanceOf(roll, 1), 5 / 12);
        assert.equal(chanceOf(roll, 2), 3 / 12);
    });

    test('makes a calamity worth 2 failures', () => {
        // the calamity side joins the 2 double failure sides
        const roll = spendResults(combine({challenge: 1}), {calamities: true});
        assert.equal(chanceOf(roll, -1), 4 / 12);
        assert.equal(chanceOf(roll, -2), 3 / 12);
    });

    test('spends every conquest in the roll', () => {
        const roll = combine({proficiency: 2});
        const both = spendResults(roll, {conquests: true}).outcomes.filter(o => o.conquests === 2);
        assert.deepEqual(both, [{count: 1, successes: 4, advantage: 0, conquests: 2, calamities: 0}]);
    });

    test('spends only what it is told to', () => {
        const roll = combine({proficiency: 1, challenge: 1});
        const onBoth = options => spendResults(roll, options).outcomes.find(o => o.conquests && o.calamities).successes;
        assert.equal(onBoth({conquests: true}), 1);
        assert.equal(onBoth({calamities: true}), -1);
        assert.equal(onBoth({conquests: true, calamities: true}), 0);
    });

    test('leaves advantage and the original roll alone', () => {
        const roll = combine({proficiency: 1, ability: 1, challenge: 1});
        const before = tally(roll.outcomes);
        const spent = spendResults(roll, {conquests: true, calamities: true});
        assert.deepEqual(netChances(spent, 'advantage'), netChances(roll, 'advantage'));
        assert.deepEqual(tally(roll.outcomes), before);
    });
});

describe('addAdvantageOnSuccess', () => {
    // One success, one conquest that isn't a success until it's spent, and one failure
    const roll = {posibilityCount: 3, outcomes: [
        {count: 1, successes: 1, advantage: 0, conquests: 0, calamities: 0},
        {count: 1, successes: 0, advantage: 0, conquests: 1, calamities: 0},
        {count: 1, successes: -1, advantage: 0, conquests: 0, calamities: 0}
    ]};
    const getAdvantage = stats => stats.outcomes.map(outcome => outcome.advantage);

    test('only adds to outcomes that succeed', () => {
        assert.deepEqual(getAdvantage(addAdvantageOnSuccess(roll, 2)), [2, 0, 0]);
        assert.deepEqual(getAdvantage(addAdvantageOnSuccess(roll)), [0, 0, 0]);
    });

    test('counts a success from a spent conquest', () => {
        assert.deepEqual(getAdvantage(addAdvantageOnSuccess(spendResults(roll, {conquests: true}), 1)), [1, 1, 0]);
    });
});
