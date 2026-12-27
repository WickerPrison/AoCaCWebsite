import {useState} from 'react';
import Roll from '../../../components/roll';
import Identity from './identity';
import Stats from './stats';
import Skills from './skills';
import Resistances from './resistances';
import Weapons from './weapons';
import Notes from './notes';

// The Stats tab of the character sheet
export default function StatsTab({character, changeField, changeCharacter}){
    // What is in the dice roller, or null while it's closed
    const [roll, setRoll] = useState(null);

    // What the dice roller calls. There is only one roll here, so the index it passes isn't needed.
    const rollMethods = {
        updateRoll: setRoll,
        updateName: (index, name) => setRoll({...roll, name}),
        removeRoll: () => setRoll(null)
    };

    return (
        <>
            <Identity character={character} changeField={changeField} changeCharacter={changeCharacter}/>
            <Stats character={character} changeCharacter={changeCharacter} openRoll={setRoll}/>
            <Skills character={character} changeCharacter={changeCharacter} openRoll={setRoll}/>
            <Resistances character={character} changeCharacter={changeCharacter}/>
            <Weapons character={character} changeCharacter={changeCharacter} openRoll={setRoll}/>
            <Notes name="characterNotes" value={character.characterNotes} onChange={changeField}/>
            {roll ? <Roll roll={roll} fixedCard={true} update={rollMethods}/> : null}
        </>
    );
}
