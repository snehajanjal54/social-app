const mongoose = require('mongoose');
// Collection 2: posts (likes and comments are embedded, so only two collections are used)
module.exports = mongoose.model('Post', new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, default: '', maxlength: 2000 },
  imageUrl: { type: String, default: '' },
  shares: { type: Number, default: 0 },
  likes: [{ userId: mongoose.Schema.Types.ObjectId, username: String, _id: false }],
  comments: [{
    userId: mongoose.Schema.Types.ObjectId,
    username: String,
    text: { type: String, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true }));
