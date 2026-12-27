import {useState} from 'react';

// A box for a whole number of 0 or more, or any whole number with allowNegative.
// values is what it belongs to, such as the character or one skill, and name is which of those values it shows.
// changeValues gets only the new value, such as {hp: 5}.
// An optional box can be left blank. Any other box goes back to 0.
export default function NumberInput({name, values, changeValues, optional = false, allowNegative = false, ...rest}){
    // What is in the box while the player types, which can be blank or half finished. Otherwise null.
    const [typed, setTyped] = useState(null);

    function changeNumber(evt){
        const text = evt.target.value;
        setTyped(text);
        const wholeNumber = Math.trunc(Number(text));
        const number = allowNegative ? wholeNumber : Math.max(0, wholeNumber);
        changeValues({[name]: optional && text === "" ? null : number});
    }

    return (
        <input
            type="number"
            min={allowNegative ? undefined : 0}
            value={typed ?? values[name] ?? ""}
            onChange={changeNumber}
            onFocus={evt => evt.target.select()}
            onBlur={() => setTyped(null)}
            // Scrolling the page with the mouse over the box would change the number
            onWheel={evt => evt.target.blur()}
            {...rest}
        />
    );
}
