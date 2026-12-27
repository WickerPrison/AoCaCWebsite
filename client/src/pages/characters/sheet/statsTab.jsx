import Identity from './identity';
import Stats from './stats';
import Skills from './skills';
import Resistances from './resistances';
import Weapons from './weapons';
import Notes from './notes';

// The Stats tab of the character sheet
export default function StatsTab({character, changeField, changeCharacter}){
    return (
        <>
            <Identity character={character} changeField={changeField} changeCharacter={changeCharacter}/>
            <Stats character={character} changeCharacter={changeCharacter}/>
            <Skills character={character} changeCharacter={changeCharacter}/>
            <Resistances character={character} changeCharacter={changeCharacter}/>
            <Weapons character={character} changeCharacter={changeCharacter}/>
            <Notes name="characterNotes" value={character.characterNotes} onChange={changeField}/>
        </>
    );
}
