import { RollData} from '../../js/rollDice';
import {skillsDict} from "../../js/skills";
import {addAttackRange} from '../../js/attackRange';
import DamageToggle from '../../components/damageToggle';

export default function MonsterAttack({attack, monster, setRoll, setShowRoll, monsterData}){
    function attackRoll(){
        let skills = monster.skills;
        let skillAttribute = skillsDict[attack.skill].reduce(
            (largest, current) => monster[current.toLowerCase()] > monster[largest.toLowerCase()] ? current:largest
            , skillsDict[attack.skill][0]
        );

        let attribute = skillAttribute.toLowerCase();

        if(attack.attribute != "None"){
            attribute = attack.attribute.toLowerCase();
        }

        if(attack.finesse && monster.agility > monster[attribute]){
            attribute = "agility";
        }

        if(attack.specialAttribute && monster[attack.specialAttribute.toLowerCase()] > monster[attribute]){
            attribute = attack.specialAttribute.toLowerCase();
        }
        
        let skillRanks = 0;
        for(let i = 0; i < skills.length; i++){
            if(skills[i].name == attack.skill){
                skillRanks = monster.tier == "Swarm" && monsterData ? monsterData.hp : skills[i].value;
                break;
            }
        }

        let newRoll = new RollData();
        newRoll.monsterName = monster.name;
        newRoll.name = monster.name + " " + attack.name;
        // Most standard weapons have no number for Accurate at all
        newRoll.boost = attack.accurate || 0;
        if(skillRanks > monster[attribute]){
            newRoll.ability = skillRanks;
            newRoll.upgradeAbility = monster[attribute];
        }
        else{
            newRoll.ability = monster[attribute];
            newRoll.upgradeAbility = skillRanks;
        }
        setRoll(addAttackRange(newRoll, attack.skill));
        setShowRoll(true);
    }
    
    return (
        <div className="attack-profile">
            <button className="attack-name" title={`Roll ${attack.name}`} onClick={attackRoll}>
                <img src="/Dice/ProficiencyBlank.png" alt=""/>{attack.name}
            </button>
            <dl className="attack-stats">
                <div><dt>Skill</dt><dd>{attack.skill}</dd></div>
                <div><dt>Damage</dt><dd><DamageToggle attack={attack} attacker={monster}/></dd></div>
                <div><dt>Range</dt><dd>{attack.range}</dd></div>
                <div><dt>Crit</dt><dd>{attack.crit}</dd></div>
            </dl>
            {attack.properties ? <div className="properties">{attack.properties}</div> : null}
        </div>
    )
}
