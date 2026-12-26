const db = require('../config/connection');
const {getWeapons} = require('../../data/weaponSeed');
const {Attack} = require('../models');
const cleanDB = require('./cleanDB');

// Only one public attack can have a name, and official weapons go first. A player's public attack with that name becomes private.
async function makeRoom(name){
  const attack = await Attack.findOne({name, public: true, official: {$ne: true}, username: {$ne: null}});
  if(!attack) return;

  const hasPrivateOne = await Attack.exists({name, public: false, username: attack.username});
  attack.public = false;
  if(hasPrivateOne) attack.name = `${name} (old)`;
  await attack.save();
}

db.once('open', async () => {
  try {
    // Makes the database's own rules for attacks match the model
    await Attack.syncIndexes();

    let weapons = await getWeapons();
    let weaponTypes = ["brawl", "light", "heavy", "ranged"];
    for(let i = 0; i < weaponTypes.length; i++){
      for(let j = 0; j < weapons[weaponTypes[i]].length; j++){
        let newWeapon = {};
        for(const [key, value] of Object.entries(weapons[weaponTypes[i]][j])){
          newWeapon[key.charAt(0).toLowerCase() + key.slice(1)] = value;
        }

        newWeapon.crit = weapons[weaponTypes[i]][j].Critical;
        newWeapon.specialAttribute = "None";
        newWeapon.public = true;
        newWeapon.official = true;
        newWeapon.isWeapon = true;
        await makeRoom(newWeapon.name);
        await Attack.findOneAndUpdate({name: newWeapon.name, public: true}, newWeapon, {upsert: true});
      }
    }

  } catch (err) {
    console.error(err);
    process.exit(1);
  }

  console.log('job done!');
  process.exit(0);
});
