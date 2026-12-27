// A dropdown of names from the game data, which can also be left unchosen
export default function NameSelect({value, names, ...rest}){
    // Keeps a saved choice in the list even if it's no longer one of the names, such as after a rename
    const options = !value || names.includes(value) ? names : [value, ...names];
    return (
        <select value={value} {...rest}>
            <option value="">Not chosen</option>
            {options.map(name => <option key={name}>{name}</option>)}
        </select>
    );
}
