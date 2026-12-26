import GreyOut from '../../components/greyOut';
import './monsterBuilder.css';
import { useEffect, useState, useRef } from 'react';
import getUrl from '../../utils/getUrl';
import TooltipText from '../../components/tooltips/tooltipText';
import MonsterPart from './monsterPart';

// Parts from the database need a tempId and the field names that the form uses
export function loadPart(part){
    return {
        ...part,
        specialFeatures: part.specialFeatures || "",
        weakResist: part.resistWeakArray,
        tempId: part._id
    }
}

function Part(){
    this.name = "";
    this.hp = 0;
    this.damageReduction = 0;
    this.meleeDefense = 0;
    this.rangedDefense = 0;
    this.specialFeatures = "";
    this.customImmunities = "";
    this.conditionImmunities = [];
    this.damageImmunities = [];
    this.weakResist = [];
    this.attacks = [];
    this.tempId = crypto.randomUUID();
}

export default function MultiPartSection({multiPart, setMultiPart, parts, setParts}){

    function toggleMultiPart(evt){
        evt.preventDefault(); 
        setMultiPart(!multiPart);
    }

    function addNewPart(evt){
        evt.preventDefault();
        let newPart = new Part();
        let temp = parts.slice();
        temp.push(newPart);
        setParts(temp);
    }

    if(!multiPart){
        return (
            <div>
                <div className='spacer'></div>
                <label>Multi Part: </label>
                <button className={`checkbox ${multiPart ? "show-check" : ""}`} onClick={evt => toggleMultiPart(evt)}>{"✔"}</button>
                <div className='spacer'></div>
            </div>
        )
    }
    else{
        return (
            <div>
                <div className='spacer'></div>
                <label>Multi Part: </label>
                <button className={`checkbox ${multiPart ? "show-check" : ""}`} onClick={evt => toggleMultiPart(evt)}>{"✔"}</button>
                <div className='spacer'></div>

                {parts.map(part => {
                    return <MonsterPart key={part.tempId} setParts={setParts} thisPart={part}></MonsterPart>
                })}

                <button className="small-button button-margin" onClick={evt => addNewPart(evt)}>Add Part</button>
            </div>
        )
    }
}