/**
 * Topic Controller (`/api/topics`)
 * -----------------------------------------------------------
 * Reads curated debate topics directly from MongoDB (`Topic` model),
 * supporting optional `?category=`, `?difficulty=`, and `?search=` filters.
 */
const Topic = require('../models/Topic.model');

const getTopics = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { tags: regex }];
    }

    const docs = await Topic.find(filter)
      .sort({ isFeatured: -1, debateCount: -1 })
      .lean();

    const topics = docs.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      category: t.category,
      difficulty: t.difficulty,
      icon: t.icon,
      tags: t.tags || [],
      debateCount: t.debateCount || 0,
      description: t.description,
    }));

    res.json({ success: true, topics, total: topics.length });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ error: 'Failed to get topics' });
  }
};

module.exports = { getTopics };
