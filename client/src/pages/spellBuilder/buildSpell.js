import { RollData } from "../../js/rollDice";

const Ranges ={
    ENGAGED: "ENGAGED",
    EXTENDED: "EXTENDED",
    SHORT: "SHORT",
    MEDIUM: "MEDIUM", 
    LONG: "LONG",
    EXTREME: "EXTREME"
}

const RangeValues={
    "ENGAGED": 0,
    "EXTENDED": 0,
    "SHORT": 1,
    "MEDIUM": 2, 
    "LONG": 3,
    "EXTREME": 4
}

const TargetTypes = {
    SINGLE: "SINGLE",
    MULTI: "MULTI",
    AREA: "AREA"
}

const modTypes = ["proficiency", "ability", "boost", "challenge", "difficulty", "penalty", "upgradeDifficulty", "upgradeAbility", "autoSuccess", "autoAdvantage"]

// A spell before anything is chosen. customMods has the dice it starts with.
function SpellData(customMods = new RollData()){
    this.range = Ranges.ENGAGED;
    this.targetType = TargetTypes.SINGLE;
    this.targetNum = 2;
    this.currentEffects = [];
    this.customMods = customMods;
}

// Casting costs 1 Stamina, and each node of Overexert costs 1 more
function getStaminaCost(spellData){
    const overexerts = spellData.currentEffects.filter(effect => effect.Name === "Overexert");
    return overexerts.reduce((cost, effect) => cost + Number(effect.nodes), 1);
}

function assembleDicePool(spellData){
    let pool = new RollData();
    // ranges
    pool.difficulty += Number(RangeValues[spellData.range]);

    // targeting types
    if(spellData.targetType == TargetTypes.MULTI){
        pool.difficulty += Number(spellData.targetNum);
    }
    else if(spellData.targetType == TargetTypes.AREA){
        pool.upgradeDifficulty += 3;
    }

    let double = false;
    // modifiers from spell effects
    for(let i = 0; i < spellData.currentEffects.length; i++){
        pool = applyNodes(pool, spellData, i);
        if(spellData.currentEffects[i].SpecialModifier == "double"){
            double = true;
        }
    }

    if(double){
        for(let i = 0; i < spellData.currentEffects.length; i++){
            if(spellData.currentEffects[i].Duration != "Instantaneous"){
                pool = applyNodes(pool, spellData, i);
            }
        }
    }
    
    // add custom modifiers
    for(let i = 0; i < modTypes.length; i++){
        pool[modTypes[i]] += Number(spellData.customMods[modTypes[i]]);
    }

    // apply upgrades
    for(var i = 0; i < pool.upgradeAbility;i++){
        if(pool.ability > 0){
            pool.ability--;
            pool.proficiency++;
        }
        else{
            pool.ability++;
        }
    }
    pool.upgradeAbility = 0;

    for(var i = 0; i < pool.upgradeDifficulty;i++){
        if(pool.difficulty > 0){
            pool.difficulty--;
            pool.challenge++;
        }
        else{
            pool.difficulty++;
        }
    }
    pool.upgradeDifficulty = 0;

    return pool;
}

function applyNodes(pool, spellData, i){
    pool.difficulty += Number(spellData.currentEffects[i].Difficulty) * spellData.currentEffects[i].nodes;
    pool.upgradeDifficulty += Number(spellData.currentEffects[i].Upgrades) * spellData.currentEffects[i].nodes;
    pool.penalty += Number(spellData.currentEffects[i].Penalty) * spellData.currentEffects[i].nodes;
    if(spellData.currentEffects[i].SpecialModifier != ""){
        pool = specialModifier(pool, spellData, i);
    }
    return pool;
}

function specialModifier(pool, spellData, i){
    switch(spellData.currentEffects[i].SpecialModifier){
        case "boost":
            pool.boost += Number(spellData.currentEffects[i].nodes);
            return pool;
        case "success":
            pool.autoSuccess += Number(spellData.currentEffects[i].nodes);
            return pool;
        case "upgradeAbility2":
            pool.upgradeAbility += 2 * Number(spellData.currentEffects[i].nodes);
            return pool;
        case "lock":
        case "languages":
            pool.difficulty += Number(spellData.currentEffects[i].special);
            return pool;
        case "enemyType":
            pool.penalty +=Number(spellData.currentEffects[i].special);
            return pool;
        case "unwillingTarget":
            pool.upgradeDifficulty += Number(spellData.currentEffects[i].special);
            return pool;
        default:
            return pool;
    }
}

export {SpellData, getStaminaCost, assembleDicePool, Ranges, TargetTypes}