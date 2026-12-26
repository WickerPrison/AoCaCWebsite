import FlexibleTextarea from '../../components/flexibleTextarea';
import DieInput from '../../components/dieInput';
import ToggleChips from './toggleChips';

const conditions = ["Bleeding", "Blinded", "Burning", 'Charmed', "Deafened", "Disoriented", "Frightened", "Paralyzed", "Poisoned", "Sickened", "Staggered"];
const damageTypes = ["Physical", "Silver", "Radiant", "Necrotic", "Cold", "Fire", "Lightning", "Poison"];

export default function ResWeakImm({damageImmunities, setDamageImmunities, customImmunities, setCustomImmunities, weakResist, setWeakResist, conditionImmunities = null, setConditionImmunities = null}){
    
    function setImmunity(name, damage = false){
        let temp;
        if(damage){
            temp = damageImmunities.slice();
        }
        else{
            temp = conditionImmunities.slice()
        }

        let index = temp.indexOf(name);
        if(index >= 0){
            temp.splice(index, 1);
        }
        else{
            temp.push(name);
            // an immunity replaces any resistance or weakness to the same damage type
            if(damage) setWeakResist(weakResist.filter(x => x.name != name));
        }

        if(damage){
            setDamageImmunities(temp);
        }
        else{
            setConditionImmunities(temp);
        }
    }

    function getResistance(name){
        let index = weakResist.findIndex(x => x.name == name);
        if(index >= 0){
            return weakResist[index].value;
        }
        else{
            return 0;
        }
    }

    function setResistance(name, value){
        let immuneIndex = damageImmunities.indexOf(name);
        if(immuneIndex >= 0) return;

        let index = weakResist.findIndex(x => x.name == name);
        let temp = weakResist.slice();
        if(index >= 0){
            temp[index].value = value;
        }
        else{
            temp.push({name: name, value: value});
        }
        setWeakResist(temp);
    }

    return(
        <>
            {conditionImmunities != null ?
            <>
                <ToggleChips label="Condition Immunities" options={conditions} selected={conditionImmunities} onToggle={condition => setImmunity(condition)}/>
                <label className="field">Custom Immunities
                    <FlexibleTextarea input={customImmunities} setOutput={setCustomImmunities}/>
                </label>
            </>
            :null}
            <ToggleChips label="Damage Immunities" options={damageTypes} selected={damageImmunities} onToggle={damageType => setImmunity(damageType, true)}/>
            <div className="chip-field">
                <span className="field-label">Weaknesses & Resistances</span>
                <p className="field-note">Above 0 is a resistance and below 0 is a weakness. A damage type with an immunity can't be changed here.</p>
                <div className="field-grid">
                    {damageTypes.map(damageType => <DieInput key={damageType} label={damageType} min={null} value={getResistance(damageType)} onChange={value => setResistance(damageType, value)}/>)}
                </div>
            </div>
        </>
    )
}
