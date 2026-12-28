import Picker from './checklist/picker';
import {changeMod, getMod, getModOptions, getModdedName, getSlots} from '../js/weaponSlots';
import './formFields.css';

// A popup with a dropdown for each part of a weapon, and one for its masterwork mod. entry is {attack, mods}.
export default function ModPicker({entry, setMods, onClose}){
    const {attack, mods} = entry;

    return (
        <Picker title={`${getModdedName(entry)} Mods`} onClose={onClose}>
            <div className="form-fields">
                {getSlots(attack).map(slot => (
                    <ModField
                        key={slot}
                        label={slot}
                        options={getModOptions(attack, slot)}
                        value={getMod(mods, slot)}
                        onChange={mod => setMods(changeMod(mods, slot, mod))}
                    />
                ))}
            </div>
        </Picker>
    );
}

function ModField({label, options, value, onChange}){
    // A mod that is no longer in the spreadsheet stays in the list while it's chosen
    const isMissing = value && !options.some(option => option.value === value);

    return (
        <label className="field">
            <span>{label}</span>
            <select value={value} onChange={evt => onChange(evt.target.value)}>
                <option value="">None</option>
                {isMissing ? <option value={value}>{value}</option> : null}
                {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
        </label>
    );
}
