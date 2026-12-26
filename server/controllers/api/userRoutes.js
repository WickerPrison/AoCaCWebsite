const router = require('express').Router();
const {User} = require('../../models');
const { signToken } = require('../../Utils/auth');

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

module.exports = router;