import Field from './field';
import {races} from '../../../data/races';
import {talentTrees} from '../../../data/talentTrees';

const raceNames = races.map(race => race.Name);
const classNames = talentTrees.map(tree => tree.Name).sort();

// Who the character is. Everything here is saved.
export default function Identity({character, changeField, changeCharacter}){
    // A character only has the field of the first class they chose, so the two change together
    function changeClasses(classes){
        const firstClass = classes.find(Boolean);
        const field = talentTrees.find(tree => tree.Name === firstClass)?.Field ?? "";
        changeCharacter({classes, field});
    }

    return (
        <section className="sheet identity" aria-label="Character">
            <Field label="Character Name" className="character-name" name="name" value={character.name} onChange={changeField} required/>
            <Field label="Player Name" className="player-name" name="playerName" value={character.playerName} onChange={changeField}/>
            <Field label="Race">
                <NameSelect name="race" value={character.race} names={raceNames} onChange={changeField}/>
            </Field>
            <div className="sheet-field">
                <span className="sheet-label">Field</span>
                <span className="field-text">{character.field || "–"}</span>
            </div>
            <Classes classes={character.classes} changeClasses={changeClasses}/>
        </section>
    );
}

// One line per class. There is always a first line, even before a class is chosen.
function Classes({classes, changeClasses}){
    const [firstClass = "", ...otherClasses] = classes;

    function changeOther(index, name){
        changeClasses([firstClass, ...otherClasses.map((other, i) => i === index ? name : other)]);
    }

    function removeOther(index){
        changeClasses([firstClass, ...otherClasses.filter((_, i) => i !== index)]);
    }

    return (
        <div className="character-classes">
            <button type="button" className="add-class" onClick={() => changeClasses([firstClass, ...otherClasses, ""])}>+ Add Class</button>
            <Field label="Class">
                <NameSelect value={firstClass} names={classNames} onChange={evt => changeClasses([evt.target.value, ...otherClasses])}/>
            </Field>
            {otherClasses.map((name, index) => (
                <div key={index} className="other-class">
                    <NameSelect aria-label={`Class ${index + 2}`} value={name} names={classNames} onChange={evt => changeOther(index, evt.target.value)}/>
                    <button type="button" className="btn btn-quiet" aria-label={`Remove class ${index + 2}`} onClick={() => removeOther(index)}>✕</button>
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
