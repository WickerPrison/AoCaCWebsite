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
    const [stamina, setStamina] = useState(0);
    const [finesse, setFinesse] = useState(false);
    const [halfAttribute, setHalfAttribute] = useState("None");
    const [properties, setProperties] = useState("");
    const [makePublic, setMakePublic] = useState(publicByDefault);
    const [official, setOfficial] = useState(false);

    function getStates(){
        return {
            name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, stamina, finesse, halfAttribute, properties, makePublic, official,
            setName, setSkill, setSpecialAttribute, setDamage, setDamageAttribute, setRange, setCrit, setAccurate, setStamina, setFinesse, setHalfAttribute, setProperties, setMakePublic, setOfficial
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
        setStamina(0);
        setFinesse(false);
        setHalfAttribute("None");
        setProperties("");
        setMakePublic(publicByDefault);
    }

    // Saves the attack in the database, then passes the saved attack to onCreated
    function createAttack(evt, onCreated){
        return SubmitAttack(evt, "POST", name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, stamina, finesse, halfAttribute, properties, makePublic, official, onCreated);
    }

    return {getStates, resetStates, createAttack};
}
