import {useState} from 'react';
import NumberInput from './numberInput';
import '../../../components/dieInput.css';

// The character's gold, and a second box to add an amount to it or subtract one
export default function Gold(){
    // amount is null while its box is blank
    const [values, setValues] = useState({gold: 0, amount: null});

    // changes holds only the numbers that change, such as {gold: 10}
    function changeValues(changes){
        setValues(current => ({...current, ...changes}));
    }

    // The amount is cleared, so that pressing twice can't count it twice
    function subtract(){
        changeValues({gold: values.gold - values.amount, amount: null});
    }

    function add(){
        changeValues({gold: values.gold + values.amount, amount: null});
    }

    return (
        <div className="stat gold">
            <span className="sheet-label">Gold</span>
            <div className="stat-numbers">
                <NumberInput name="gold" values={values} changeValues={changeValues} aria-label="Gold"/>
                <div className="stepper">
                    {/* Nobody can spend more than they have */}
                    <button type="button" aria-label="Subtract from gold" disabled={values.amount > values.gold} onClick={subtract}>−</button>
                    <NumberInput name="amount" optional values={values} changeValues={changeValues} placeholder="Amount" aria-label="Amount to add or subtract"/>
                    <button type="button" aria-label="Add to gold" onClick={add}>+</button>
                </div>
            </div>
        </div>
    );
}
