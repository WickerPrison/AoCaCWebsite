import {useEffect, useRef, useState} from 'react';
import Picker from '../../../components/checklist/picker';
import Field from './field';
import {defaultLocation, slots} from './locations';

// A popup where players add their own locations, such as a backpack, and remove them again
export default function LocationPicker({customLocations, addLocation, removeLocation, onClose}){
    const [name, setName] = useState("");
    const [problem, setProblem] = useState("");
    const input = useRef(null);

    useEffect(() => input.current.focus(), []);

    function changeName(evt){
        setName(evt.target.value);
        setProblem("");
    }

    function submit(evt){
        evt.preventDefault();
        const newName = name.trim();
        if(!newName) return;

        const existing = [defaultLocation, ...slots, ...customLocations];
        if(existing.some(location => location.toLowerCase() === newName.toLowerCase())){
            setProblem("There is already a location with that name.");
            return;
        }
        addLocation(newName);
        onClose();
    }

    return (
        <Picker title="Custom Locations" onClose={onClose}>
            <form className="location-form" onSubmit={submit}>
                <Field label="New location"><input type="text" ref={input} value={name} onChange={changeName}/></Field>
                <button className="btn btn-main">Add</button>
                <p role="alert">{problem}</p>
            </form>
            {customLocations.length > 0 ? (
                <ul className="custom-locations">
                    {customLocations.map(location => (
                        <li key={location}>
                            {location}
                            <button type="button" className="btn btn-quiet remove-row" aria-label={`Remove ${location}`} onClick={() => removeLocation(location)}>✕</button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </Picker>
    );
}
