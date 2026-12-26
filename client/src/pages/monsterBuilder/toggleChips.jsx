import {useId} from 'react';

// A labeled row of options that can each be on or off
export default function ToggleChips({label, options, selected, onToggle}){
    const id = useId();

    return (
        <div className="chip-field" role="group" aria-labelledby={id}>
            <span className="field-label" id={id}>{label}</span>
            <div className="toggle-chips">
                {options.map(option => (
                    <button type="button" key={option} className={`toggle-chip ${selected.includes(option) ? "on" : ""}`} aria-pressed={selected.includes(option)} onClick={() => onToggle(option)}>{option}</button>
                ))}
            </div>
        </div>
    )
}
