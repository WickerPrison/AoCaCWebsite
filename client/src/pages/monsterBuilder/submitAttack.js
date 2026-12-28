import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';

export default async function SubmitAttack(evt, method, name, skill, specialAttribute, damage, damageAttribute, range, crit, accurate, inaccurate, stamina, finesse, underpowered, unwieldy, properties, isWeapon, weaponParts, makePublic, official, callback, _id=""){
    evt.preventDefault();

    if(!name){
        alert("Name required");
        return;
    }

    let output = {
        name: name,
        skill: skill,
        specialAttribute: specialAttribute,
        damage: damage,
        attribute: damageAttribute,
        range: range,
        crit: crit,
        accurate: accurate,
        // An emptied box counts as 0
        inaccurate: inaccurate || 0,
        stamina: stamina || 0,
        finesse: finesse,
        underpowered: underpowered,
        unwieldy: unwieldy,
        properties: properties,
        isWeapon: isWeapon,
        // Parts chosen before Weapon was unticked don't count
        weaponParts: isWeapon ? weaponParts : [],
        public: makePublic,
        official: official
    }

    if(_id != ""){
        output._id = _id;
    }

    const response = await fetch(getUrl() + '/api/monsters/attack', {
        method: method,
        mode: 'cors',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': "token " + auth.getToken()
        },
        body: JSON.stringify(output)
    })

    if(response.ok){
        const res = await response.json();
        console.log(res);
        if(res._id != null){
            console.log("success");
            callback(res);
        }
        else if(res == "Attack name taken"){
            alert(makePublic ? "A public attack already has this name." : "You already have a private attack with this name.")
        }
    }
    else if(response.status == 401){
        alert("Your login has expired. Log in again in another tab, then come back here and try again.");
    }
    else{
        alert("The attack could not be saved");
    }
}