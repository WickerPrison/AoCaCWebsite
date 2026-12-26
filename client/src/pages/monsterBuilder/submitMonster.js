import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';
import {getAbilityName, hasNumber, isValidNumber} from '../../js/numberedAbilities';

export default async function SubmitMonster(evt, data, resetStates, monsterId = null){
    evt.preventDefault();

    if(!data.name){
        alert("Unique name required");
        return;
    }

    if(data.parts.some(part => !part.name || part.hp === "")){
        alert("Every part needs a name and HP");
        return;
    }

    const missingNumber = data.abilities.find(ability => hasNumber(ability) && !isValidNumber(ability.number));
    if(missingNumber){
        alert(`${missingNumber.Name} needs X to be a whole number of 1 or more`);
        return;
    }

    let resistancesAndWeaknesses = formatWeakResist(data.weakResist);
    function formatWeakResist(weakResist){
        weakResist.sort((A, B) => {
            let a = A.name.toLowerCase();
            let b = B.name.toLowerCase();
            return a.localeCompare(b);
        });

        let outputStrings = ["", ""];
        for(let i = 0; i < weakResist.length; i++){
            if(weakResist[i].value > 0){
                outputStrings[0] += weakResist[i].name + " " + weakResist[i].value + ", ";
            }
            else if(weakResist[i].value < 0){
                outputStrings[1] += weakResist[i].name + " " + (weakResist[i].value * -1) + ", ";
            }
        }
        return outputStrings.map(string => string.substring(0, string.length - 2));
    }

    function formatPart(part){
        let [resistances, weaknesses] = formatWeakResist(part.weakResist);
        return {
            _id: part._id,
            name: part.name,
            hp: part.hp,
            damageReduction: part.damageReduction,
            meleeDefense: part.meleeDefense,
            rangedDefense: part.rangedDefense,
            damageImmunities: part.damageImmunities.slice().sort(),
            resistWeakArray: part.weakResist,
            resistances,
            weaknesses,
            attacks: part.attacks.map(attack => attack._id),
            specialFeatures: part.specialFeatures
        }
    }

    function formatSkills(array){
        array.sort((A, B) => {
            let a = A.name.toLowerCase();
            let b = B.name.toLowerCase();
            return a.localeCompare(b);
        });
        return array;
    }

    function formatImmunities(){
        let outputString = "";

        data.conditionImmunities.sort();
        switch(data.conditionImmunities.length){
            case 0:
                break;
            case 1:
                outputString += data.conditionImmunities[0] + " Condition. ";
                break;
            case 2:
                outputString += data.conditionImmunities[0] + " and " + data.conditionImmunities[1] + " Conditions. ";
                break;
            default:
                for(let i = 0; i < data.conditionImmunities.length; i++){
                    outputString += data.conditionImmunities[i];
                    if(i < data.conditionImmunities.length - 2){
                        outputString += ", ";
                    }
                    else if(i < data.conditionImmunities.length - 1){
                        outputString += ", and ";
                    }
                    else{
                        outputString += " Conditions. "
                    }
                }
                break;
        }

        data.damageImmunities.sort();
        switch(data.damageImmunities.length){
            case 0:
                break;
            case 1:
                outputString += data.damageImmunities[0] + " Damage. "
                break;
            case 2:
                outputString += data.damageImmunities[0] + " and " + data.damageImmunities[1] + " Damage. "
                break;
            default:
                for(let i = 0; i < data.damageImmunities.length; i++){
                    outputString += data.damageImmunities[i];
                    if(i < data.damageImmunities.length - 2){
                        outputString += ", ";
                    }
                    else if(i < data.damageImmunities.length - 1){
                        outputString += ", and ";
                    }
                    else{
                        outputString += " Damage. "
                    }
                }
                break;
        }

        outputString += data.customImmunities;
        return outputString;
    }

    function formatAttackIds(){
        let outputArray = [];
        data.attacks.sort((A, B) => {
            let a = A.name.toLowerCase();
            let b = B.name.toLowerCase();
            return a.localeCompare(b);
        });

        for(let i = 0; i < data.attacks.length; i++){
            outputArray.push(data.attacks[i]._id);
        }
        return outputArray;
    }

    let output = {
        name: data.name,
        damageReduction: data.stats.dr,
        hp: data.stats.hp,
        stamina: data.stats.stamina,
        meleeDefense: data.stats.meleeDef,
        rangedDefense: data.stats.rangedDef,
        agility: data.stats.agility,
        brawn: data.stats.brawn,
        cunning: data.stats.cunning,
        intellect: data.stats.intellect,
        presence: data.stats.presence,
        willpower: data.stats.willpower,
        sil: data.sil,
        speed: data.stats.movePts,
        creatureTypes: data.creatureTypes.sort(),
        tier: data.tier,
        skills: formatSkills(data.skills),
        conditionImmunities: data.conditionImmunities.sort(),
        damageImmunities: data.damageImmunities.sort(),
        customImmunities: data.customImmunities,
        immunitiesString: formatImmunities(),
        resistWeakArray: data.weakResist,
        resistances: resistancesAndWeaknesses[0],
        weaknesses: resistancesAndWeaknesses[1],
        attacks: formatAttackIds(),
        spells: data.spells,
        talents: data.talents.map(talent => ({Name:talent.Name, ranks:talent.ranks})),
        abilities: data.abilities.map(getAbilityName),
        specialFeatures: data.specialFeatures,
        parts: data.parts.map(formatPart),
        public: data.makePublic,
        official: data.official
    }

    let response;
    if(!monsterId){
            response = await fetch(getUrl() + '/api/monsters/', {
            method: 'POST',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "token " + auth.getToken()
            },
            body: JSON.stringify(output)
        })
    }
    else{
        output._id = monsterId;
            response = await fetch(getUrl() + '/api/monsters/', {
            method: 'PUT',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "token " + auth.getToken()
            },
            body: JSON.stringify(output)
        })
    }
    

    if(response.ok){
        const res = await response.json();
        if(res._id != null){
            console.log("success");
            resetStates();
        }
        else if(res.code == 11000){
            alert("This monster name has been taken")
        }
        else{
            alert("The monster could not be saved")
        }
    }
    else if(response.status == 401){
        alert("Your login has expired. Log in again in another tab, then come back here and try again.")
    }
    else{
        alert("The monster could not be saved")
    }
}