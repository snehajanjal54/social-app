const mongoose = require('mongoose');
// Collection 1: users
module.exports = mongoose.model('User', new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));
