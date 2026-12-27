import '../../encounterBuilder/damagePopup.css';
import {useEffect, useId, useRef, useState} from 'react';
import Picker from '../../../components/checklist/picker';
import CheckField from '../../../components/checkField';
import {heal} from '../../../js/healing';

// A box over the page for one healing. It looks like the Take Damage box and shares its styles.
export default function HealPopup({character, changeCharacter, onClose}){
    const {hp, maxHp, healingResistance} = character;
    const [amount, setAmount] = useState("");
    const [ignoreResistance, setIgnoreResistance] = useState(false);
    const [increaseResistance, setIncreaseResistance] = useState(true);
    const amountInput = useRef(null);
    const formId = useId();

    // The box opens with its X focused, but the amount is what gets typed first
    useEffect(() => amountInput.current.focus(), []);

    const {resistance, healing, hpAfter, resistanceAfter} = heal(amount, character, {ignoreResistance, increaseResistance});

    function submit(evt){
        evt.preventDefault();
        changeCharacter({hp: hpAfter, healingResistance: resistanceAfter});
        onClose();
    }

    return (
        <Picker title="Heal" onClose={onClose} actions={<button type="submit" form={formId} className="btn btn-main">Submit</button>}>
            <form className="damage-form" id={formId} onSubmit={submit}>
                <div className="damage-options">
                    <label className="damage-field">Healing
                        <input ref={amountInput} type="number" min={1} required value={amount} onChange={evt => setAmount(evt.target.value)}/>
                    </label>
                    <div className="damage-checks">
                        <CheckField label="Ignore Healing Resistance" checked={ignoreResistance} onChange={() => setIgnoreResistance(!ignoreResistance)}/>
                        <CheckField label="Increase Healing Resistance" checked={increaseResistance} onChange={() => setIncreaseResistance(!increaseResistance)}/>
                    </div>
                </div>

                <div className="damage-preview" aria-live="polite">
                    {Number(amount) > 0
                    ? <>
                        <div>Healing: {amount}{resistance > 0 ? ` − ${resistance} Healing Resistance = ${healing}` : ""}</div>
                        <strong>{`HP\u00a0${hp}\u00a0→\u00a0${hpAfter}`}{hp + healing > maxHp ? ` (the maximum is ${maxHp})` : ""}</strong>
                        {increaseResistance ? <strong>{`Healing Resistance\u00a0${healingResistance}\u00a0→\u00a0${resistanceAfter}`}</strong> : null}
                    </>
                    : `HP ${hp} of ${maxHp}, Healing Resistance ${healingResistance}. Enter the healing to see what it does.`}
                </div>
            </form>
        </Picker>
    );
}
