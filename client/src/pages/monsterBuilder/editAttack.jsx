import {skillsDict} from "../../js/skills";
import weaponPartNames from '../../js/weaponPartNames';
import auth from '../../utils/auth';
import CheckField from '../../components/checkField';
import DieInput from '../../components/dieInput';
import Info from '../../components/info';
import ToggleChips from './toggleChips';

const attributes = ["None", "Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];
const damageAttributes = ["None", "Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];
const ranges = ["Engaged", "Extended", "Short", "Medium", "Long", "Extreme", "Ballistic", "Artillery"];

const specialAttributeInfo = "Rarely used. Uses non-standard attribute for roll but not damage."

export default function EditAttack({getStates, privateOnly = false}){
    const data = getStates();
    
    function togglePublic(){
        if(data.official){
            data.setMakePublic(true);
            return;
        }
        data.setMakePublic(!data.makePublic);
    }

    function toggleOfficial(){
        data.setOfficial(!data.official);
        if(!data.official){
            data.setMakePublic(true); 
        }
    }

    function toggleWeaponPart(part){
        const {weaponParts} = data;
        data.setWeaponParts(weaponParts.includes(part) ? weaponParts.filter(x => x != part) : [...weaponParts, part]);
    }

    function selectField(label, value, setValue, options){
        return (
            <label className="field">
                <span>{label}</span>
                <select value={value} onChange={e => setValue(e.target.value)}>
                    {options.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
            </label>
        )
    }

    return(
        <div id="edit-attack">
            <label className="field">Name
                <input type="text" value={data.name} onChange={e => data.setName(e.target.value)}/>
            </label>
            <div className="field-grid wide">
                {selectField("Skill", data.skill, data.setSkill, Object.keys(skillsDict))}
                {selectField("Range", data.range, data.setRange, ranges)}
                {selectField("Damage Attribute", data.damageAttribute, data.setDamageAttribute, damageAttributes)}
                {selectField(<>Special Attribute <Info content={specialAttributeInfo}/></>, data.specialAttribute, data.setSpecialAttribute, attributes)}
                <DieInput label="Damage" value={data.damage} onChange={data.setDamage}/>
                <DieInput label="Crit Rating" value={data.crit} onChange={data.setCrit}/>
                <DieInput label="Accurate" value={data.accurate} onChange={data.setAccurate}/>
                <DieInput label="Inaccurate" value={data.inaccurate} onChange={data.setInaccurate}/>
                <DieInput label="Stamina Cost" value={data.stamina} onChange={data.setStamina}/>
                <CheckField label="Finesse" checked={data.finesse} onChange={() => data.setFinesse(!data.finesse)}/>
                <CheckField label="Underpowered" checked={data.underpowered} onChange={() => data.setUnderpowered(!data.underpowered)}/>
                <CheckField label="Unwieldy" checked={data.unwieldy} onChange={() => data.setUnwieldy(!data.unwieldy)}/>
                <CheckField label="Weapon" checked={data.isWeapon} onChange={() => data.setIsWeapon(!data.isWeapon)}/>
            </div>
            {data.isWeapon ? <ToggleChips label="Weapon Parts" options={weaponPartNames} selected={data.weaponParts} onToggle={toggleWeaponPart}/> : null}
            <label className="field">Properties
                <input type="text" value={data.properties} onChange={e => data.setProperties(e.target.value)}/>
            </label>
            {privateOnly ? null :
            <div className="check-fields">
                <CheckField label="Make Public" checked={data.makePublic} onChange={togglePublic}/>
                {auth.getProfile().data.isAdmin ? <CheckField label="Make Official" checked={data.official} onChange={toggleOfficial}/> : null}
            </div>}
        </div>
    )
}
