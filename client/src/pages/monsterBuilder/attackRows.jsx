import {useState} from 'react';
import AttackDisplay from './attackDisplay';
import ModPicker from '../../components/modPicker';
import getModdedAttack from '../../js/moddedAttack';
import {getModsText, getSlots} from '../../js/weaponSlots';

// The attacks of a character, a monster or one of its parts, with buttons to change their mods and remove them.
// Each entry is {attack, mods}. getRollProps is only for characters, whose attacks can be rolled here.
export default function AttackRows({entries, setEntries, getRollProps = () => ({})}){
    // The place in the list of the weapon whose mods are being chosen
    const [modding, setModding] = useState(null);

    function setMods(mods){
        setEntries(entries.map((entry, index) => index === modding ? {...entry, mods} : entry));
    }

    function removeEntry(index){
        setEntries(entries.filter((_, i) => i !== index));
    }

    return (
        <>
            {entries.map((entry, index) => {
                // Only shown and rolled. The entry keeps the saved attack.
                const attack = getModdedAttack(entry);
                return (
                    <AttackDisplay
                        key={index}
                        attack={attack}
                        showToggle={false}
                        modsText={getModsText(entry)}
                        onEditMods={getSlots(attack).length > 0 ? () => setModding(index) : null}
                        onRemove={() => removeEntry(index)}
                        {...getRollProps(attack)}
                    />
                );
            })}
            {modding !== null ? <ModPicker entry={entries[modding]} setMods={setMods} onClose={() => setModding(null)}/> : null}
        </>
    );
}
