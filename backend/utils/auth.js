const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).send({ error:'no token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).send({ error:'invalid token' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).send({ error:'invalid token' });
  }
}

module.exports = { auth };
