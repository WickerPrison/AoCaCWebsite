const router = require('express').Router();
const {User} = require('../../models');
const { authMiddleware, requireLogin } = require('../../Utils/auth');

router.get('/', authMiddleware, requireLogin, async (req, res) => {
    try{
        const user = await User.findById(req.user._id);
        res.json(user.rolls);
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
});

router.put('/', authMiddleware, requireLogin, async (req, res) => {
    try{
        await User.findByIdAndUpdate(req.user._id, {rolls: req.body.rolls});
        res.json("Rolls Saved");
    }
    catch(err){
        console.log(err);
        res.status(err.name === "CastError" ? 400 : 500).json("Rolls Not Saved");
    }
});

module.exports = router;
