const router = require('express').Router();
const {User, Attack, Monster, Part, Character} = require('../../models');
const { authMiddleware, requireLogin } = require('../../Utils/auth');

// Runs a search for monsters and puts the full attacks in the entries of the monsters and their parts
async function findWithAttacks(query){
    const monsters = await query.populate([
        {path: 'attacks.attack'},
        {path: 'parts', populate: {path: 'attacks.attack'}}
    ]);
    // An entry is no use if its attack was deleted
    for(const owner of monsters.flatMap(monster => [monster, ...monster.parts])){
        owner.attacks = owner.attacks.filter(({attack}) => attack);
    }
    return monsters;
}

router.get("/", authMiddleware, async (req, res) => {
    let monsters;
    if(req.user){
        monsters = await findWithAttacks(Monster.find().or([{public: true}, {username: req.user.username}])).catch(err => {
            console.log(err);
            res.json(err);
        });
    }
    else{
        monsters = await findWithAttacks(Monster.find({public: true})).catch(err => {
            console.log(err);
            res.json(err);
        });
    }
    res.json(monsters)
});

function canEdit(user, doc){
    return user.isAdmin || doc.username === user.username;
}

// Keeps only the fields the model defines. The server decides who the owner is, and only admins can mark things official
function getFields(model, body, user, oldDoc = null){
    const fields = {};
    for(const key of Object.keys(model.schema.obj)){
        if(body[key] !== undefined) fields[key] = body[key];
    }

    fields.username = oldDoc ? oldDoc.username : user.username;
    if(!user.isAdmin) fields.official = oldDoc ? oldDoc.official : false;
    return fields;
}

// True if the monster would gain a private attack that belongs to someone else
async function addsPrivateAttack(body, user, oldMonster = null){
    if(user.isAdmin) return false;

    const getAttackIds = owners => owners.flatMap(owner => owner.attacks || []).map(({attack}) => attack);
    const ids = getAttackIds([body, ...(body.parts || [])]);
    let oldIds = [];
    if(oldMonster){
        const oldParts = await Part.find({_id: {$in: oldMonster.parts}});
        oldIds = getAttackIds([oldMonster, ...oldParts]);
    }
    return Boolean(await Attack.exists({
        _id: {$in: ids, $nin: oldIds},
        public: false,
        username: {$ne: user.username}
    }));
}

// Same shape as the duplicate key error from MongoDB, which the client already checks for
const nameTaken = {code: 11000};

router.post('/', authMiddleware, requireLogin, async (req, res) => {
    let newParts = [];
    try{
        if(await Monster.exists({name: req.body.name})){
            res.json(nameTaken);
            return;
        }
        if(await addsPrivateAttack(req.body, req.user)){
            res.status(403).json("Attack is private");
            return;
        }

        newParts = await saveParts(req.body.parts || []);
        const monster = await Monster.create({...getFields(Monster, req.body, req.user), parts: newParts});
        res.json(monster);
    }
    catch(err){
        console.log(err);
        await deleteParts(newParts);
        res.json(err);
    }
})

router.put('/', authMiddleware, requireLogin, async (req, res) => {
    let newParts = [];
    try{
        const oldMonster = await Monster.findById(req.body._id);
        if(!oldMonster){
            res.status(404).json("Monster not found");
            return;
        }
        if(!canEdit(req.user, oldMonster)){
            res.status(403).json("Not your monster");
            return;
        }
        if(await addsPrivateAttack(req.body, req.user, oldMonster)){
            res.status(403).json("Attack is private");
            return;
        }
        if(await Monster.exists({name: req.body.name, _id: {$ne: oldMonster._id}})){
            res.json(nameTaken);
            return;
        }

        const update = getFields(Monster, req.body, req.user, oldMonster);
        let removedParts = [];
        // Leave the parts alone if the request doesn't mention them
        if(req.body.parts){
            const oldParts = oldMonster.parts.map(id => id.toString());
            update.parts = await saveParts(req.body.parts, oldParts);
            newParts = update.parts.filter(id => !oldParts.includes(id));
            removedParts = oldParts.filter(id => !update.parts.includes(id));
        }

        const monster = await Monster.findByIdAndUpdate(oldMonster._id, {$set: update}, {new: true, runValidators: true});
        await deleteParts(removedParts);
        res.json(monster);
    }
    catch(err){
        console.log(err);
        await deleteParts(newParts);
        res.json(err);
    }
})

