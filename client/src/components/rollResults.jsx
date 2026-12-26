import './rollResults.css';
import ResultDie from './resultDie';
import RollerResult from './rollerResult';

// The rolled dice on a dark strip, with their totals underneath
export default function RollResults({results}){
    return (
        <>
            <div className="results-holder">
                {results.resultDice.length > 0
                ? results.resultDice.map((output, index) => <ResultDie squareDie={output.squareDie} dieName={output.dieName} key={index}/>)
                : <p>Results</p>}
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
