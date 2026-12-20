const router = require('express').Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const SORTS = {
  new: { createdAt: -1 },
  liked: { likeCount: -1, createdAt: -1 },
  commented: { commentCount: -1, createdAt: -1 },
};

// Public feed with pagination: /api/posts?page=1&limit=10&sort=new|liked|commented
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 30);
  const sort = SORTS[req.query.sort] || SORTS.new;
  const [posts, total] = await Promise.all([
    Post.aggregate([
      { $addFields: { likeCount: { $size: '$likes' }, commentCount: { $size: '$comments' } } },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ]),
    Post.countDocuments(),
  ]);
  res.json({ posts, page, hasMore: page * limit < total });
});

// Create post: text OR image is enough
router.post('/', auth, async (req, res) => {
  const text = (req.body.text || '').trim();
  const imageUrl = req.body.imageUrl || '';
  if (!text && !imageUrl) return res.status(400).json({ message: 'Add some text or an image' });
  const post = await Post.create({ author: req.user.id, username: req.user.username, text, imageUrl });
  res.status(201).json(post);
});

// Toggle like
router.post('/:id/like', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const i = post.likes.findIndex((l) => String(l.userId) === req.user.id);
  if (i >= 0) post.likes.splice(i, 1);
  else post.likes.push({ userId: req.user.id, username: req.user.username });
  await post.save();
  res.json(post);
});

// Add comment
router.post('/:id/comments', auth, async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  post.comments.push({ userId: req.user.id, username: req.user.username, text });
  await post.save();
  res.json(post);
});

// Share counter (+1 each time someone shares)
router.post('/:id/share', async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { shares: 1 } }, { new: true });
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
});

// Profile stats for the logged-in user
router.get('/stats/me', auth, async (req, res) => {
  const mine = await Post.find({ author: req.user.id }, 'likes comments');
  res.json({
    posts: mine.length,
    likes: mine.reduce((a, p) => a + p.likes.length, 0),
    comments: mine.reduce((a, p) => a + p.comments.length, 0),
  });
});

module.exports = router;
