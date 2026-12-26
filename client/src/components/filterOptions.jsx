import { useState } from "react";

export default function FilterOptions({data, index, filterOptions, setFilterOptions}){
    const [showExpandedOptions, setShowExpandedOptions] = useState(false);


    function isSelected(option){
        if(filterOptions[index].options.includes(option)){
            return "selected";
        }
        else return "";
    }

    function setToAll(){
        let tempArray = filterOptions.slice();
        tempArray[index].options = ["All"];
        setFilterOptions(tempArray);
    }

    function selectOption(option){
        let tempArray = filterOptions.slice();

        let optionIndex = tempArray[index].options.indexOf("All");
        if(optionIndex != -1){
            tempArray[index].options.splice(optionIndex, 1);
        }

        optionIndex = tempArray[index].options.indexOf(option);
        if(optionIndex != -1){
            tempArray[index].options.splice(optionIndex, 1);
        }
        else{
            tempArray[index].options.push(option);
        }
        setFilterOptions(tempArray);
    }
    
    return (
        <div className="options-holder">
            <div className="options-label">{data.displayName != null ? data.displayName: data.category}</div>
            <button type="button" aria-pressed={!!isSelected("All")} onClick={setToAll} className={`option ${isSelected("All")}`}>All</button>
            {showExpandedOptions
                ? data.expandedOptions.map((option) => {
                    return <button type="button" aria-pressed={!!isSelected(option)} onClick={() => selectOption(option)} className={`option ${isSelected(option)}`} key={option}>{option}</button>
                })
                :data.options.map((option) => {
                    return <button type="button" aria-pressed={!!isSelected(option)} onClick={() => selectOption(option)} className={`option ${isSelected(option)}`} key={option}>{option}</button>
                })
            }

            {data.expandedOptions != null 
                ? <button type="button" className="more-less" onClick={(e) => setShowExpandedOptions(!showExpandedOptions)}>{showExpandedOptions ? "Show less" : "Show more"}</button>
                :null
            }
            
        </div>
    )
}