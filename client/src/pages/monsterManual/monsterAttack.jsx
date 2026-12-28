import { RollData} from '../../js/rollDice';
import getAttackAttribute from '../../js/attackAttribute';
import {startAttackRoll} from '../../js/attackRange';
import getAttackProperties from '../../js/attackProperties';
import getModdedAttack from '../../js/moddedAttack';
import {getModsText} from '../../js/weaponSlots';
import DamageToggle from '../../components/damageToggle';

export default function MonsterAttack({entry, monster, setRoll, setShowRoll, monsterData}){
    const attack = getModdedAttack(entry);

    function attackRoll(){
        let skills = monster.skills;
        let attribute = getAttackAttribute(attack, monster).toLowerCase();

        let skillRanks = 0;
        for(let i = 0; i < skills.length; i++){
            if(skills[i].name == attack.skill){
                skillRanks = monster.tier == "Swarm" && monsterData ? monsterData.hp : skills[i].value;
                break;
            }
        }

        let newRoll = new RollData();
        newRoll.monsterName = monster.name;
        // Only the encounter builder has this, to know whose Stamina to spend
        newRoll.monsterId = monsterData?.id;
        newRoll.name = monster.name + " " + attack.name;
        if(skillRanks > monster[attribute]){
            newRoll.ability = skillRanks;
            newRoll.upgradeAbility = monster[attribute];
        }
        else{
            newRoll.ability = monster[attribute];
            newRoll.upgradeAbility = skillRanks;
        }
        setRoll(startAttackRoll(newRoll, attack));
        setShowRoll(true);
    }
    
    const properties = getAttackProperties(attack);
    const modsText = getModsText(entry);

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
            {properties ? <div className="properties">{properties}</div> : null}
            {modsText ? <div className="properties">Mods: {modsText}</div> : null}
        </div>
    )
}
