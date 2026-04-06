module.exports = (req, res, next) => {
  if (req.method === 'POST' && req.url === '/api/items') {
    if (!req.body.name || req.body.name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }
    req.body.completed = false;
    req.body.createdAt = new Date().toISOString();
  }
  next();
};

