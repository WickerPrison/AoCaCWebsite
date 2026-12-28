import './roll.css';
import { useEffect, useState, useRef } from 'react';
import { ResultData, RollData, rollDice, upgradeRoll } from '../js/rollDice';
import {addAttackRange, changeEncumbrance, changeRange, getRangeOptions} from '../js/attackRange';
import CheckField from './checkField';
import DieInput from './dieInput';
import RollResults from './rollResults';
import RollStats from './rollStats';

// stamina is what the attacker has left, and setStamina changes it. Without them, an attack or spell that costs Stamina has no box for it.
export default function Roll({roll, update, fixedCard=false, initStuff=null, stamina, setStamina}){
    let [results, setResults] = useState(new ResultData());
    let [d10val, setd10val] = useState('-');
    let [useForInit, setUseForInit] = useState(false);
    let [showStats, setShowStats] = useState(false);
    let [spendsStamina, setSpendsStamina] = useState(true);
    let [injuryRemoved, setInjuryRemoved] = useState(false);

    const canSpendStamina = setStamina && roll.staminaCost > 0;

    // The popup also closes with Escape, unless Escape is closing the stats that are open over it
    useEffect(() => {
        if(!fixedCard) return;
        const onKey = evt => { if(evt.key === "Escape" && !showStats) update.removeRoll(roll.index); };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    });

    function updateRoll(dieType, value){
        let temp = {...roll};
        temp[dieType] = value;
        update.updateRoll(temp);
    }

    function performRoll(){
        if(canSpendStamina && spendsStamina) setStamina(Math.max(0, stamina - roll.staminaCost));
        setResults(new ResultData());
        setTimeout(() => {
            let results = rollDice(roll);
            setResults(results);
            if(roll.injury && results.successes > 0){
                roll.injury.remove();
                setInjuryRemoved(true);
            }
            if(useForInit) addToInit(roll.monsterName, results.successes, results.advantage, results.conquests);
        }, 200)
    }

    function applyUpgrades(){
        let temp = {...roll};
        temp = upgradeRoll(temp);
        update.updateRoll(temp);
    }

    function clearRoll(){
        let temp = {...roll};
        temp = new RollData();
        temp.name = roll.name;
        temp.index = roll.index;
        temp.monsterName = roll.monsterName;
        temp.monsterId = roll.monsterId;
        temp.staminaCost = roll.staminaCost;
        temp.advOnSuccess = roll.advOnSuccess;
        temp.injury = roll.injury;
        // An attack goes back to the starting dice of its range, so that the dropdown and the dice still match
        if(roll.range) temp = addAttackRange(temp, roll.skill, roll.range, roll.encumbrance);
        update.updateRoll(temp);
    }

    function rolld10(){
        setd10val('-');
        setTimeout(() => {
            var randInt = Math.floor(Math.random() * 10) + 1;
            setd10val(randInt);
        }, 200)
    }

    const toggleInit = (evt) => {
        evt.preventDefault();
        setUseForInit(!useForInit);
    }


    const addToInit = (name, success, advantage, conquests) => {
        let newData = new initStuff.initData;
        newData.name = name;
        newData.successes = success;
        newData.advantage = advantage;
        newData.conquests = conquests;
        let temp = initStuff.initEntries.slice();
        temp.push(newData);
        initStuff.setInitEntries(temp);
        setUseForInit(false);
    };

    return (
        <>
        {fixedCard ? <div className="roll-backdrop" onClick={() => update.removeRoll(roll.index)}></div> : null}
        <section id="dice-roller" className={`sheet roll-box ${fixedCard ? "roll-popup" : ""}`}>
            <div className="sheet-cap">
                <input className="roll-title" type="text" aria-label="Name of this roll" value={roll.name} onChange={e => update.updateName(roll.index, e.target.value)}/>
                <button className="close-button" aria-label="Remove this roll" onClick={e => update.removeRoll(roll.index)}>✕</button>
            </div>
            {/* Only attack rolls have a range */}
            {roll.range ? (
                <label className="roll-range">
                    <span>Range</span>
                    <select value={roll.range} onChange={evt => update.updateRoll(changeRange(roll, evt.target.value))}>
                        {getRangeOptions(roll.skill).map(([range, label]) => <option key={range} value={range}>{label}</option>)}
                    </select>
                </label>
            ) : null}
            {/* Only Unwieldy attacks have an encumbrance */}
            {roll.encumbrance !== undefined ? (
                <div className="roll-range">
                    <DieInput label="Encumbrance" value={roll.encumbrance} onChange={value => update.updateRoll(changeEncumbrance(roll, value))}/>
                    <span>Unwieldy: Disorient {Number(roll.encumbrance)} on a hit</span>
                </div>
            ) : null}
            {/* Only attacks with a mod for it */}
            {roll.advOnSuccess > 0 ? (
                <div className="roll-range">
                    <span>+{roll.advOnSuccess} automatic Advantage if the attack succeeds</span>
                </div>
            ) : null}
            {/* Only checks to remove a critical injury */}
            {roll.injury ? (
                <div className="roll-range" role="status">
                    {injuryRemoved ? <b>{roll.injury.name} is removed</b> : <span>{roll.injury.name} is removed if this check succeeds</span>}
                </div>
            ) : null}
            {canSpendStamina ? (
                <div className="roll-range">
                    <CheckField label={`Spend ${roll.staminaCost} Stamina when I roll (${stamina} left)`} checked={spendsStamina} onChange={() => setSpendsStamina(!spendsStamina)}/>
                </div>
            ) : null}
            <div className="input-box">
                <div className="input-column">
                    <DieInput label="Proficiency" picture="ProficiencyBlank" className="proficiency" value={roll.proficiency} onChange={value => updateRoll("proficiency", value)}/>
                    <DieInput label="Ability" picture="AbilityBlank" className="ability" value={roll.ability} onChange={value => updateRoll("ability", value)}/>
                    <DieInput label="Boost" picture="BoostBlank" className="boost" value={roll.boost} onChange={value => updateRoll("boost", value)}/>
                    <DieInput label="Upgrade Ability" className="upgrade-abil" value={roll.upgradeAbility} onChange={value => updateRoll("upgradeAbility", value)}/>
                </div>
                <div className="input-column">
                    <DieInput label="Challenge" picture="ChallengeBlank" className="challenge" value={roll.challenge} onChange={value => updateRoll("challenge", value)}/>
                    <DieInput label="Difficulty" picture="DifficultyBlank" className="difficulty" value={roll.difficulty} onChange={value => updateRoll("difficulty", value)}/>
                    <DieInput label="Penalty" picture="PenaltyBlank" className="penalty" value={roll.penalty} onChange={value => updateRoll("penalty", value)}/>
                    <DieInput label="Upgrade Difficulty" className="upgrade-diff" value={roll.upgradeDifficulty} onChange={value => updateRoll("upgradeDifficulty", value)}/>
                </div>
                <div className="input-column plain">
                    <DieInput label="Automatic Successes" className="auto-success" min={null} value={roll.autoSuccess} onChange={value => updateRoll("autoSuccess", value)}/>
                    <DieInput label="Automatic Advantage" className="auto-advantage" min={null} value={roll.autoAdvantage} onChange={value => updateRoll("autoAdvantage", value)}/>
                    <div className="die-input">
                        <span>Roll d10</span>
                        <button className="small-button d10-button" onClick={rolld10}>{d10val}</button>
                    </div>
                    {initStuff != null
                    ? <div className="die-input">
                        <span>Use for Initiative</span>
                        <button className={`checkbox ${useForInit ? "show-check" : ""}`} aria-label="Use for Initiative" aria-pressed={useForInit} onClick={evt => toggleInit(evt)}>{"✔"}</button>
                    </div>
                    : null}
                </div>
            </div>
            <div className="button-box">
                <button className="btn btn-quiet clear" onClick={clearRoll}>Clear</button>
                <button className="btn btn-quiet apply-upgrades" onClick={applyUpgrades}>Apply Upgrades</button>
                <button className="btn btn-quiet view-stats" onClick={() => setShowStats(true)}>View Stats</button>
                <button className="btn btn-main roll-dice" onClick={performRoll}>Roll Dice</button>
            </div>
            <RollResults results={results}/>
            {showStats ? <RollStats roll={roll} onClose={() => setShowStats(false)}/> : null}
        </section>
        </>
    )
}
