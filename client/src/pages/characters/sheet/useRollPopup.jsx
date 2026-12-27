import {useState} from 'react';
import Roll from '../../../components/roll';

// The dice roller of a tab on the character sheet. openRoll opens it with a roll, and rollPopup goes at the end of the tab.
// openRoll can also get a Stamina cost, which goes to spendStamina each time the player rolls.
export default function useRollPopup(spendStamina){
    // What is in the dice roller, or null while it's closed
    const [roll, setRoll] = useState(null);
    const [staminaCost, setStaminaCost] = useState(0);

    // What the dice roller calls. There is only one roll here, so the index it passes isn't needed.
    const rollMethods = {
        updateRoll: setRoll,
        updateName: (index, name) => setRoll({...roll, name}),
        removeRoll: () => setRoll(null)
    };

    function openRoll(newRoll, newCost = 0){
        setRoll(newRoll);
        setStaminaCost(newCost);
    }

    // The cost is taken here instead of when the roller opens, so that closing it without rolling is free
    function onRoll(){
        if(staminaCost > 0) spendStamina(staminaCost);
    }

    return {
        openRoll,
        rollPopup: roll ? <Roll roll={roll} fixedCard={true} update={rollMethods} onRoll={onRoll}/> : null
    };
}
