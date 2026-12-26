import './checklist.css'
import {hasNumber} from '../../js/numberedAbilities';

export default function ChecklistDisplay({option, currentOptions, setOptions}){
    
    const isAdded = () => {
        return currentOptions.findIndex(x => x.Name == option.Name) >= 0;
    }

    const toggleOption = (evt) => {
        evt.preventDefault();
        let index = currentOptions.findIndex(x => x.Name == option.Name);
        let temp = currentOptions.slice();
        if(index >= 0){
            temp.splice(index, 1);
        }
        else{
            temp.push(option);
        }
        setOptions(temp);
    }

    const setNumber = (number) => {
        setOptions(currentOptions.map(x => x.Name == option.Name ? {...x, number} : x));
    }
    
    return (
        <div className='checklist-holder'>
            <button className={`checkbox ${isAdded() ? "show-check" : ""}`} onClick={evt => toggleOption(evt)}>{"✔"}</button>
            <div className="checklist-name">
                {option.Name}
                {hasNumber(option) && isAdded() ? 
                    <label className="checklist-number">X = <input type="number" value={currentOptions.find(x => x.Name == option.Name).number ?? ""} onChange={e => setNumber(e.target.value)} min="1" step="1"></input></label>
                : null}
            </div>
            <div className='checklist-description'>{option.Description}</div>
        </div>
    )
}