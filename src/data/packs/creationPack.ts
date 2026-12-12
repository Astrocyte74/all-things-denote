import type { GamePack, Category, Rule, BonusItem, Path } from '@/types';

// ── Creation Quest ──────────────────────────────────────────────────────────
// An outdoors/nature gospel-analogies pack: find evidences of the Creator in
// the natural world. Same engine as the store scavenger hunt; new content.

const rules: Rule[] = [
  {
    id: 'rule-1',
    title: 'Photo Hunt',
    description:
      'Trade roles after each photo. Let a new teammate spot the next detail.\nUse what this season gives you. Tracks, bare branches and dry seed heads count too.',
    icon: '📸',
  },
  {
    id: 'rule-2',
    title: 'Stay Safe',
    description:
      '• Stay on marked trails and with your group\n• Watch your footing on rocks and slopes\n• Keep a respectful distance from any wildlife',
    icon: '🥾',
  },
  {
    id: 'rule-3',
    title: 'Respect Creation',
    description:
      "• Leave plants and animals where they are - take only pictures\n• Don't litter or break living branches\n• Treat the outdoors like sacred ground",
    icon: '🌿',
  },
  {
    id: 'rule-4',
    title: 'Choose Your Path',
    description:
      '• Each team picks a different path (A, B, C, D, E, or F)\n• Tap "Change Path" to switch your path\n• Different paths = different challenge orders',
    icon: '🗺️',
  },
  {
    id: 'rule-5',
    title: 'Invite Friends',
    description:
      '• Scan the QR code to share this quest\n• Each team needs at least one phone with the app\n• More teams = more fun!',
    icon: '📱',
  },
];

