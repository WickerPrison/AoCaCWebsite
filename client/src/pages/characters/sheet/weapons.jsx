import {useState} from 'react';
import Picker from '../../../components/checklist/picker';
import AddAttacks from '../../monsterBuilder/addAttacks';
import AttackDisplay from '../../monsterBuilder/attackDisplay';
import EditAttack from '../../monsterBuilder/editAttack';
import useAttackFields from '../../monsterBuilder/useAttackFields';
import getAttackRoll from '../../../js/attackRoll';
import '../../../components/formFields.css';

// The attacks this character uses, picked from the database or created here
export default function Weapons({character, changeCharacter, openRoll}){
    const {attacks} = character;
    const [creating, setCreating] = useState(false);

    function setAttacks(attacks){
        changeCharacter({attacks});
    }

    function addCreated(attack){
        setAttacks([...attacks, attack]);
        setCreating(false);
    }

    return (
        <section className="sheet weapons">
            <h2 className="sheet-cap">Weapons</h2>
            {attacks.map(attack => (
                <AttackDisplay
                    key={attack._id}
                    attack={attack}
                    showToggle={false}
                    onRoll={() => openRoll(getAttackRoll(attack, character))}
                    attacker={character}
                />
            ))}
            <div className="weapon-actions">
                <AddAttacks attacks={attacks} setAttacks={setAttacks}/>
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
