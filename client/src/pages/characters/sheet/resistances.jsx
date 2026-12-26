import {useState} from 'react';
import Picker from '../../../components/checklist/picker';
import cleanResistances from './cleanResistances';
import ResWeakImm from '../../monsterBuilder/resWeakImm';
import '../../../components/formFields.css';

// The sheet shows what the character has. Edit opens the same options as the Monster Builder.
export default function Resistances({character, changeCharacter}){
    const [editing, setEditing] = useState(false);
    const {conditionImmunities, damageImmunities, customImmunities, resistWeakArray} = character;

    const immunities = [...damageImmunities, ...conditionImmunities, customImmunities.trim()].filter(Boolean);
    // Above 0 is a resistance and below 0 is a weakness
    const weakResist = cleanResistances(resistWeakArray);
    const resistances = weakResist.filter(({value}) => value > 0).map(({name, value}) => `${name} ${value}`);
    const weaknesses = weakResist.filter(({value}) => value < 0).map(({name, value}) => `${name} ${-value}`);

    return (
        <section className="sheet resistances" aria-label="Immunities, resistances and weaknesses">
            <dl>
                <Summary label="Immunities" entries={immunities}/>
                <Summary label="Resistances" entries={resistances}/>
                <Summary label="Weaknesses" entries={weaknesses}/>
            </dl>
            <button type="button" className="btn btn-quiet" aria-label="Edit immunities, resistances and weaknesses" onClick={() => setEditing(true)}>Edit</button>
            {editing ? (
                <Picker title="Resistances, Weaknesses, and Immunities" onClose={() => setEditing(false)}>
                    <div className="form-fields">
                        <ResWeakImm
                            conditionImmunities={conditionImmunities} setConditionImmunities={value => changeCharacter({conditionImmunities: value})}
                            damageImmunities={damageImmunities} setDamageImmunities={value => changeCharacter({damageImmunities: value})}
                            customImmunities={customImmunities} setCustomImmunities={value => changeCharacter({customImmunities: value})}
                            weakResist={resistWeakArray} setWeakResist={value => changeCharacter({resistWeakArray: value})}
                        />
                    </div>
                </Picker>
            ) : null}
        </section>
    );
}

function Summary({label, entries}){
    return (
        <div>
            <dt className="sheet-label">{label}</dt>
            <dd>{entries.join(", ") || "–"}</dd>
        </div>
    );
}
