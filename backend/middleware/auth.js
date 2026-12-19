const jwt = require('jsonwebtoken');

// Requires a valid "Authorization: Bearer <token>" header
module.exports = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username }
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again' });
  }
};
