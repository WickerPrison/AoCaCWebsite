import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import characterRequest from './characterRequest';
import {races} from '../../data/races';
import {talentTrees} from '../../data/talentTrees';
import './characterSheet.css';

const raceNames = races.map(race => race.Name);
const classNames = talentTrees.map(tree => tree.Name).sort();

export default function CharacterSheet(){
    const {id} = useParams();
    const [character, setCharacter] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function getCharacter(){
            const {data, error} = await characterRequest('GET', id);
            setCharacter(data);
            setMessage(error);
        }
        getCharacter();
    }, [id])

    function changeField(evt){
        const {name, value} = evt.target;
        setCharacter(current => ({...current, [name]: value}));
        setMessage("");
    }

    async function saveCharacter(evt){
        evt.preventDefault();
        setSaving(true);
        const {error} = await characterRequest('PUT', id, character);
        setMessage(error || "Saved");
        setSaving(false);
    }

    return (
        <main id="character-sheet">
            <SiteHeader/>
            <PageHeading title="Character Sheet"/>
            {character ? (
                <form className="sheet" onSubmit={saveCharacter}>
                    <label>Name
                        <input type="text" name="name" value={character.name} onChange={changeField} required/>
                    </label>
                    <label>Race
                        <NameSelect name="race" value={character.race} names={raceNames} onChange={changeField}/>
                    </label>
                    <label>Class
                        <NameSelect name="class" value={character.class} names={classNames} onChange={changeField}/>
                    </label>
                    <label>XP
                        <input type="number" name="xp" value={character.xp} onChange={changeField} min="0" step="1" required/>
                    </label>
                    <button className="btn btn-main" disabled={saving}>Save</button>
                </form>
            ) : null}
            <p role="status">{message}</p>
        </main>
    );
}

function NameSelect({value, names, ...rest}){
    // Keeps a saved choice in the list even if the game data has renamed it since
    const options = !value || names.includes(value) ? names : [value, ...names];
    return (
        <select value={value} {...rest}>
            <option value="">Not chosen</option>
            {options.map(name => <option key={name}>{name}</option>)}
        </select>
    );
}
