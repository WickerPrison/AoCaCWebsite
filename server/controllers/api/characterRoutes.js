const router = require('express').Router();
const {Character} = require('../../models');
const { authMiddleware, requireLogin } = require('../../Utils/auth');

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
        const character = await Character.findOne({_id: req.params.id, owner: req.user._id});
        if(!character){
            res.status(404).json("Character not found");
            return;
        }
        res.json(character);
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.put('/:id', authMiddleware, requireLogin, async (req, res) => {
    try{
        // Only these fields, so that nobody can give a character to another user
        const {name, race, class: className, xp} = req.body;
        const character = await Character.findOneAndUpdate(
            {_id: req.params.id, owner: req.user._id},
            {$set: {name, race, class: className, xp}},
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