const jwt = require('jsonwebtoken');
const { User } = require('../models');
require('dotenv').config();

const secret = process.env.MY_SECRET;
const expiration = '2h';

module.exports = {
  authMiddleware: function (req, res, next) {
    let token = req.body.token || req.query.token || req.headers.authorization;

    if (req.headers.authorization) {
      token = token.split(' ').pop().trim();
    }

    if (!token) {
      return next();
    }

    try {
      const { data } = jwt.verify(token, secret, { maxAge: expiration });
      req.user = data;
    } catch {
      console.log('Invalid token');
    }

    next();
  },
  // Use after authMiddleware. Looks the user up so that a deleted account or a removed admin is caught right away
  requireLogin: async function (req, res, next) {
    try {
      const user = req.user && await User.findById(req.user._id);
      if (!user) {
        res.status(401).json('Authentication Error');
        return;
      }
      req.user = { _id: user._id, username: user.username, isAdmin: user.isAdmin === true, loginTime: req.user.loginTime };
    } catch (err) {
      console.log(err);
      res.status(500).json('Server Error');
      return;
    }

    next();
  },
  // loginTime is when the password was typed. Renewing a login keeps the old one.
  signToken: function ({ email, username, _id, isAdmin = false }, loginTime = Date.now()) {
    const payload = { email, username, _id, isAdmin, loginTime };
    return jwt.sign({ data: payload }, secret, { expiresIn: expiration });
  },
};
