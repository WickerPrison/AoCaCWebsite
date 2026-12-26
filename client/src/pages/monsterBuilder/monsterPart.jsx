import './monsterPart.css';
import DieInput from '../../components/dieInput';
import FlexibleTextarea from '../../components/flexibleTextarea';
import ResWeakImm from './resWeakImm';
import AttackList from './attackList';

export default function MonsterPart({setParts, thisPart}){

    function updatePart(field, value){
        setParts(parts => parts.map(part => part.tempId == thisPart.tempId ? {...part, [field]: value} : part));
    }

    function removePart(){
        setParts(parts => parts.filter(part => part.tempId != thisPart.tempId));
    }

    return(
        <div className="monster-part">
            <div className="part-head">
                <label className="field">Part Name
                    <input type="text" value={thisPart.name} onChange={e => updatePart("name", e.target.value)}/>
                </label>
                <button type="button" className="btn btn-quiet" onClick={removePart}>Remove Part</button>
            </div>
            <div className="field-grid">
                <DieInput label="HP" value={thisPart.hp} onChange={value => updatePart("hp", value)}/>
                <DieInput label="DR" value={thisPart.damageReduction} onChange={value => updatePart("damageReduction", value)}/>
                <DieInput label="Melee Def" value={thisPart.meleeDefense} onChange={value => updatePart("meleeDefense", value)}/>
                <DieInput label="Ranged Def" value={thisPart.rangedDefense} onChange={value => updatePart("rangedDefense", value)}/>
            </div>
            <label className="field">Special Features
                <FlexibleTextarea input={thisPart.specialFeatures} setOutput={output => updatePart("specialFeatures", output)}/>
            </label>
            <h3>Resistances, Weaknesses, and Immunities</h3>
            <ResWeakImm 
                // conditionImmunities={thisPart.conditionImmunities} 
                // setConditionImmunities={output => updatePart("conditionImmunities", output)} 
                damageImmunities={thisPart.damageImmunities} 
                setDamageImmunities={output => updatePart("damageImmunities", output)} 
                customImmunities={thisPart.customImmunities} 
                setCustomImmunities={output => updatePart("customImmunities", output)} 
                weakResist={thisPart.weakResist} 
                setWeakResist={output => updatePart("weakResist", output)}
            />
            <h3>Attacks</h3>
            <AttackList attacks={thisPart.attacks} setAttacks={output => updatePart("attacks", output)}/>
        </div>
    )
}
