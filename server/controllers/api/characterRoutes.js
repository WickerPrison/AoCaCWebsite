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

module.exports = router;