import { useEffect, useState } from 'react';
import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';
import AttackDisplay from './attackDisplay';
import EditAttack from './editAttack';
import FormSection from './formSection';
import SubmitAttack from './submitAttack';

export default function MyAttacks(){
    const [myAttacks, setMyAttacks] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [editAttack, setEditAttack] = useState("");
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
    const [makePublic, setMakePublic] = useState(true);
    const [official, setOfficial] = useState(false);

    function getStates(){
        return {
            name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, inaccurate, stamina, finesse, underpowered, unwieldy, properties, isWeapon, weaponParts, makePublic, official,
            setName, setSkill, setSpecialAttribute, setDamage, setDamageAttribute, setRange, setCrit, setAccurate, setInaccurate, setStamina, setFinesse, setUnderpowered, setUnwieldy, setProperties, setIsWeapon, setWeaponParts, setMakePublic, setOfficial
        }
    }

    function switchEditTarget(attack){
        setEditAttack(attack._id);
        setName(attack.name);
        setSkill(attack.skill);
        setSpecialAttribute(attack.specialAttribute);
        setDamage(attack.damage);
        setDamageAttribute(attack.attribute);
        setRange(attack.range);
        setCrit(attack.crit);
        setAccurate(attack.accurate);
        setInaccurate(attack.inaccurate);
        setStamina(attack.stamina);
        setFinesse(attack.finesse);
        setUnderpowered(attack.underpowered);
        setUnwieldy(attack.unwieldy);
        setProperties(attack.properties);
        setIsWeapon(attack.isWeapon);
        setWeaponParts(attack.weaponParts);
        setMakePublic(attack.public);
        setOfficial(attack.official);
    }

    async function getData() {
        console.log('get data');
        try{
            const response = await fetch(getUrl() + '/api/monsters/attacks/' + auth.getProfile().data.username, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': "token " + auth.getToken()
                }
            })

            const data = await response.json();
            setMyAttacks(data);
            setLoaded(true);
        }
        catch(err){
            console.log(err);
        }
    };

    useEffect(() => {
        getData();
    },[])
    
    function updateAttack(evt){
        SubmitAttack(evt, "PUT", name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, inaccurate, stamina, finesse, underpowered, unwieldy, properties, isWeapon, weaponParts, makePublic, official, () => {setEditAttack(""); getData();}, editAttack);
    }

    async function deleteAttack(evt){
        if(confirm("Are you sure you want to delete this attack?") === true){
            try{
                const response = await fetch(getUrl() + '/api/monsters/attack/' + editAttack, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': "token " + auth.getToken()
                    }
                });

                if(!response.ok){
                    if(response.status == 401) alert("Your login has expired. Log in again in another tab, then come back here and try again.");
                    else alert("The attack could not be deleted");
                    return;
                }
                
                setEditAttack("");
                getData();
            }
            catch(err){
                console.log(err);
            }
        }
    }

    return (
        <FormSection title="My Attacks">
            {loaded && myAttacks.length == 0 ? <p className="field-note">You haven't created any attacks yet.</p> : null}
            <div className="attack-list">
                {myAttacks.map(attack => editAttack == attack._id
                    ?<div className="attack-editor" key={attack._id}>
                        <EditAttack getStates={getStates}/>
                        <div className="form-actions">
                            <button type="button" className="btn btn-main" onClick={evt => updateAttack(evt)}>Update</button>
                            <button type="button" className="btn btn-quiet" onClick={() => setEditAttack("")}>Cancel</button>
                            <button type="button" className="btn btn-quiet delete-button" onClick={evt => deleteAttack(evt)}>Delete</button>
                        </div>
                    </div> 
                    :<AttackDisplay key={attack._id} attack={attack} showToggle={false} editButton={true} setEdit={switchEditTarget}/>
                )}
            </div>
        </FormSection>
    )
}
