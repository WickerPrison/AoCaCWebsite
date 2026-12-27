import './rollResults.css';
import ResultDie from './resultDie';
import RollerResult from './rollerResult';
import {getAutoLabels} from '../js/rollDice';

// Such as "+3 Automatic Successes" or "+2 Automatic Failures", so that the dice and the totals add up. Nothing when there are none.
function AutoResult({amount, label}){
    if(!amount) return null;
    return <p><b>+{Math.abs(amount)}</b> {label}</p>;
}

// The rolled dice on a dark strip, with their totals underneath
export default function RollResults({results}){
    const autoLabels = getAutoLabels(results);

    return (
        <>
            <div className="results-holder">
                {results.resultDice.length > 0
                ? results.resultDice.map((output, index) => <ResultDie squareDie={output.squareDie} dieName={output.dieName} key={index}/>)
                : <p>Results</p>}
                <AutoResult amount={results.autoSuccess} label={autoLabels.success}/>
                <AutoResult amount={results.autoAdvantage} label={autoLabels.advantage}/>
            </div>
            <div className="output-box">
                <RollerResult result={results.conquests} label="Conquests" picture="ProficiencyConquest"/>
                <RollerResult result={results.calamities} label="Calamities" picture="ChallengeCalamity"/>
                <RollerResult result={results.successes} label="Successes" picture="AbilitySuc"/>
                <RollerResult result={results.advantage} label="Advantage" picture="BoostAdv"/>
            </div>
        </>
    )
}
