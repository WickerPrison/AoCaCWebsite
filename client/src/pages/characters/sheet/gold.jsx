import {useState} from 'react';
import NumberInput from './numberInput';
import '../../../components/dieInput.css';

// The character's gold, and a second box to add an amount to it or subtract one
export default function Gold({character, changeCharacter}){
    // Only the gold is saved. The amount is null while its box is blank.
    const [values, setValues] = useState({amount: null});
    const {amount} = values;

    // The amount is cleared, so that pressing twice can't count it twice
    function changeGold(gold){
        changeCharacter({gold});
        setValues({amount: null});
    }

    return (
        <div className="stat gold">
            <span className="sheet-label">Gold</span>
            <div className="stat-numbers">
                <NumberInput name="gold" values={character} changeValues={changeCharacter} aria-label="Gold"/>
                <div className="stepper">
                    {/* Nobody can spend more than they have */}
                    <button type="button" aria-label="Subtract from gold" disabled={amount > character.gold} onClick={() => changeGold(character.gold - amount)}>−</button>
                    <NumberInput name="amount" optional values={values} changeValues={setValues} placeholder="Amount" aria-label="Amount to add or subtract"/>
                    <button type="button" aria-label="Add to gold" onClick={() => changeGold(character.gold + amount)}>+</button>
                </div>
            </div>
        </div>
    );
}