const categories: Category[] = [
  {
    id: 'light',
    title: 'Light & Sky',
    icon: 'Sun',
    color: 'from-amber-400 to-yellow-300',
    challenges: [
      {
        id: 'c-1',
        number: 1,
        title: 'Where the light lands',
        photoTarget: 'Find a detail the light brings out. Get close enough to make the texture stand out.',
        photoHint: 'Try the ridges in bark, a vein in a leaf or the grain of a stone. Even cloudy light works.',
        gospelConnection: 'What did the light help you notice? How might seeing someone as Jesus sees them change the way you treat them?',
        scripture: 'John 8:12',
        completed: false,
      },
      {
        id: 'c-2',
        number: 2,
        title: 'Two shades, one picture',
        photoTarget: 'Split your picture into a lighter half and a darker half. Find the line where they meet.',
        photoHint: 'Try sky against branches, pale grass beside dark soil or two colors on one rock.',
        gospelConnection: 'What shows up better on the lighter side? What question about the gospel is a little clearer to you now?',
        scripture: 'D&C 50:24',
        completed: false,
      },
      {
        id: 'c-3',
        number: 3,
        title: 'Near and far',
        photoTarget: 'Stand still and look up. Make something nearby look enormous next to something far away.',
        photoHint: 'Line up a twig with a distant hill or the corner of a building. Keep the sun out of the shot.',
        gospelConnection: 'How did your camera change the size of things? What would you like to ask the Creator about this view?',
        scripture: 'Psalm 8:3–4',
        completed: false,
      },
    ],
  },
  {
    id: 'water',
    title: 'Water & Weather',
    icon: 'Droplet',
    color: 'from-sky-500 to-cyan-400',
    challenges: [
      {
        id: 'c-4',
        number: 4,
        title: 'Water was here',
        photoTarget: 'Look for water or a mark it left behind. Give another team enough evidence to guess where it went.',
        photoHint: 'Try a drip line, a dry channel, ice or a stain. In a dry spot, show where a drop would roll.',
        gospelConnection: 'Trace the water’s path. Why might Jesus have chosen something we need every day to teach about living water?',
        scripture: 'John 4:13–14',
        completed: false,
      },
      {
        id: 'c-5',
        number: 5,
        title: 'Waiting for a drink',
        photoTarget: 'Choose a living thing. Show where water would reach it first if it rained right now.',
        photoHint: 'A patch of moss, bare branches or grass beside the path will do.',
        gospelConnection: 'Where could the water go from there? What helps you turn to God when you feel worn out?',
        scripture: 'Psalm 42:1–2',
        completed: false,
      },
      {
        id: 'c-6',
        number: 6,
        title: 'Can you photograph the wind?',
        photoTarget: 'Find something that could tell you which way the wind is blowing. Can we tell from a still photo?',
        photoHint: 'Watch a thin branch, tall grass or a cloud. If it’s calm, show what would move first.',
        gospelConnection: 'What gives the wind away? What clues would tell a visitor that people here care about each other?',
        completed: false,
      },
    ],
  },
  {
    id: 'growth',
    title: 'Growth & Seeds',
    icon: 'Sprout',
    color: 'from-green-500 to-lime-400',
    challenges: [
      {
        id: 'c-7',
        number: 7,
        title: 'A tiny beginning',
        photoTarget: 'Find the start of something bigger. Leave space in the photo for what it might grow into.',
        photoHint: 'Look for a bud, seed or the tip of a branch. Try the smallest plant you can spot from the path.',
        gospelConnection: 'What might fill the empty space one day? What would give a little seed of faith a chance to grow?',
        scripture: 'Alma 32:27–28',
        completed: false,
      },
      {
        id: 'c-8',
        number: 8,
        title: 'Where the branches split',
        photoTarget: 'Follow one stem or branch until it splits. Frame the spot where two parts head in different directions.',
        photoHint: 'Try a fork in a bare tree, the veins in a leaf or a tuft of grass. Leave it growing.',
        gospelConnection: 'What do both sides still share? How could two people follow Christ in different ways and still help each other?',
        completed: false,
      },
      {
        id: 'c-9',
        number: 9,
        title: 'Guess who’s hungry',
        photoTarget: 'Find a possible meal for a wild creature. Leave the diner out of the picture so the group can guess.',
        photoHint: 'Try a seed head, grass or a leaf with a bite missing. Look from the path and leave it there.',
        gospelConnection: 'Who might eat here? Jesus spoke about trees bearing good fruit. What good could come from something your team does today?',
        scripture: '3 Nephi 14:17',
        completed: false,
      },
    ],
  },
  {
    id: 'earth',
    title: 'Earth & Stone',
    icon: 'Mountain',
    color: 'from-violet-500 to-purple-400',
    challenges: [
      {
        id: 'c-10',
        number: 10,
        title: 'What carries the weight?',
        photoTarget: 'Fit something heavy and the ground or stone supporting it in one photo. Start at the bottom.',
        photoHint: 'Look where a boulder, a bench leg or the base of a wall meets the ground.',
        gospelConnection: 'Which part takes the weight? If a friend were being teased, what teaching of Jesus could guide your next move?',
        scripture: 'Helaman 5:12',
        completed: false,
      },
      {
        id: 'c-11',
        number: 11,
        title: 'Around the bend',
        photoTarget: 'Frame a path so we can guess where it goes after it leaves the picture.',
        photoHint: 'Look for a worn strip, a bend in the sidewalk or tracks through snow. Stay on your route.',
        gospelConnection: 'What would guide you past the edge of the photo? What is one next step someone could take to follow Jesus?',
        scripture: '2 Nephi 31:18–19',
        completed: false,
      },
      {
        id: 'c-12',
        number: 12,
        title: 'Nature’s pattern',
        photoTarget: 'Find a shape that repeats at least three times in nature. Fill the frame and let someone count.',
        photoHint: 'Scan for stripes in stone, lines in bark, needles on a branch or pebbles along the trail.',
        gospelConnection: 'Where does the pattern repeat or change? What would you ask the Creator about this design?',
        scripture: 'Alma 30:44',
        completed: false,
      },
    ],
  },
  {
    id: 'creatures',
    title: 'Creatures & Movement',
    icon: 'Bird',
    color: 'from-rose-500 to-pink-400',
    challenges: [
      {
        id: 'c-13',
        number: 13,
        title: 'A bird’s hideout',
        photoTarget: 'Pick a place where a bird could rest out of the weather. Show what would shelter it from above.',
        photoHint: 'Look from a distance for branches, a ledge or a roof edge. Leave nests alone.',
        gospelConnection: 'What would make this a good place to rest? Who could use a quiet place to belong in your group?',
        scripture: 'Matthew 6:26',
        completed: false,
      },
      {
        id: 'c-14',
        number: 14,
        title: 'An animal was here',
        photoTarget: 'Photograph a sign an animal left behind. If you can’t spot one, show the first place you’d look.',
        photoHint: 'Look from the trail for a web, a print, a chewed leaf or a gap under a hedge.',
        gospelConnection: 'Which creature might have been here? Job invites us to learn from animals. What could this one teach you?',
        scripture: 'Job 12:7–10',
        completed: false,
      },
      {
        id: 'c-15',
        number: 15,
        title: 'Ten seconds of change',
        photoTarget: 'Watch one spot for ten seconds. Capture a change, or a clue that something moved before you got there.',
        photoHint: 'Look for a ripple, a drifting shadow or the trail of a fallen leaf. Try a wide view if the ground is still.',
        gospelConnection: 'What happened just before or after the picture? What would you thank God for in this scene?',
        completed: false,
      },
    ],
  },
];

