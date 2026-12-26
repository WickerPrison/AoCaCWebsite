import './dieInput.css';
import { useId } from 'react';

// A number field with the die it stands for, and buttons to step it up and down
export default function DieInput({label, picture, className, value, min = 0, max = Infinity, onChange}){
    const id = useId();
    const number = Number(value) || 0;

    function step(change){
        const next = Math.min(max, Math.max(min ?? -Infinity, number + change));
        if(next !== number) onChange(next);
    }

    return (
        <div className="die-input">
            <span className="die-picture">{picture ? <img src={`/Dice/${picture}.png`} alt=""/> : null}</span>
            <label htmlFor={id}>{label}</label>
            <div className="stepper">
                <button type="button" aria-label={`One less ${label}`} onClick={() => step(-1)}>−</button>
                <input id={id} className={className} type="number" value={value} min={min ?? undefined} max={max == Infinity ? undefined : max} onChange={e => onChange(e.target.value)}/>
                <button type="button" aria-label={`One more ${label}`} onClick={() => step(1)}>+</button>
            </div>
        </div>
    )
}
