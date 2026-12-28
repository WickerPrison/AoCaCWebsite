import Identity from './identity';
import Stats from './stats';
import Skills from './skills';
import Resistances from './resistances';
import Weapons from './weapons';
import Notes from './notes';
import useRollPopup from './useRollPopup';

// The Stats tab of the character sheet
export default function StatsTab({character, changeField, changeCharacter}){
    const {openRoll, rollPopup} = useRollPopup(character, changeCharacter);

    return (
        <>
            <Identity character={character} changeField={changeField} changeCharacter={changeCharacter}/>
            <Stats character={character} changeCharacter={changeCharacter} openRoll={openRoll}/>
            <Skills character={character} changeCharacter={changeCharacter} openRoll={openRoll}/>
            <Resistances character={character} changeCharacter={changeCharacter}/>
            <Weapons character={character} changeCharacter={changeCharacter} openRoll={openRoll}/>
            <Notes name="characterNotes" value={character.characterNotes} onChange={changeField}/>
            {rollPopup}
        </>
    );
}
