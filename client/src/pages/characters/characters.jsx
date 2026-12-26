import {useEffect, useState} from 'react';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import CharacterCard from './characterCard';
import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';
import './characters.css';

export default function Characters(){
    const [characters, setCharacters] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    // Returns the server's answer, or null if something went wrong
    async function sendRequest(method, id = ""){
        try{
            const response = await fetch(getUrl() + '/api/characters/' + id, {
                method: method,
                headers: {
                    'Authorization': "token " + auth.getToken()
                }
            });

            if(response.ok){
                setError("");
                return await response.json();
            }
            setError(response.status == 401 ? "Your login has expired. Please log in again." : "Something went wrong. Reload the page and try again.");
        }
        catch(err){
            console.log(err);
            setError("The server could not be reached. Reload the page to try again.");
        }
        return null;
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
