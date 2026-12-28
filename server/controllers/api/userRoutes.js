const router = require('express').Router();
const {User} = require('../../models');
const { authMiddleware, requireLogin, signToken } = require('../../Utils/auth');

// How long a login can be renewed before the password is needed again
const maxLoginTime = 24 * 60 * 60 * 1000;

router.post('/', async (req, res) => {
    try{
        // Only these fields, so that nobody can sign up as an admin
        const {email, username, password} = req.body;
        const user = await User.create({email, username, password});
        const token = signToken(user);
        res.json(token);
    }
    catch{
        res.json("In use");
    }
})

router.post('/login', async (req, res) => {
    const user = await User.findOne({username: req.body.username}).catch((err) =>{
        res.json(err);
    });

    if(!user){
        res.json("Auth Error");
        return;
    }

    const correctPw = await user.isCorrectPassword(req.body.password);
    if(!correctPw){
        res.json("Auth Error");
        return;
    }

    const token = signToken(user);
    res.json(token);
})

// Swaps a login that is still good for a new one
router.post('/renew', authMiddleware, requireLogin, async (req, res) => {
    const {_id, loginTime} = req.user;
    if(Date.now() - loginTime > maxLoginTime){
        res.status(401).json("Login Too Old");
        return;
    }

    try{
        const user = await User.findById(_id);
        res.json(signToken(user, loginTime));
    }
    catch(err){
        console.log(err);
        res.status(500).json("Server Error");
    }
})

module.exports = router;