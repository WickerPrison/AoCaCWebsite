import { useEffect, useState } from "react";
import MonsterAttack from "./monsterAttack";
import { RollData } from "../../js/rollDice";
import {skillsDict} from "../../js/skills";
import OfficialIcon from "../../components/officialIcon";
import { getAbilityDescription, loadAbility } from "../../js/numberedAbilities";
import { talents } from "../../data/talents";
import TooltipText from "../../components/tooltips/tooltipText";
import MonsterSpell from "./monsterSpell";
import {SpellData} from "../spellBuilder/spellBuilder"
import { assembleDicePool, TargetTypes, Ranges } from "../spellBuilder/buildSpell";
import MonsterPart from "./monsterPart";
import Vital from "./vital";

export default function MonsterBlock({monster, updateMethods, monsterData, showEdit = null}){
    let [spellData, setSpellData] = useState(new SpellData())
    let [showFullSpells, setShowFullSpell] = useState(false);
    const attributes = ["Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];

    const rollAttribute = (attributeValue, attributeName) => {
        let newRoll = new RollData();
        newRoll.ability = attributeValue;
        newRoll.monsterName = monster.name;
        newRoll.name = monster.name + " " + attributeName;
        updateMethods.setRoll(newRoll);
        updateMethods.setShowRoll(true);
    }

    function rollSkillCheck(skillName, skillRanks){
        let newRoll = getSkillCheckData(skillName, skillRanks);
        updateMethods.setRoll(newRoll);
        updateMethods.setShowRoll(true);
    }

    function rollScholarlySpell(){
        let skill = monster.skills.find(skill => { return skill.name == "Scholarly"})
        let ranks = 0;
        if(skill) ranks = skill.value;
        let newRoll = getSkillCheckData("Scholarly", ranks);
        let tempData = {...spellData};
        tempData.customMods = newRoll;
        let pool = assembleDicePool(tempData);
        updateMethods.setRoll(pool);
        updateMethods.setShowRoll(true);
        setSpellData(tempData);
    }

    function updateSpellData(property, value){
        let temp = {...spellData};
        temp[property] = value;
        setSpellData(temp);
    }

    function getSkillCheckData(skillName, skillRanks){
        let attribute = skillsDict[skillName].reduce(
            (largest, current) => monster[current.toLowerCase()] > monster[largest.toLowerCase()] ? current:largest
            , skillsDict[skillName][0]);
        attribute = attribute.toLowerCase();
        let newRoll = new RollData();
        newRoll.monsterName = monster.name;
        newRoll.name = monster.name + " " + skillName;
        if(skillRanks > monster[attribute]){
            newRoll.ability = skillRanks;
            newRoll.upgradeAbility = monster[attribute];
        }
        else{
            newRoll.ability = monster[attribute];
            newRoll.upgradeAbility = skillRanks;
        }
        return newRoll;
    }
    
    function setupCreatureTypes(){
        let outputString = "";
        for (let i = 0; i < monster.creatureTypes.length; i++){
            outputString += monster.creatureTypes[i];
            if(i < monster.creatureTypes.length - 1){
                outputString += ", ";
            }
        }
        return outputString;
    }

    const setupTalentsAbilities = () => {
        let totalLength = monster.talents.length + monster.abilities.length;
        if(totalLength == 0) return null;
        let output = [];
        let description;
        let linkObject;
        let i;
        for(i = 0; i < monster.talents.length; i++){
            description = talents.find(talent => talent.Name == monster.talents[i].Name).Description;
            linkObject = {text: "Talent List", link: "/TalentList"};
            let displayName = monster.talents[i].Name;
            if(monster.talents[i].ranks > 1){
                displayName += ` (${monster.talents[i].ranks} ranks)`;
            }
            output.push(<TooltipText key={i + monster.talents[i].Name} displayText={displayName} tooltipText={description} link={linkObject}></TooltipText>);
            if(i < totalLength - 1){
                output.push(", ");
            }
        }
        for(let j = 0; j < monster.abilities.length; j++){
            description = getAbilityDescription(loadAbility(monster.abilities[j]));
            linkObject = {text: "Abilities Table", link: "/Abilities"};
            output.push(<TooltipText key={j + monster.abilities[j]} displayText={monster.abilities[j]} tooltipText={description} link={linkObject}></TooltipText>);
            if(i + j < totalLength - 1){
                output.push(", ");
            }
        }
        return <div className="monster-line"><strong>Talents/Abilities</strong> {output}</div>
    }

    function setupSkill(skill, index){
        if(monster.tier == "Swarm") return swarmSkill(skill, index);

        return <button key={index} className="chip" onClick={() => rollSkillCheck(skill.name, skill.value)}>{skill.name} <b>{skill.value}</b></button>;
    }

    function swarmSkill(skill, index){
        let ranks = monsterData ? monsterData.hp : monster.hp;
        return <button key={index} className="chip" onClick={() => rollSkillCheck(skill.name, ranks)}>{skill.name} <b>{ranks}</b></button>;
    }

    function setResistances(){
        return (<>
            {monster.immunitiesString ? <div className="monster-line"><strong>Immunities</strong> {monster.immunitiesString}</div> :null}
            {monster.resistances ? <div className="monster-line"><strong>Resistances</strong> {monster.resistances}</div> :null}
            {monster.weaknesses ? <div className="monster-line"><strong>Weaknesses</strong> {monster.weaknesses}</div> :null}
        </>);
    }

    function updateMonsterStat(stat, value){
        monsterData[stat] = value;
        updateMethods.updateMonster(monsterData);
    }

    return (
        <section className="sheet monster-card">
            <div className="sheet-cap monster-cap">
                <h2>{monster.official ? <OfficialIcon/> : null} {monster.name}</h2>
                <span className="cap-note">{monster.tier}</span>
                {monsterData ? <button className="close-button" aria-label={`Remove ${monster.name}`} onClick={() => updateMethods.removeMonster(monsterData.id)}>✕</button> :null}
                {showEdit ? <button className="small-button edit-button" onClick={showEdit}>Edit</button> :null}
            </div>
            <p className="monster-meta">{setupCreatureTypes()}<span>Made by {monster.username}</span></p>

            <div className={monsterData ? "vitals with-temp-hp" : "vitals"}>
                <Vital label="HP" value={monster.hp} current={monsterData?.hp} onChange={value => updateMonsterStat("hp", value)}/>
                {monsterData ? <Vital label="Temp HP" current={monsterData.tempHp || ""} onChange={value => updateMonsterStat("tempHp", value)}/> : null}
                <Vital label="Stamina" value={monster.stamina} current={monsterData?.stamina} onChange={value => updateMonsterStat("stamina", value)}/>
                <Vital label="DR" value={monster.damageReduction}/>
                <Vital label="Def (M|R)" value={`${monster.meleeDefense} | ${monster.rangedDefense}`}/>
                <Vital label="Silhouette" value={monster.sil}/>
                <Vital label="Move. Pts." value={monster.speed}/>
            </div>
            {monsterData ? <button className="small-button deal-damage" onClick={() => updateMethods.openDamage(monsterData.id)}>Deal Damage</button> : null}

            <div className="attributes">
                {attributes.map(attribute => (
                    <button key={attribute} className="attribute" title={`Roll ${attribute}`} onClick={() => rollAttribute(monster[attribute.toLowerCase()], attribute)}>
                        <span className="attribute-die"><img src="/SVG/d8.svg" alt=""/><b>{monster[attribute.toLowerCase()]}</b></span>
                        {attribute}
                    </button>
                ))}
            </div>

            <div className="monster-body">
                {monster.skills.length > 0
                ? <div className="monster-line skills"><strong>Skills</strong>{monster.skills.map((skill, index) => setupSkill(skill, index))}</div>
                : null}
                {setResistances()}
                {setupTalentsAbilities()}
                {monster.specialFeatures ? <div className="monster-line special-features"><strong>Special Features</strong> {monster.specialFeatures}</div> : null}
            </div>

            {monster.attacks.length > 0
            ? (<>
                <h3 className="monster-subheading">Attacks</h3>
                <div className="attacks">
                    {monster.attacks.map((attack, index) => <MonsterAttack key={index} attack={attack} monster={monster} setRoll={updateMethods.setRoll} setShowRoll={updateMethods.setShowRoll} monsterData={monsterData}/>)}
                </div>
            </>) : null}

            {monster.spells.length > 0
            ? (<>
                <h3 className="monster-subheading">Scholarly Spell Effects</h3>
                <div className="spell-effects-list">
                    {monster.spells.map((spell, index) => <MonsterSpell key={index} spellName={spell} spellData={spellData} setSpellData={setSpellData}/>)}
                </div>
                <div className="spell-options">
                    <label>Range
                        <select value={spellData.range} onChange={(e) => {updateSpellData("range", e.target.value)}}>
                            <option value={Ranges.ENGAGED}>Engaged (5cm)</option>
                            <option value={Ranges.EXTENDED}>Extended (8cm)</option>
                            <option value={Ranges.SHORT}>Short (15cm)</option>
                            <option value={Ranges.MEDIUM}>Medium (30cm)</option>
                            <option value={Ranges.LONG}>Long (70cm)</option>
                            <option value={Ranges.EXTREME}>Extreme (120cm)</option>
                        </select>
                    </label>
                    <label>Target Type
                        <select value={spellData.targetType} onChange={(e) => {updateSpellData("targetType", e.target.value)}}>
                            <option value={TargetTypes.SINGLE}>Single</option>
                            <option value={TargetTypes.MULTI}>Multi</option>
                            <option value={TargetTypes.AREA}>Area</option>
                        </select>
                    </label>
                    {spellData.targetType == TargetTypes.MULTI
                    ? <label>Target Number <input type="number" min={2} value={spellData.targetNum} onChange={(e) => updateSpellData("targetNum", e.target.value)}/></label>
                    : null}
                    <button className="small-button" onClick={rollScholarlySpell}>Cast Spell</button>
                </div>
            </>) : null}

            {monster.parts.length > 0
            ? (<>
                <h3 className="monster-subheading">Parts</h3>
                {monster.parts.map(part => <MonsterPart part={part} key={part._id} monster={monster} monsterData={monsterData} updateMethods={updateMethods}/>)}
            </>) : null}
        </section>
    )
}
