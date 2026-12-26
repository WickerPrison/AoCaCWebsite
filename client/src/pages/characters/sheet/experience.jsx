import {useState} from 'react';
import NumberInput from './numberInput';
import '../../../components/dieInput.css';

// Experience is given out and spent in fives
const step = 5;

// The experience the player can still spend, and all that the character ever earned
export default function Experience(){
    const [xp, setXp] = useState({availableXp: 0, totalXp: 0});

    // changes holds only the numbers that change, such as {availableXp: 10}
    function changeXp(changes){
        setXp(current => ({...current, ...changes}));
    }

    function stepAvailable(change){
        changeXp({availableXp: Math.max(0, xp.availableXp + change)});
    }

    // Newly earned experience can also be spent, so both numbers change together
    function stepTotal(change){
        changeXp({
            availableXp: Math.max(0, xp.availableXp + change),
            totalXp: Math.max(0, xp.totalXp + change)
        });
    }

    return (
        <>
            <Stepper label="Available Experience" name="availableXp" values={xp} changeValues={changeXp} onStep={stepAvailable}/>
            <Stepper label="Total Earned Experience" name="totalXp" values={xp} changeValues={changeXp} onStep={stepTotal}/>
        </>
    );
}

// A number with - and + buttons. Typing in the box changes only that number.
function Stepper({label, name, values, changeValues, onStep}){
    return (
        <div className="stat">
            <span className="sheet-label">{label}</span>
            <div className="stepper">
                <button type="button" aria-label={`${step} less ${label}`} onClick={() => onStep(-step)}>−</button>
                <NumberInput name={name} values={values} changeValues={changeValues} aria-label={label}/>
                <button type="button" aria-label={`${step} more ${label}`} onClick={() => onStep(step)}>+</button>
            </div>
        </div>
    );
}
