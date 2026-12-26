import Field from './field';
import LongText from './longText';
import RowList from './rowList';
import {criticalInjuries} from '../../../data/criticalInjuries';

const injuryNames = criticalInjuries.map(injury => injury.Name);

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
    return !name || injuryNames.includes(name) ? injuryNames : [name, ...injuryNames];
}

// What is wrong with the character at the moment. Everything here is saved.
export default function Conditions({character, changeCharacter}){
    // The character has only the names of the injuries, such as ["Crippled"]
    const savedInjuries = character.criticalInjuries.map(name => ({name}));
    // An empty list shows one blank line to fill in
    const injuries = savedInjuries.length > 0 ? savedInjuries : [blankInjury];
    const conditions = character.conditions.length > 0 ? character.conditions : [blankCondition];

    function setInjuries(rows){
        changeCharacter({criticalInjuries: rows.map(({name}) => name)});
    }

    function setConditions(rows){
        changeCharacter({conditions: rows});
    }

    return (
        <div className="conditions">
            <RowList title="Critical Injuries" headings={["Name", "Severity", "Effects"]} rowName="Injury" className="injury-list" rows={injuries} setRows={setInjuries} blankRow={blankInjury}>
                {(injury, changeInjury) => (
                    <>
                        <Field label="Name">
                            <select value={injury.name} onChange={evt => changeInjury({name: evt.target.value})}>
                                <option value=""></option>
                                {getOptions(injury.name).map(name => <option key={name}>{name}</option>)}
                            </select>
                        </Field>
                        <Field label="Severity"><output className="injury-severity">{getInjury(injury.name).severity}</output></Field>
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
        </div>
    );
}
