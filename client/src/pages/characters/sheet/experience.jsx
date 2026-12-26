import NumberInput from './numberInput';
import '../../../components/dieInput.css';

// Experience is given out and spent in fives
const step = 5;

// The experience the player can still spend, and all that the character ever earned (xp)
export default function Experience({character, changeCharacter}){
    const {availableXp, xp} = character;

    function stepAvailable(change){
        changeCharacter({availableXp: Math.max(0, availableXp + change)});
    }

    // Newly earned experience can also be spent, so both numbers change together
    function stepTotal(change){
        changeCharacter({
            availableXp: Math.max(0, availableXp + change),
            xp: Math.max(0, xp + change)
        });
    }

    return (
        <>
            <Stepper label="Available Experience" name="availableXp" values={character} changeValues={changeCharacter} onStep={stepAvailable}/>
            <Stepper label="Total Earned Experience" name="xp" values={character} changeValues={changeCharacter} onStep={stepTotal}/>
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
