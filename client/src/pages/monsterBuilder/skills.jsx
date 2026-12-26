import { useEffect } from "react";
import DieInput from "../../components/dieInput";
import {combatSkills,
    generalSkills,
    fabricationSkills,
    knowledgeSkills,
    magicSkills, 
    speechSkills,
    stealthSkills} from "../../js/skills";

const skillGroups = [
    ["Combat", combatSkills],
    ["General", generalSkills],
    ["Fabrication", fabricationSkills],
    ["Knowledge", knowledgeSkills],
    ["Magic", magicSkills],
    ["Speech", speechSkills],
    ["Stealth", stealthSkills]
];

export default function Skills({skills, setSkills, tier, hp}){

    function setSkill(skillName, value){
        let temp = skills.slice();
        const index = skills.findIndex(x => x.name == skillName);

        if(tier == "Swarm") {
            if(index < 0 || value > skills[index].value){
                value = hp;
            }
            else{
                value = 0;
            }
        }

        if(index >= 0 ){
            if(value == 0){
                temp.splice(index, 1);
            }
            else{
                temp[index].value = value;
            }
        }
        else if(value > 0){
            temp.push({
                name: skillName,
                value: value
            });
        }
        setSkills(temp);
    }

    useEffect(() => {
        if(tier != "Swarm") return;
        let temp = skills.slice();
        for(let i = 0; i < temp.length; i++){
            temp[i].value = hp;
        }
        setSkills(temp);
    },[hp, tier])

    function getSkillValue(skillName){
        const index = skills.findIndex(x => x.name == skillName);
        if(index >= 0){
            return skills[index].value;
        }
        else return 0;
    }
    
    return(
        <div className="skill-groups">
            {skillGroups.map(([title, group]) => (
                <div className="skill-group" key={title}>
                    <h3>{title}</h3>
                    {group.map(([name, attribute]) => <DieInput key={name} label={`${name} (${attribute})`} value={getSkillValue(name)} onChange={value => setSkill(name, value)}/>)}
                </div>
            ))}
        </div>
    )
}
