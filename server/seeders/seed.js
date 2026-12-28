const db = require('../config/connection');
const {getWeapons} = require('../../data/weaponSeed');
const {getAttacks} = require('../../data/attacksSeed');
const {Attack, Character, Monster, Part} = require('../models');
const cleanDB = require('./cleanDB');

// Only one public attack can have a name, and official attacks go first. A player's public attack with that name becomes private.
async function makeRoom(name){
  const attack = await Attack.findOne({name, public: true, official: {$ne: true}, username: {$ne: null}});
  if(!attack) return;

  const hasPrivateOne = await Attack.exists({name, public: false, username: attack.username});
  attack.public = false;
  if(hasPrivateOne) attack.name = `${name} (old)`;
  await attack.save();
}

// Turns the Parts column of a weapon, such as "Blade, Grip", into a list. Weapons without parts have a dash there.
function getWeaponParts(row){
  return row.Parts.split(",").map(part => part.trim()).filter(part => part && part != "-");
}

// Adds an official attack, or updates the one that already has its name. The fields are the columns of a row in the sheet.
async function saveOfficialAttack(row, isWeapon){
  let newAttack = {};
  for(const [key, value] of Object.entries(row)){
    newAttack[key.charAt(0).toLowerCase() + key.slice(1)] = value;
  }

  // The Weapons tab calls this column Critical, and has no columns for a special attribute or Stamina
  if(isWeapon) newAttack.crit = row.Critical;
  newAttack.specialAttribute = row.SpecialAttribute || "None";
  newAttack.stamina = row.Stamina || 0;
  newAttack.public = true;
  newAttack.official = true;
  newAttack.isWeapon = isWeapon;
  newAttack.weaponParts = isWeapon ? getWeaponParts(row) : [];
  await makeRoom(newAttack.name);
  await Attack.findOneAndUpdate({name: newAttack.name, public: true}, newAttack, {upsert: true});
}

// Attacks used to have half of a chosen attribute in their damage, which Underpowered replaces. Does nothing once they're all changed.
// The model no longer has the old field, so this goes straight to the collection.
async function replaceHalfAttribute(){
  await Attack.collection.updateMany({halfAttribute: {$nin: ["None", null]}}, {$set: {underpowered: true}});
  await Attack.collection.updateMany({halfAttribute: {$exists: true}}, {$unset: {halfAttribute: ""}});
}

// Characters, monsters and their parts used to have only links to attacks. Now each link is in an entry that has its mods too.
// Does nothing once they're all changed.
async function addAttackEntries(){
  for(const model of [Character, Monster, Part]){
    await model.collection.updateMany(
      {attacks: {$type: "objectId"}},
      [{$set: {attacks: {$map: {input: "$attacks", in: {attack: "$$this", mods: []}}}}}]
    );
  }
}

db.once('open', async () => {
  try {
    // Makes the database's own rules for attacks match the model
    await Attack.syncIndexes();
    await replaceHalfAttribute();
    await addAttackEntries();

    let weapons = await getWeapons();
    let weaponTypes = ["brawl", "light", "heavy", "ranged"];
    for(let i = 0; i < weaponTypes.length; i++){
      for(let j = 0; j < weapons[weaponTypes[i]].length; j++){
        await saveOfficialAttack(weapons[weaponTypes[i]][j], true);
      }
    }

    let attacks = await getAttacks();
    for(let i = 0; i < attacks.length; i++){
      await saveOfficialAttack(attacks[i], false);
    }

  } catch (err) {
    console.error(err);
    process.exit(1);
  }

  console.log('job done!');
  process.exit(0);
});
