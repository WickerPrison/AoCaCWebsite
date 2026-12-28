import {useState} from 'react';
import Field from './field';
import InjuryRoller from './injuryRoller';
import LongText from './longText';
import NumberInput from './numberInput';
import RowList from './rowList';
import useRollPopup from './useRollPopup';
import {criticalInjuries} from '../../../data/criticalInjuries';
import {getCritRange} from '../../../js/critRoll';
import getInjuryCheck from '../../../js/injuryCheck';

const injuryOptions = criticalInjuries.map(injury => ({name: injury.Name, label: `${injury.Name} (${getCritRange(injury)})`}));

// Only the name is kept, because the severity and effects always come from the table
const blankInjury = {name: ""};
const blankCondition = {duration: "", description: ""};

// The rest of the injury with that name, from the table on the Critical Injuries page.
// It's "–" while no injury is picked, and Death has no severity.
function getInjury(name){
    const entry = criticalInjuries.find(injury => injury.Name === name);
    return {severity: entry?.Severity || "–", effects: entry?.Effect.trim() ?? "–"};
}

// Keeps a saved injury in the dropdown even if the table has renamed it since
function getOptions(name){
    return !name || injuryOptions.some(option => option.name === name) ? injuryOptions : [{name, label: name}, ...injuryOptions];
}

// The button that rolls to remove the injury. Without a number, as for Death, there is nothing to roll against.
function Severity({name, onRoll}){
    const {severity} = getInjury(name);
    if(severity === "–") return <Field label="Severity"><output className="injury-severity">{severity}</output></Field>;

    return (
        <div className="sheet-field">
            <span className="sheet-label">Severity</span>
            <button type="button" className="btn btn-quiet injury-severity" title="Roll Resilience to remove this injury" aria-label={`Severity ${severity}: roll Resilience to remove ${name}`} onClick={onRoll}>{severity}</button>
        </div>
    );
}

// What is wrong with the character at the moment. Everything here is saved.
export default function Conditions({character, changeCharacter}){
    const [rolling, setRolling] = useState(false);
    const {openRoll, rollPopup} = useRollPopup(character, changeCharacter);
    // The character has only the names of the injuries, such as ["Crippled"]
    const injuries = character.criticalInjuries.map(name => ({name}));
    // A line where no injury was picked yet doesn't count
    const injuryCount = character.criticalInjuries.filter(Boolean).length;
    // An empty list shows one blank line to fill in
    const conditions = character.conditions.length > 0 ? character.conditions : [blankCondition];

    function setInjuries(rows){
        changeCharacter({criticalInjuries: rows.map(({name}) => name)});
    }

    function addInjury(name){
        changeCharacter({criticalInjuries: [...character.criticalInjuries, name]});
    }

    // Opens the check to get rid of an injury. index is its place in the list, because a character can have the same injury twice.
    function rollInjuryCheck(name, index){
        const otherInjuries = character.criticalInjuries.filter((_, i) => i !== index);
        const remove = () => changeCharacter({criticalInjuries: otherInjuries});
        openRoll({...getInjuryCheck(getInjury(name).severity, character), injury: {name, remove}});
    }

    function setConditions(rows){
        changeCharacter({conditions: rows});
    }

    const injuryActions = (
        <>
            <button type="button" className="btn btn-quiet" onClick={() => setRolling(true)}>Roll New Injury</button>
            <label className="permanent-modifier">
                <span className="sheet-label">Permanent Modifiers</span>
                <NumberInput name="permanentInjuryModifier" allowNegative step="10" values={character} changeValues={changeCharacter}/>
            </label>
        </>
    );

    return (
        <div className="conditions">
            <RowList title="Critical Injuries" headings={["Name", "Severity", "Effects"]} rowName="Injury" className="injury-list" rows={injuries} setRows={setInjuries} blankRow={blankInjury} actions={injuryActions}>
                {(injury, changeInjury, index) => (
                    <>
                        <Field label="Name">
                            <select value={injury.name} onChange={evt => changeInjury({name: evt.target.value})}>
                                <option value=""></option>
                                {getOptions(injury.name).map(({name, label}) => <option key={name} value={name}>{label}</option>)}
                            </select>
                        </Field>
                        <Severity name={injury.name} onRoll={() => rollInjuryCheck(injury.name, index)}/>
                        {/* The key makes a newly picked injury start out collapsed */}
                        <LongText key={injury.name} label="Effects" className="injury-effects" text={getInjury(injury.name).effects}/>
                    </>
                )}
            </RowList>
            <RowList title="Conditions, Diseases, and Exhaustion" headings={["Duration", "Description"]} rowName="Condition" className="condition-list" rows={conditions} setRows={setConditions} blankRow={blankCondition}>
                {(condition, changeCondition) => (
                    <>
                        <Field label="Duration" value={condition.duration} onChange={evt => changeCondition({duration: evt.target.value})}/>
                        <Field label="Description">
                            <textarea className="large-text-input" rows="1" value={condition.description} onChange={evt => changeCondition({description: evt.target.value})}/>
                        </Field>
                    </>
                )}
            </RowList>
            {rolling ? <InjuryRoller injuryCount={injuryCount} permanentModifier={character.permanentInjuryModifier} addInjury={addInjury} onClose={() => setRolling(false)}/> : null}
            {rollPopup}
        </div>
    );
}
