/**
 * Catalog Seeding Service (Topics & Fallacies)
 * -----------------------------------------------------------
 * Populates the `topics` and `fallacies` MongoDB collections with defaults
 * on startup. Non-destructive: existing documents are never overwritten or deleted.
 */
const Topic = require('../models/Topic.model');
const Fallacy = require('../models/Fallacy.model');

const DEFAULT_TOPICS = [
  { title: 'Social media does more harm than good', category: 'social', difficulty: 'beginner', icon: '📱', tags: ['technology', 'society'], debateCount: 1240, isFeatured: true },
  { title: 'Artificial intelligence will eliminate more jobs than it creates', category: 'technology', difficulty: 'intermediate', icon: '🤖', tags: ['AI', 'economy'], debateCount: 980, isFeatured: true },
  { title: 'Universal Basic Income should be implemented globally', category: 'economics', difficulty: 'advanced', icon: '💰', tags: ['economics', 'policy'], debateCount: 756, isFeatured: true },
  { title: 'Climate change is the most pressing issue of our time', category: 'environment', difficulty: 'intermediate', icon: '🌍', tags: ['environment', 'policy'], debateCount: 1100 },
  { title: 'Capital punishment should be abolished worldwide', category: 'ethics', difficulty: 'advanced', icon: '⚖️', tags: ['ethics', 'law'], debateCount: 634 },
  { title: 'Space exploration is worth the investment', category: 'science', difficulty: 'intermediate', icon: '🚀', tags: ['science', 'economics'], debateCount: 890 },
  { title: 'Democracy is the best form of government', category: 'politics', difficulty: 'advanced', icon: '🗳️', tags: ['politics', 'philosophy'], debateCount: 1450 },
  { title: 'Genetic engineering of humans should be permitted', category: 'ethics', difficulty: 'expert', icon: '🧬', tags: ['science', 'ethics'], debateCount: 423 },
  { title: 'Online education is superior to traditional education', category: 'social', difficulty: 'beginner', icon: '📚', tags: ['education', 'technology'], debateCount: 1678 },
  { title: 'Cryptocurrency will replace traditional banking', category: 'economics', difficulty: 'intermediate', icon: '₿', tags: ['finance', 'technology'], debateCount: 789 },
  { title: 'Veganism is the most ethical diet', category: 'ethics', difficulty: 'beginner', icon: '🌱', tags: ['ethics', 'environment'], debateCount: 2100 },
  { title: 'Nuclear energy is essential for a sustainable future', category: 'environment', difficulty: 'advanced', icon: '⚛️', tags: ['energy', 'environment'], debateCount: 567 },
];

