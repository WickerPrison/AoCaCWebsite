import {useState} from 'react';
import Field from './field';
import {races} from '../../../data/races';
import {talentTrees} from '../../../data/talentTrees';

const raceNames = races.map(race => race.Name);
const classNames = talentTrees.map(tree => tree.Name).sort();

// Who the character is. Name, race and the first class are saved.
export default function Identity({character, changeField}){
    // A character only has the field of the first class they chose
    const field = talentTrees.find(tree => tree.Name === character.class)?.Field;

    return (
        <section className="sheet identity" aria-label="Character">
            <Field label="Character Name" className="character-name" name="name" value={character.name} onChange={changeField} required/>
            <Field label="Player Name" className="player-name"/>
            <Field label="Race">
                <NameSelect name="race" value={character.race} names={raceNames} onChange={changeField}/>
            </Field>
            <div className="sheet-field">
                <span className="sheet-label">Field</span>
                <span className="field-text">{field || "–"}</span>
            </div>
            <Classes character={character} changeField={changeField}/>
        </section>
    );
}

// One line per class. Classes after the first are only kept on the page for now, not saved.
function Classes({character, changeField}){
    const [otherClasses, setOtherClasses] = useState([]);

    function changeOther(index, name){
        setOtherClasses(current => current.map((other, i) => i === index ? name : other));
    }

    return (
        <div className="character-classes">
            <button type="button" className="add-class" onClick={() => setOtherClasses(current => [...current, ""])}>+ Add Class</button>
            <Field label="Class">
                <NameSelect name="class" value={character.class} names={classNames} onChange={changeField}/>
            </Field>
            {otherClasses.map((name, index) => (
                <div key={index} className="other-class">
                    <NameSelect aria-label={`Class ${index + 2}`} value={name} names={classNames} onChange={evt => changeOther(index, evt.target.value)}/>
                    <button type="button" className="btn btn-quiet" aria-label={`Remove class ${index + 2}`} onClick={() => setOtherClasses(current => current.filter((_, i) => i !== index))}>✕</button>
                </div>
            ))}
        </div>
    );
}

function NameSelect({value, names, ...rest}){
    // Keeps a saved choice in the list even if the game data has renamed it since
    const options = !value || names.includes(value) ? names : [value, ...names];
    return (
        <select value={value} {...rest}>
            <option value="">Not chosen</option>
            {options.map(name => <option key={name}>{name}</option>)}
        </select>
    );
}
