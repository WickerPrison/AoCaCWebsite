import './rollStats.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addAdvantageOnSuccess, chanceOfAtLeastOne, countDice, listDice, netChances, rollStats, spendResults } from '../js/diceStats';
import CheckField from './checkField';
import Picker from './checklist/picker';
import ResultDie from './resultDie';
import RollerResult from './rollerResult';

// Bigger pools take the browser too long to work out
const MAX_DICE = 30;

const CHARTS = [
    {type: "successes", title: "Net Successes"},
    {type: "advantage", title: "Net Advantage"}
];

// Nothing has been rolled yet, so each die shows its blank face
const DICE = {
    proficiency: {dieName: "ProficiencyBlank"},
    ability: {dieName: "AbilityBlank"},
    boost: {dieName: "BoostBlank", squareDie: true},
    challenge: {dieName: "ChallengeBlank"},
    difficulty: {dieName: "DifficultyBlank"},
    penalty: {dieName: "PenaltyBlank", squareDie: true}
};

function formatChance(chance){
    if(chance == 0) return "0%";
    if(chance < .001) return "<0.1%";
    if(chance >= .995 && chance < 1 - 1e-9) return ">99%";
    return `${(chance * 100).toFixed(chance < .0995 ? 1 : 0)}%`;
}

// A box over the page with the chance of a success, conquest and calamity, and a bar for the chance of each net total
export default function RollStats({roll, onClose}){
    const [chart, setChart] = useState(CHARTS[0]);
    const [spendConquests, setSpendConquests] = useState(false);
    const [spendCalamities, setSpendCalamities] = useState(false);
    const bars = useRef(null);

    const diceCount = useMemo(() => countDice(roll), [roll]);
    const rolled = useMemo(() => {
        return diceCount > 0 && diceCount <= MAX_DICE ? rollStats(roll) : null;
    }, [roll, diceCount]);
    const stats = rolled
        ? addAdvantageOnSuccess(spendResults(rolled, {conquests: spendConquests, calamities: spendCalamities}), roll.advOnSuccess)
        : null;

    const chances = stats ? netChances(stats, chart.type) : [];
    const highest = Math.max(...chances.map(({chance}) => chance));

    // A chart too wide for the screen starts at its middle, where the likely results are
    useEffect(() => {
        if(bars.current) bars.current.scrollLeft = (bars.current.scrollWidth - bars.current.clientWidth) / 2;
    }, [chart]);

    return (
        <Picker title={`${roll.name || "Roll"}: Stats`} onClose={onClose}>
            <div className="roll-stats">
                {diceCount == 0 ? <p>Add some dice to this roll to see its stats.</p> : null}
                {diceCount > MAX_DICE ? <p>This roll has too many dice to chart. Use {MAX_DICE} or fewer.</p> : null}
                {stats
                ? <>
                    <div className="output-box stats-summary">
                        <RollerResult result={formatChance(chanceOfAtLeastOne(stats, "successes"))} label="Success" picture="AbilitySuc"/>
                        <RollerResult result={formatChance(chanceOfAtLeastOne(stats, "conquests"))} label="Conquest" picture="ProficiencyConquest"/>
                        <RollerResult result={formatChance(chanceOfAtLeastOne(stats, "calamities"))} label="Calamity" picture="ChallengeCalamity"/>
                    </div>
                    <div className="stats-options">
                        <CheckField label="Count conquests as successes" checked={spendConquests} onChange={() => setSpendConquests(!spendConquests)}/>
                        <CheckField label="Count calamities as failures" checked={spendCalamities} onChange={() => setSpendCalamities(!spendCalamities)}/>
                    </div>
                    <div className="stats-switch">
                        {CHARTS.map(option => <button type="button" key={option.type} aria-pressed={option == chart} onClick={() => setChart(option)}>{option.title}</button>)}
                    </div>
                    <ul className="stats-chart" aria-label={`Chance of each total: ${chart.title}`} ref={bars}>
                        {chances.map(({total, chance}) => <li key={total}>
                            <span className="stats-chance">{formatChance(chance)}</span>
                            <span className="stats-bar" style={{"--share": chance / highest}}></span>
                            <span className="stats-total">{String(total).replace("-", "−")}</span>
                        </li>)}
                    </ul>
                    <div className="results-holder stats-dice">
                        {listDice(roll).map((name, index) => <ResultDie {...DICE[name]} key={index}/>)}
                    </div>
                </>
                : null}
            </div>
        </Picker>
    )
}
