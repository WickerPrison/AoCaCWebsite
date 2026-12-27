// A talent's name with a box to select it. A click on the name works too.
export default function TalentCheckbox({name, isSelected, onSelect}){
    return (
        <label className="talent-check">
            <input type="checkbox" className="checkbox" checked={isSelected} onChange={onSelect}/>
            {name}
        </label>
    )
}