const DEFAULT_FALLACIES = [
  {
    type: 'ad_hominem',
    name: 'Ad Hominem',
    category: 'relevance',
    description: 'Attacking the person making the argument rather than the argument itself.',
    shortDescription: 'Personal attack instead of addressing the argument',
    example: '"You\'re too young to understand economics, so your point is invalid."',
    correctedExample: '"Your economic argument has a flaw: it doesn\'t account for inflation rates."',
    severity: 'high',
    color: '#9B5F69',
    icon: '👤',
  },
  {
    type: 'strawman',
    name: 'Straw Man',
    category: 'relevance',
    description: "Misrepresenting someone's argument to make it easier to attack.",
    shortDescription: 'Distorting an argument to make it easier to defeat',
    example: '"So you want to cut military spending? You want us to be defenseless!"',
    correctedExample: '"I disagree with cutting military spending because it could reduce our defensive capabilities."',
    severity: 'high',
    color: '#997744',
    icon: '🎭',
  },
  {
    type: 'slippery_slope',
    name: 'Slippery Slope',
    category: 'presumption',
    description: 'Assuming one event will inevitably lead to extreme consequences without justification.',
    shortDescription: 'Assuming extreme consequences without evidence',
    example: '"If we allow same-sex marriage, next people will want to marry animals."',
    correctedExample: '"Changing marriage laws could have various social implications worth examining."',
    severity: 'medium',
    color: '#6D6F94',
    icon: '📉',
  },
  {
    type: 'appeal_to_emotion',
    name: 'Appeal to Emotion',
    category: 'relevance',
    description: 'Manipulating emotions rather than using logical reasoning to support a claim.',
    shortDescription: 'Using emotions instead of logic',
    example: '"Think of the children! We must ban this immediately!"',
    correctedExample: '"Research shows this policy negatively impacts child development in these specific ways."',
    severity: 'medium',
    color: '#9C6D82',
    icon: '💔',
  },
  {
    type: 'false_dilemma',
    name: 'False Dilemma',
    category: 'presumption',
    description: 'Presenting only two options when more alternatives exist.',
    shortDescription: 'Limiting choices to only two when more exist',
    example: '"You\'re either with us or against us."',
    correctedExample: '"There are several positions one could take on this issue, including..."',
    severity: 'high',
    color: '#5B7E8E',
    icon: '⚖️',
  },
  {
    type: 'bandwagon',
    name: 'Bandwagon',
    category: 'relevance',
    description: 'Arguing something is true or good because many people believe or do it.',
    shortDescription: 'Appeal to popularity',
    example: '"Everyone is investing in crypto, so it must be a good investment."',
    correctedExample: '"Cryptocurrency has shown X% returns over Y period, though with significant volatility."',
    severity: 'medium',
    color: '#4F7D70',
    icon: '🚂',
  },
  {
    type: 'hasty_generalization',
    name: 'Hasty Generalization',
    category: 'presumption',
    description: 'Drawing broad conclusions from a small or unrepresentative sample.',
    shortDescription: 'Overgeneralizing from limited examples',
    example: '"I met two rude people from that city, so everyone there must be rude."',
    correctedExample: '"Based on a representative survey of 1000 residents, the city has a hospitality rating of..."',
    severity: 'medium',
    color: '#9C715B',
    icon: '🔍',
  },
  {
    type: 'appeal_to_authority',
    name: 'Appeal to Authority',
    category: 'relevance',
    description: "Using an authority figure's opinion as evidence without proper context.",
    shortDescription: 'Citing authority without proper evidence',
    example: '"A famous actor said vaccines are dangerous, so they must be."',
    correctedExample: '"According to peer-reviewed studies published in The Lancet, vaccines show..."',
    severity: 'low',
    color: '#637899',
    icon: '👑',
  },
  {
    type: 'circular_reasoning',
    name: 'Circular Reasoning',
    category: 'formal',
    description: 'Using the conclusion as a premise in the argument (begging the question).',
    shortDescription: 'Using the conclusion as evidence for itself',
    example: '"The Bible is true because God wrote it, and we know God wrote it because the Bible says so."',
    correctedExample: '"Historical and archaeological evidence supports several accounts, such as..."',
    severity: 'high',
    color: '#9A6363',
    icon: '🔄',
  },
  {
    type: 'red_herring',
    name: 'Red Herring',
    category: 'relevance',
    description: 'Introducing irrelevant information to distract from the main argument.',
    shortDescription: 'Distracting with irrelevant information',
    example: '"Why worry about climate change when there\'s so much poverty in the world?"',
    correctedExample: '"Both climate change and poverty are critical issues that require simultaneous attention."',
    severity: 'medium',
    color: '#726E94',
    icon: '🐟',
  },
];

async function seedCatalogIfNeeded() {
  let topicsInserted = 0;
  let fallaciesInserted = 0;

  for (const t of DEFAULT_TOPICS) {
    const exists = await Topic.findOne({ title: t.title }).select('_id').lean();
    if (!exists) {
      await Topic.create(t);
      topicsInserted++;
    }
  }

  for (const f of DEFAULT_FALLACIES) {
    const exists = await Fallacy.findOne({ type: f.type }).select('_id').lean();
    if (!exists) {
      await Fallacy.create(f);
      fallaciesInserted++;
    }
  }

  if (topicsInserted > 0 || fallaciesInserted > 0) {
    console.log(`✅ Catalog seed complete: ${topicsInserted} topics, ${fallaciesInserted} fallacies inserted.`);
  } else {
    console.log('✅ Catalog DB already seeded — skipped.');
  }
}

module.exports = { seedCatalogIfNeeded };
