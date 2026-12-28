import {useState} from 'react';
import Roll from '../../../components/roll';

// The dice roller of a tab on the character sheet. openRoll opens it with a roll, and rollPopup goes at the end of the tab.
// The roll of a spell or attack that costs Stamina has a staminaCost, which gives the roller a box for spending it.
export default function useRollPopup(character, changeCharacter){
    // What is in the dice roller, or null while it's closed
    const [roll, setRoll] = useState(null);

    // What the dice roller calls. There is only one roll here, so the index it passes isn't needed.
    const rollMethods = {
        updateRoll: setRoll,
        updateName: (index, name) => setRoll({...roll, name}),
        removeRoll: () => setRoll(null)
    };

    function setStamina(stamina){
        changeCharacter({stamina});
    }

    return {
        openRoll: setRoll,
        rollPopup: roll ? <Roll roll={roll} fixedCard={true} update={rollMethods} stamina={character.stamina} setStamina={setStamina}/> : null
    };
}
