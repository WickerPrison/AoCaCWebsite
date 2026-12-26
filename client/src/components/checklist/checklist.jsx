import { useState} from 'react';
import Filters from '../filters';
import ChecklistDisplay from './checklistDisplay';
import Picker from './picker';

export default function Checklist({options, currentOptions, setOptions, showMenu, setShowMenu, title, filterArray = [], sortOptions = []}){
    const [allOptions, setAllOptions] = useState(options);
    const [displayOptions, setDisplayOptions] = useState(options);

    if(!showMenu) return null;

    return(
        <Picker title={title} onClose={() => setShowMenu(false)}>
            {filterArray.length > 0 ? 
                <Filters
                    input = {allOptions}
                    setOutput = {setDisplayOptions}
                    filterArray={filterArray}
                    sortArray={sortOptions}
                />
            : null}
            <div className="picker-list">
                {displayOptions.map(option => <ChecklistDisplay key={option.Name} option={option} currentOptions={currentOptions} setOptions={setOptions}/>)}
            </div>
        </Picker>
    )
}
