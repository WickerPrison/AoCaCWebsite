import {useState} from 'react';
import SubmitAttack from './submitAttack';

// The fields of an attack that is being created. Used by the Monster Builder and the character sheet.
export default function useAttackFields(publicByDefault = true){
    const [name, setName] = useState("");
    const [skill, setSkill] = useState("Brawl");
    const [specialAttribute, setSpecialAttribute] = useState("None");
    const [damage, setDamage] = useState(0);
    const [damageAttribute, setDamageAttribute] = useState("None");
    const [range, setRange] = useState("Engaged");
    const [crit, setCrit] = useState(5);
    const [accurate, setAccurate] = useState(0);
    const [inaccurate, setInaccurate] = useState(0);
    const [stamina, setStamina] = useState(0);
    const [finesse, setFinesse] = useState(false);
    const [underpowered, setUnderpowered] = useState(false);
    const [unwieldy, setUnwieldy] = useState(false);
    const [properties, setProperties] = useState("");
    const [isWeapon, setIsWeapon] = useState(false);
    const [weaponParts, setWeaponParts] = useState([]);
    const [makePublic, setMakePublic] = useState(publicByDefault);
    const [official, setOfficial] = useState(false);

    function getStates(){
        return {
            name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, inaccurate, stamina, finesse, underpowered, unwieldy, properties, isWeapon, weaponParts, makePublic, official,
            setName, setSkill, setSpecialAttribute, setDamage, setDamageAttribute, setRange, setCrit, setAccurate, setInaccurate, setStamina, setFinesse, setUnderpowered, setUnwieldy, setProperties, setIsWeapon, setWeaponParts, setMakePublic, setOfficial
        }
    }

    function resetStates(){
        setName("");
        setSkill("Brawl");
        setSpecialAttribute("None");
        setDamage(0);
        setDamageAttribute("None");
        setRange("Engaged");
        setCrit(5);
        setAccurate(0);
        setInaccurate(0);
        setStamina(0);
        setFinesse(false);
        setUnderpowered(false);
        setUnwieldy(false);
        setProperties("");
        setIsWeapon(false);
        setWeaponParts([]);
        setMakePublic(publicByDefault);
    }

    // Saves the attack in the database, then passes the saved attack to onCreated
    function createAttack(evt, onCreated){
        return SubmitAttack(evt, "POST", name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, inaccurate, stamina, finesse, underpowered, unwieldy, properties, isWeapon, weaponParts, makePublic, official, onCreated);
    }

    return {getStates, resetStates, createAttack};
}
