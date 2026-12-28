const router = require('express').Router();
const {Attack, Character} = require('../../models');
const { authMiddleware, requireLogin } = require('../../Utils/auth');

// The fields that a player can change. The owner isn't one, so nobody can give a character to another user.
const editableFields = [
    "name", "playerName", "race", "classes", "field", "xp",
    "agility", "brawn", "cunning", "intellect", "presence", "willpower",
    "meleeDefense", "rangedDefense",
    "hp", "maxHp", "temporaryHp", "stamina", "maxStamina",
    "movementPoints", "healingResistance", "damageReduction",
    "customName", "customValue", "customMax",
    "skills", "otherSkill",
    "conditionImmunities", "damageImmunities", "customImmunities", "resistWeakArray",
    "attacks",
    "criticalInjuries", "permanentInjuryModifier", "conditions",
    "gold", "carryingCapacity", "availableXp",
    "items", "customLocations",
    "talents", "knownInnateSpells", "magicksNatural", "magicksDeveloped",
    "knownSpellEffects",
    "characterNotes", "equipmentNotes"
];

// Only the editable fields that were sent. The sheet sends just the ones that changed.
function getChanges(body){
    return Object.fromEntries(editableFields.filter(name => name in body).map(name => [name, body[name]]));
}

function getAttackIds(entries){
    return entries.map(({attack}) => attack);
}

// True if the character would gain a private attack that belongs to someone else
async function addsPrivateAttack(entries, user, characterId){
    const character = await Character.findOne({_id: characterId, owner: user._id});
    return Boolean(await Attack.exists({
        _id: {$in: getAttackIds(entries), $nin: getAttackIds(character?.attacks ?? [])},
        public: false,
        username: {$ne: user.username}
    }));
}

router.get('/', authMiddleware, requireLogin, async (req, res) => {
    try{
        res.json(await Character.find({owner: req.user._id}).sort("_id"));
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.post('/', authMiddleware, requireLogin, async (req, res) => {
    try{
        res.json(await Character.create({owner: req.user._id}));
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.get('/:id', authMiddleware, requireLogin, async (req, res) => {
    try{
        const character = await Character.findOne({_id: req.params.id, owner: req.user._id}).populate('attacks.attack');
        if(!character){
            res.status(404).json("Character not found");
            return;
        }
        // An entry is no use if its attack was deleted
        character.attacks = character.attacks.filter(({attack}) => attack);
        res.json(character);
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.put('/:id', authMiddleware, requireLogin, async (req, res) => {
    try{
        if(req.body.attacks && await addsPrivateAttack(req.body.attacks, req.user, req.params.id)){
            res.status(403).json("Attack is private");
            return;
        }

        const character = await Character.findOneAndUpdate(
            {_id: req.params.id, owner: req.user._id},
            {$set: getChanges(req.body)},
            {new: true, runValidators: true}
        );
        if(!character){
            res.status(404).json("Character not found");
            return;
        }
        res.json(character);
    }
    catch(err){
        if(err.name === "ValidationError"){
            res.status(400).json(err.message);
            return;
        }
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.delete('/:id', authMiddleware, requireLogin, async (req, res) => {
    try{
        const result = await Character.deleteOne({_id: req.params.id, owner: req.user._id});
        if(result.deletedCount === 0){
            res.status(404).json("Character not found");
            return;
        }
        res.json("Deleted");
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

module.exports = router;