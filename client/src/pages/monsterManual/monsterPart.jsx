import {useState} from 'react';
import MonsterAttack from "./monsterAttack";
import Vital from "./vital";


export default function MonsterPart({part, monster, monsterData, updateMethods}){

    // Only the encounter builder tracks current HP
    let monsterPartData = monsterData ? monsterData.parts.find(p => p.id == part._id) : null;

    function updatePartStat(stat, value){
        monsterPartData[stat] = value;
        updateMethods.updateMonster(monsterData);
    }

    return (
        <div className="monster-part-display">
            <div className="part-name">{part.name}</div>
            <div className="vitals">
                <Vital label="HP" value={part.hp} current={monsterPartData?.hp} onChange={value => updatePartStat("hp", value)}/>
                {monsterPartData ? <Vital label="Temp HP" current={monsterPartData.tempHp || ""} onChange={value => updatePartStat("tempHp", value)}/> : null}
                <Vital label="DR" value={part.damageReduction}/>
                <Vital label="Def (M|R)" value={`${part.meleeDefense} | ${part.rangedDefense}`}/>
            </div>
            <div className="monster-body">
                {part.damageImmunities.length > 0 ? <div className="monster-line"><strong>Immunities</strong> {part.damageImmunities.join(", ")}</div> :null}
                {part.resistances ? <div className="monster-line"><strong>Resistances</strong> {part.resistances}</div> :null}
                {part.weaknesses ? <div className="monster-line"><strong>Weaknesses</strong> {part.weaknesses}</div> :null}
                {part.specialFeatures ? <div className="monster-line special-features"><strong>Special Features</strong> {part.specialFeatures}</div> : null}
            </div>
            <div className="attacks">
                {part.attacks.map((attack, index) => <MonsterAttack key={index} attack={attack} monster={monster} setRoll={updateMethods.setRoll} setShowRoll={updateMethods.setShowRoll} monsterData={monsterData}/>)}
            </div>
        </div>
    )
}
