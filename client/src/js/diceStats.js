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

export {DieDistribution, DiceDistribution, proficiencyStats, abilityStats, boostStats, challengeStats, difficultyStats, penaltyStats}