const bonusItems: BonusItem[] = [
  {
    id: 'cb-1',
    title: 'The tiny tour',
    hint: 'Choose a patch of ground the size of your shoe. Count the textures you can see.',
    connection: 'Give a ten-second tour of this tiny world. Which detail made you stop and give thanks?',
    icon: '🔍',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'cb-2',
    title: 'Six months later',
    hint: 'Choose a photo. Imagine standing in that spot six months from now.',
    connection: 'What would change? What would still tell you it’s the same spot?',
    icon: '🍂',
    color: 'from-sky-400 to-blue-500',
  },
  {
    id: 'cb-3',
    title: 'Roommates',
    hint: 'Use a photo to find two living things that might share the same space.',
    connection: 'How could one help the other? What could you do for someone you share a space with?',
    icon: '🌿',
    color: 'from-green-400 to-emerald-500',
  },
  {
    id: 'cb-4',
    title: 'The sound of the scene',
    hint: 'Pick a photo. Recreate a sound you heard there, or one you imagine at night.',
    connection: 'Let a teammate guess the photo. What would you have missed if you’d only used your eyes?',
    icon: '👀',
    color: 'from-violet-400 to-purple-500',
  },
];

const paths: Path[] = [
  { id: 'A', name: 'Path A - Forward Journey', description: 'Begin with Light and journey through each theme in order', order: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
  { id: 'B', name: 'Path B - Reverse Exploration', description: 'Begin with the creatures and work backwards', order: [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
  { id: 'C', name: 'Path C - Inside-Out', description: 'Start in the middle and alternate directions', order: [8, 9, 7, 10, 6, 11, 5, 12, 4, 13, 3, 14, 2, 15, 1] },
  { id: 'D', name: 'Path D - Theme Shuffle', description: 'Visit one clue from each theme, then circle through them again', order: [1, 4, 7, 10, 13, 2, 5, 8, 11, 14, 3, 6, 9, 12, 15] },
  { id: 'E', name: 'Path E - Alternating Focus', description: 'Switch between early and late challenges', order: [1, 15, 2, 14, 3, 13, 4, 12, 5, 11, 6, 10, 7, 9, 8] },
  { id: 'F', name: 'Path F - Surprise Mix', description: 'A mixed order for maximum variety', order: [7, 2, 12, 9, 4, 15, 6, 11, 1, 10, 3, 14, 8, 5, 13] },
];

const categoryTheme: GamePack['categoryTheme'] = {
  light: { main: '#FFB020', edge: '#D98F00', soft: '#FFF4D9', text: '#8A5B00', btn: 'btn-sun', art: 'c-light', emoji: '☀️' },
  water: { main: '#38B6FF', edge: '#1E93DB', soft: '#E0F3FF', text: '#0F6FA8', btn: 'btn-sky', art: 'c-water', emoji: '💧' },
  growth: { main: '#2FBF71', edge: '#22995A', soft: '#DFF6E9', text: '#157A47', btn: 'btn-leaf', art: 'c-growth', emoji: '🌱' },
  earth: { main: '#7A6CF0', edge: '#5A4BD8', soft: '#ECE9FF', text: '#453AA4', btn: 'btn-grape', art: 'c-earth', emoji: '🏔️' },
  creatures: { main: '#FF6B6B', edge: '#E04848', soft: '#FFE7E4', text: '#A83232', btn: 'btn-coral', art: 'c-creatures', emoji: '🕊️' },
};

const bonusArt: GamePack['bonusArt'] = {
  'cb-1': { art: '', emoji: '🔍' },
  'cb-2': { art: '', emoji: '🍂' },
  'cb-3': { art: '', emoji: '🌿' },
  'cb-4': { art: '', emoji: '👀' },
};

export const creationPack: GamePack = {
  id: 'creation',
  naming: {
    label: 'Nature names',
    titles: [
      'Signs of Creation', 'Signs of the Creator', 'The Wonder Walk', 'Small Wonders',
      'Under One Sky', 'Let There Be Light', 'The Nature Photo Hunt', 'Footprints of Creation',
      'From Seed to Sky', 'Out on the Trail', 'A World of Wonder', 'Look a Little Closer',
      'All Things Denote', 'Wild About Creation', 'The Great Outdoors', 'The Living Earth',
    ],
    teams: [
      'Trail Blazers', 'Wildflowers', 'River Otters', 'Golden Eagles', 'Mountain Goats',
      'The Fireflies', 'Team Redwood', 'Rock Hoppers', 'Sun Chasers', 'Pinecone Patrol',
      'The Hummingbirds', 'Creek Crew', 'Cloud Watchers', 'Mighty Oaks', 'The Foxes',
      'Aspen Grove', 'Sky Scouts', 'Bumblebees', 'The Acorns', 'Forest Friends',
      'Storm Chasers', 'The Badgers', 'Moss Bosses', 'The Silver Owls', 'Team Sunrise',
      'Busy Beavers', 'The Evergreens', 'Wind Riders', 'Canyon Crew', 'The Muddy Boots',
      'Snow Leopards', 'The Seedlings', 'Blue Jays', 'The Sunflowers', 'Summit Seekers',
      'Glacier Guides', 'The Ant Colony', 'The Tide Pools', 'The Stargazers', 'Team Thunder',
      'The Sandstones', 'The Dragonflies', 'Pebble Pals', 'The Dandelions', 'Rainbow Rangers',
      'The Black Bears', 'The Leaf Peepers', 'Cloud Nine', 'The Grasshoppers', 'The Waterfalls',
    ],
  },
  library: { summary: 'Head outside and discover signs of the Creator.', label: 'Nature & wonder', color: '#2FBF71', soft: '#DFF6E9' },
  title: 'Creation Quest',
  tagline: 'Gospel Truths in the Outdoors · Youth Activity',
  setting: 'the outdoors',
  locationLabel: 'Outdoors',
  mascotArt: 'c-mascot', // Creation Quest mascot; emoji fallback shows until the WebP is published
  mascotEmoji: '🌿',
  mascotAlt: 'Creation Quest mascot — a magnifying glass over a sprouting leaf',
  scriptureCitation: 'Psalm 19:1',
  scriptureQuote: '“The heavens declare the glory of God; and the firmament sheweth his handywork.”',
  blurb:
    'Head outside and capture 15 photos of God’s creations — each one a clue that points back to its Creator.',
  discussionPrompt: 'Show a detail you nearly walked past. Give everyone a few seconds to look, then ask what they noticed that you missed. What would you thank God for on this walk?',
  statChips: [
    { emoji: '📸', label: '15 photos' },
    { emoji: '👥', label: '6 team paths' },
    { emoji: '📱', label: 'Bring a phone' },
  ],
  rules,
  categories,
  bonusItems,
  paths,
  categoryTheme,
  bonusArt,
};
