const router = require('express').Router();
const {User, Attack, Monster, Part} = require('../../models');
const { authMiddleware } = require('../../Utils/auth');

router.get("/", authMiddleware, async (req, res) => {
    let monsters;
    if(req.user){
        monsters = await Monster.find().or([{public: true}, {username: req.user.username}]).populate('attacks').populate({path:'parts', populate:{path:'attacks'}}).catch(err => {
            console.log(err);
            res.json(err);
        });
    }
    else{
        monsters = await Monster.find({public: true}).populate('attacks').populate({path:'parts', populate:{path:'attacks'}}).catch(err => {
            console.log(err);
            res.json(err);
        });
    }
    res.json(monsters)
});

// Same shape as the duplicate key error from MongoDB, which the client already checks for
const nameTaken = {code: 11000};

router.post('/', async (req, res) => {
    let newParts = [];
    try{
        if(await Monster.exists({name: req.body.name})){
            res.json(nameTaken);
            return;
        }

        newParts = await saveParts(req.body.parts || []);
        const monster = await Monster.create({...req.body, parts: newParts});
        res.json(monster);
    }
    catch(err){
        console.log(err);
        await deleteParts(newParts);
        res.json(err);
    }
})

router.put('/', async (req, res) => {
    let newParts = [];
    try{
        const oldMonster = await Monster.findById(req.body._id);
        if(!oldMonster){
            res.status(404).json("Monster not found");
            return;
        }
        if(await Monster.exists({name: req.body.name, _id: {$ne: oldMonster._id}})){
            res.json(nameTaken);
            return;
        }

        const update = {...req.body};
        delete update._id;
        let removedParts = [];
        // Leave the parts alone if the request doesn't mention them
        if(req.body.parts){
            const oldParts = oldMonster.parts.map(id => id.toString());
            update.parts = await saveParts(req.body.parts, oldParts);
            newParts = update.parts.filter(id => !oldParts.includes(id));
            removedParts = oldParts.filter(id => !update.parts.includes(id));
        }

        const monster = await Monster.findByIdAndUpdate(oldMonster._id, update, {new: true});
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

router.get('/attacks', async (req, res) => {
    const attacks = await Attack.find().catch(err => {
        res.json(err);
    })

    res.json(attacks);
});

router.get('/attacks/:username', async (req, res) => {
    const attacks = await Attack.find({username: req.params.username}).sort("name").catch(err => {
        res.json(err);
    })
    res.json(attacks);
})

router.post('/attack', async (req, res) => {
    try{
        if(await Attack.exists({name: req.body.name})){
            res.json("Attack name taken");
            return;
        }
        
        const attack = await Attack.create(req.body);
        res.json(attack);
    }
    catch(err){
        res.json(err);
    }
});

router.put('/attack', async (req, res) => {
    const dbEntry = await Attack.findById(req.body._id);
    if(dbEntry.name != req.body.name){
        if(await Attack.exists({name: req.body.name})){
            res.json("Attack name taken");
            return;
        }
    }

    const attack = await Attack.findByIdAndUpdate(req.body._id, req.body, {new: true}).catch(err => {
        res.json(err);
    });
    res.json(attack);
})

router.delete('/attack/:id', async (req, res) => {
    const attack = await Attack.deleteOne({_id: req.params.id}).catch((err) => {
        res.json(err);
    });

    const monsters = await Monster.find({attacks: req.params.id});
    for(let i = 0; i < monsters.length; i++){
        monsters[i].attacks.splice(monsters[i].attacks.indexOf(req.params.id), 1);
        monsters[i].save();
    }
    await Part.updateMany({attacks: req.params.id}, {$pull: {attacks: req.params.id}});
    res.json("Deleted");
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

        monsters = await Monster.find().or([{public: true}, {username: req.user.username}]).populate('attacks').populate({path:'parts', populate:{path:'attacks'}}).catch(err => {
            res.json(err);
        });
    }
    else{
        monsters = await Monster.find({public: true}).populate('attacks').populate({path:'parts', populate:{path:'attacks'}}).catch(err => {
            res.json(err);
        });
    }


    data.monsters = monsters;
    res.json(data);
});

router.put('/encounterBuilder', authMiddleware, async (req, res) => {    
    if(!req.user) {
        res.json("Authentication Error");
        return;
    }
    const user = await User.findByIdAndUpdate(req.user._id,
        {
            encounterData: req.body.monsters,
            initiativeTracker: req.body.initiativeTracker
        },
        {new: true})
        .catch((err) => {
            res.json(err);
        }
    );
    res.json("Monsters Saved");
});

router.get("/myMonsters/:username", async (req, res) => {
    const monsters = await Monster.find({username: req.params.username}).populate('attacks').populate({path:'parts', populate:{path:'attacks'}}).sort("name").catch(err => {
        res.json(err);
    });
    res.json(monsters);
});

module.exports = router;