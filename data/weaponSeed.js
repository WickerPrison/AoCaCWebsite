const {getData, standardWrite} = require('./seedUtils');

function getWeaponData(){
    writeWeapons();
    getWeaponMods();
    getWeaponProperties();
}

// The number of a property, such as "2" for "Accurate 2", or blank when the weapon doesn't have it
function getPropertyValue(properties, name){
    return properties.match(new RegExp(`\\b${name} (\\d+)`))?.[1] ?? "";
}

async function getWeapons(){
    let data = await getData("Weapons");

    let weapons = {
        brawl: [],
        light: [],
        heavy: [],
        ranged: []
    }

    for(let i = 0; i < data.length; i++){
        let damageArray = data[i].Damage.split(" + ");
        if(damageArray.length > 1){
            data[i].Damage = damageArray[0];
            data[i].Attribute = damageArray[1];
        }
        else{
            data[i].Attribute = "None";
        }
        data[i].Damage = data[i].Damage.replace("*","");

        data[i].Finesse = data[i].Properties.includes("Finesse");
        data[i].Underpowered = data[i].Properties.includes("Underpowered");
        data[i].Unwieldy = data[i].Properties.includes("Unwieldy");
        data[i].Accurate = getPropertyValue(data[i].Properties, "Accurate");
        data[i].Inaccurate = getPropertyValue(data[i].Properties, "Inaccurate");


        switch(data[i].Skill){
            case "Brawl":
                weapons.brawl.push(data[i]);
                break;
            case "Light Weapons":
                weapons.light.push(data[i]);
                break;
            case "Heavy Weapons":
                weapons.heavy.push(data[i]);
                break;
            case "Ranged":
                weapons.ranged.push(data[i]);
                break;
        }
    }

    return weapons;
}

async function writeWeapons(){
    let weapons = await getWeapons();
    standardWrite('../client/src/data/weapons.js', "weapons", weapons)
}

async function getWeaponMods(){
    let data = await getData("WeaponModifications");

    let weaponMods = {
        regular: [],
        masterwork: []
    }

    for(let i = 0; i < data.length; i++){
        if(data[i].Name == ""){
            weaponMods.regular.push(data[i]);
        }
        else{
            weaponMods.masterwork.push(data[i]);
        }
    }

    standardWrite('../client/src/data/weaponMods.js', "weaponMods", weaponMods)
}

async function getWeaponProperties(){
    let data = await getData("WeaponProperties");
    standardWrite('../client/src/data/weaponProperties.js', "weaponProperties", data)
}

getWeaponData();

module.exports = {getWeaponData, getWeapons};