import {useState} from 'react';
import Picker from '../../../components/checklist/picker';
import AddAttacks from '../../monsterBuilder/addAttacks';
import AttackRows from '../../monsterBuilder/attackRows';
import EditAttack from '../../monsterBuilder/editAttack';
import useAttackFields from '../../monsterBuilder/useAttackFields';
import getAttackRoll from '../../../js/attackRoll';
import {addEntries} from '../../../js/attackEntries';
import '../../../components/formFields.css';

// The attacks this character uses, picked from the database or created here
export default function Weapons({character, changeCharacter, openRoll}){
    // Entries with an attack and its mods
    const entries = character.attacks;
    const [creating, setCreating] = useState(false);

    function setEntries(attacks){
        changeCharacter({attacks});
    }

    function getRollProps(attack){
        return {onRoll: () => openRoll(getAttackRoll(attack, character)), attacker: character};
    }

    function addCreated(attack){
        setEntries(addEntries(entries, [attack]));
        setCreating(false);
    }

    return (
        <section className="sheet weapons">
            <h2 className="sheet-cap">Weapons</h2>
            <AttackRows entries={entries} setEntries={setEntries} getRollProps={getRollProps}/>
            <div className="weapon-actions">
                <AddAttacks onAdd={attacks => setEntries(addEntries(entries, attacks))}/>
                <button type="button" className="btn btn-quiet" onClick={() => setCreating(true)}>Create Custom Attack</button>
            </div>
            {creating ? <NewAttack onCreated={addCreated} onClose={() => setCreating(false)}/> : null}
        </section>
    );
}

// The Monster Builder's attack form in a popup. Attacks created here are always private.
function NewAttack({onCreated, onClose}){
    const {getStates, createAttack} = useAttackFields(false);

    return (
        <Picker title="New Attack" onClose={onClose} actions={<button type="button" className="btn btn-main" onClick={evt => createAttack(evt, onCreated)}>Create and Add</button>}>
            <div className="form-fields">
                <EditAttack getStates={getStates} privateOnly/>
            </div>
        </Picker>
    );
}
