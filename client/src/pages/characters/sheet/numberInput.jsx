import {useState} from 'react';

// A box for a whole number of 0 or more. name is the character's field that it saves to.
// An optional box can be left blank. Any other box goes back to 0.
export default function NumberInput({name, character, changeCharacter, optional = false, ...rest}){
    // What is in the box while the player types, which can be blank or half finished. Otherwise null.
    const [typed, setTyped] = useState(null);

    function changeNumber(evt){
        const text = evt.target.value;
        setTyped(text);
        const number = Math.max(0, Math.trunc(Number(text)));
        changeCharacter({[name]: optional && text === "" ? null : number});
    }

    return (
        <input
            type="number"
            min="0"
            value={typed ?? character[name] ?? ""}
            onChange={changeNumber}
            onFocus={evt => evt.target.select()}
            onBlur={() => setTyped(null)}
            // Scrolling the page with the mouse over the box would change the number
            onWheel={evt => evt.target.blur()}
            {...rest}
        />
    );
}