// Updates the parts that already belong to the monster, creates the rest, and returns all of their ids in order
async function saveParts(parts, existingIds = []){
    const docs = parts.map(({_id, ...part}) => {
        const isExisting = existingIds.includes(String(_id));
        const doc = new Part(isExisting ? {...part, _id} : part);
        doc.isNew = !isExisting;
        return doc;
    });

    // Check every part before saving any of them, so one bad part doesn't leave the others half saved
    await Promise.all(docs.map(doc => doc.validate()));
    await Promise.all(docs.map(doc => doc.isNew
        ? doc.save()
        : Part.findByIdAndUpdate(doc._id, doc.toObject())
    ));
    return docs.map(doc => doc._id.toString());
}

async function deleteParts(ids){
    if(ids.length > 0) await Part.deleteMany({_id: {$in: ids}});
}

router.get('/attacks', authMiddleware, async (req, res) => {
    try{
        const filters = [{public: true}];
        if(req.user) filters.push({username: req.user.username});
        res.json(await Attack.find().or(filters));
    }
    catch(err){
        res.json(err);
    }
});

// Everyone can see a user's public attacks, but only that user can see the private ones
router.get('/attacks/:username', authMiddleware, async (req, res) => {
    try{
        res.json(await Attack.find(ownedBy(req)).sort("name"));
    }
    catch(err){
        res.json(err);
    }
})

function ownedBy(req){
    const filter = {username: req.params.username};
    if(!req.user || req.user.username !== req.params.username) filter.public = true;
    return filter;
}

// Public attacks can't share a name. A private attack only can't share one with the same player's other private attacks.
async function isNameTaken({_id, name, username, public: isPublic = true}){
    const others = isPublic ? {public: true} : {public: false, username};
    return Boolean(await Attack.exists({...others, name, _id: {$ne: _id}}));
}

router.post('/attack', authMiddleware, requireLogin, async (req, res) => {
    try{
        const fields = getFields(Attack, req.body, req.user);
        if(await isNameTaken(fields)){
            res.json("Attack name taken");
            return;
        }
        
        const attack = await Attack.create(fields);
        res.json(attack);
    }
    catch(err){
        res.json(err);
    }
});

router.put('/attack', authMiddleware, requireLogin, async (req, res) => {
    try{
        const oldAttack = await Attack.findById(req.body._id);
        if(!oldAttack){
            res.status(404).json("Attack not found");
            return;
        }
        if(!canEdit(req.user, oldAttack)){
            res.status(403).json("Not your attack");
            return;
        }
        const update = getFields(Attack, req.body, req.user, oldAttack);
        if(await isNameTaken({...oldAttack.toObject(), ...update})){
            res.json("Attack name taken");
            return;
        }

        res.json(await Attack.findByIdAndUpdate(oldAttack._id, {$set: update}, {new: true}));
    }
    catch(err){
        res.json(err);
    }
})

router.delete('/attack/:id', authMiddleware, requireLogin, async (req, res) => {
    try{
        const attack = await Attack.findById(req.params.id);
        if(!attack){
            res.status(404).json("Attack not found");
            return;
        }
        if(!canEdit(req.user, attack)){
            res.status(403).json("Not your attack");
            return;
        }

        await Attack.deleteOne({_id: attack._id});
        for(const model of [Monster, Part, Character]){
            await model.updateMany({"attacks.attack": attack._id}, {$pull: {attacks: {attack: attack._id}}});
        }
        res.json("Deleted");
    }
    catch(err){
        res.status(500).json(err);
    }
})

router.get('/encounterBuilder', authMiddleware, async (req, res) => {
    const data = {};
    let monsters;

    if(req.user){
        const user = await User.findById(req.user._id).catch(err => {
            res.json(err);
        });
        data.encounterData = user.encounterData;
        data.initiativeTracker = user.initiativeTracker;

        monsters = await findWithAttacks(Monster.find().or([{public: true}, {username: req.user.username}])).catch(err => {
            res.json(err);
        });
    }
    else{
        monsters = await findWithAttacks(Monster.find({public: true})).catch(err => {
            res.json(err);
        });
    }


    data.monsters = monsters;
    res.json(data);
});

router.put('/encounterBuilder', authMiddleware, requireLogin, async (req, res) => {
    try{
        // Only what changed is sent, and a list that is left out stays as it was
        await User.findByIdAndUpdate(req.user._id, {
            encounterData: req.body.monsters,
            initiativeTracker: req.body.initiativeTracker
        });
        res.json("Encounter Saved");
    }
    catch(err){
        console.log(err);
        res.status(err.name === "CastError" ? 400 : 500).json("Encounter Not Saved");
    }
});

router.get("/myMonsters/:username", authMiddleware, async (req, res) => {
    try{
        res.json(await findWithAttacks(Monster.find(ownedBy(req)).sort("name")));
    }
    catch(err){
        res.json(err);
    }
});

module.exports = router;