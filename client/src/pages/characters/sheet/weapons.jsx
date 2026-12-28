import {useState} from 'react';
import Picker from '../../../components/checklist/picker';
import ModPicker from '../../../components/modPicker';
import AddAttacks from '../../monsterBuilder/addAttacks';
import AttackDisplay from '../../monsterBuilder/attackDisplay';
import EditAttack from '../../monsterBuilder/editAttack';
import useAttackFields from '../../monsterBuilder/useAttackFields';
import getAttackRoll from '../../../js/attackRoll';
import {addEntries} from '../../../js/attackEntries';
import {getModsText, getSlots} from '../../../js/weaponSlots';
import '../../../components/formFields.css';

// The attacks this character uses, picked from the database or created here
export default function Weapons({character, changeCharacter, openRoll}){
    // Entries with an attack and its mods
    const entries = character.attacks;
    const [creating, setCreating] = useState(false);
    // The place in the list of the weapon whose mods are being chosen
    const [modding, setModding] = useState(null);

    function setEntries(attacks){
        changeCharacter({attacks});
    }

    function setMods(mods){
        setEntries(entries.map((entry, index) => index === modding ? {...entry, mods} : entry));
    }

    function removeWeapon(index){
        setEntries(entries.filter((_, i) => i !== index));
    }

    function addCreated(attack){
        setEntries(addEntries(entries, [attack]));
        setCreating(false);
    }

    return (
        <section className="sheet weapons">
            <h2 className="sheet-cap">Weapons</h2>
            {entries.map((entry, index) => (
                <AttackDisplay
                    key={index}
                    attack={entry.attack}
                    showToggle={false}
                    onRoll={() => openRoll(getAttackRoll(entry.attack, character))}
                    attacker={character}
                    modsText={getModsText(entry)}
                    onEditMods={getSlots(entry.attack).length > 0 ? () => setModding(index) : null}
                    onRemove={() => removeWeapon(index)}
                />
            ))}
            <div className="weapon-actions">
                <AddAttacks onAdd={attacks => setEntries(addEntries(entries, attacks))}/>
                <button type="button" className="btn btn-quiet" onClick={() => setCreating(true)}>Create Custom Attack</button>
            </div>
            {modding !== null ? <ModPicker entry={entries[modding]} setMods={setMods} onClose={() => setModding(null)}/> : null}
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
