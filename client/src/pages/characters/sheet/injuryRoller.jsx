import {useState} from 'react';
import Picker from '../../../components/checklist/picker';
import {getCrit, getCritRange, rollD100} from '../../../js/critRoll';

// A popup that rolls on the Critical Injuries table. The injury is only added when the player accepts it.
export default function InjuryRoller({injuryCount, permanentModifier, addInjury, onClose}){
    // Rolled once, when the popup opens
    const [roll] = useState(rollD100);
    // Each injury the character already has adds 10
    const injuryModifier = 10 * injuryCount;
    // Starts at the character's Permanent Modifiers. The player can change it, such as for a Vicious weapon.
    const [modifier, setModifier] = useState(permanentModifier);
    // By the rules for Durable, the result is never below 1
    const total = Math.max(1, roll + injuryModifier + Number(modifier));
    const injury = getCrit(total);

    function accept(){
        addInjury(injury.Name);
        onClose();
    }

    return (
        <Picker title="Roll New Injury" onClose={onClose} actions={<button type="button" className="btn btn-main" onClick={accept}>Accept</button>}>
            <div className="injury-roll">
                <div className="injury-sum">
                    <div><span className="sheet-label">Roll</span><b>{roll}</b></div>
                    <span aria-hidden="true">+</span>
                    <div><span className="sheet-label">Injuries</span><b>{injuryModifier}</b></div>
                    <span aria-hidden="true">+</span>
                    <label><span className="sheet-label">Modifier</span><input type="number" step="10" value={modifier} onChange={evt => setModifier(evt.target.value)}/></label>
                    <span aria-hidden="true">=</span>
                    <div><span className="sheet-label">Total</span><b>{total}</b></div>
                </div>
                <div role="status">
                    <h3>{injury.Name} ({getCritRange(injury)})</h3>
                    <p className="sheet-label">Severity {injury.Severity || "–"}</p>
                    <p>{injury.Effect.trim()}</p>
                </div>
            </div>
        </Picker>
    );
}
