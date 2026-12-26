import CheckField from '../checkField';
import DieInput from '../dieInput';
import {hasNumber} from '../../js/numberedAbilities';

export default function ChecklistDisplay({option, currentOptions, setOptions}){
    
    const isAdded = () => {
        return currentOptions.findIndex(x => x.Name == option.Name) >= 0;
    }

    const toggleOption = () => {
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
        <div className="picker-entry">
            <div>
                <CheckField label={option.Name} checked={isAdded()} onChange={toggleOption}/>
                {hasNumber(option) && isAdded() ? 
                    <DieInput label="X" min={1} value={currentOptions.find(x => x.Name == option.Name).number ?? ""} onChange={setNumber}/>
                : null}
            </div>
            <p>{option.Description}</p>
        </div>
    )
}
