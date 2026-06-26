const { Rating, Store } = require('../models');

// Normal user: submit a new rating for a store (one rating per user per store)
async function submitRating(req, res) {
  try {
    const { storeId, value } = req.body;

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const existing = await Rating.findOne({ where: { storeId, userId: req.user.id } });
    if (existing) {
      return res.status(409).json({
        message: 'You have already rated this store. Use the update endpoint to change your rating.',
      });
    }

    const rating = await Rating.create({ storeId, userId: req.user.id, value });
    return res.status(201).json({ rating });
  } catch (err) {
    return res.status(500).json({ message: 'Could not submit rating.', error: err.message });
  }
}

// Normal user: modify their previously submitted rating
async function updateRating(req, res) {
  try {
    const { storeId, value } = req.body;

    const rating = await Rating.findOne({ where: { storeId, userId: req.user.id } });
    if (!rating) {
      return res.status(404).json({ message: 'You have not yet rated this store.' });
    }

    rating.value = value;
    await rating.save();

    return res.json({ rating });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update rating.', error: err.message });
  }
}

module.exports = { submitRating, updateRating };
