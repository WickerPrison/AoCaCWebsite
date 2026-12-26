import {useEffect, useState} from 'react';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import CharacterCard from './characterCard';
import characterRequest from './characterRequest';
import './characters.css';

export default function Characters(){
    const [characters, setCharacters] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    // Shows the error if there is one, and returns the server's answer or null
    async function sendRequest(method, id){
        const {data, error} = await characterRequest(method, id);
        setError(error);
        return data;
    }

    async function getCharacters(){
        const data = await sendRequest('GET');
        if(!data) return;
        setCharacters(data);
        setLoaded(true);
    }

    async function createCharacter(){
        setCreating(true);
        const character = await sendRequest('POST');
        if(character) setCharacters(current => [...current, character]);
        setCreating(false);
    }

    async function deleteCharacter(character){
        if(!confirm(`Delete ${character.name}? This can't be undone.`)) return;
        const deleted = await sendRequest('DELETE', character._id);
        if(deleted) setCharacters(current => current.filter(c => c._id !== character._id));
    }

    useEffect(() => {
        getCharacters();
    }, [])

    return (
        <main id="characters">
            <SiteHeader/>
            <PageHeading title="Characters"/>
            <div className="page-actions">
                <button className="btn btn-main" onClick={createCharacter} disabled={!loaded || creating}>+ New Character</button>
            </div>
            {error ? <p role="alert">{error}</p> : null}
            <section id="character-list">
                {characters.map(character => <CharacterCard key={character._id} character={character} onDelete={() => deleteCharacter(character)}/>)}
            </section>
        </main>
    );
}
