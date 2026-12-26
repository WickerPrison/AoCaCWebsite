import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import characterRequest from './characterRequest';
import Identity from './sheet/identity';
import Stats from './sheet/stats';
import Skills from './sheet/skills';
import Resistances from './sheet/resistances';
import Weapons from './sheet/weapons';
import './characterSheet.css';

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

    // changes holds only the fields that change, such as {race: "Human"}
    function changeCharacter(changes){
        setCharacter(current => ({...current, ...changes}));
        setMessage("");
    }

    function changeField(evt){
        const {name, value} = evt.target;
        changeCharacter({[name]: value});
    }

    async function saveCharacter(evt){
        evt.preventDefault();
        setSaving(true);
        // Lines where no class was chosen aren't kept
        const classes = character.classes.filter(Boolean);
        changeCharacter({classes});
        const {error} = await characterRequest('PUT', id, {...character, classes});
        setMessage(error || "Saved");
        setSaving(false);
    }

    return (
        <main id="character-sheet">
            <SiteHeader/>
            <PageHeading title="Character Sheet"/>
            {character ? (
                <>
                    {/* Resistances and weapons stay outside the form, so that Enter in their popups doesn't save the character */}
                    <form id="character-form" onSubmit={saveCharacter}>
                        <Identity character={character} changeField={changeField} changeCharacter={changeCharacter}/>
                        <Stats/>
                        <Skills/>
                    </form>
                    <Resistances/>
                    <Weapons/>
                    <button form="character-form" className="btn btn-main save-button" disabled={saving}>Save</button>
                </>
            ) : null}
            <p role="status">{message}</p>
        </main>
    );
}
