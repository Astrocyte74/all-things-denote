import type { Category, Rule, BonusItem } from '@/types';

export const rules: Rule[] = [
  {
    id: 'rule-1',
    title: 'Photo Hunt',
    description: 'Swap jobs each round. One person reads, one spots a find and one takes the photo.\nDifferent answers work. Be ready to point out the detail that convinced you.',
    icon: '📸'
  },
  {
    id: 'rule-2',
    title: 'Safety First',
    description: '• Walk, don\'t run\n• Stay with your group at all times\n• Be aware of your surroundings',
    icon: '🚶'
  },
  {
    id: 'rule-3',
    title: 'Be Respectful',
    description: 'Give shoppers room and leave products on the shelf.\nKeep people and private details out of photos. Where photos aren’t allowed, talk through your find and tap Mark as done.',
    icon: '❤️'
  },
  {
    id: 'rule-4',
    title: 'Choose Your Path',
    description: '• Each team should pick a different path (A, B, C, D, E, or F)\n• Tap "Change Path" to switch your path\n• Different paths = different challenge orders',
    icon: '🗺️'
  },
  {
    id: 'rule-5',
    title: 'Invite Friends',
    description: '• Scan the QR code to share this scavenger hunt\n• Each team needs at least one phone with the app\n• More teams = more fun!',
    icon: '📱'
  }
];

export const categories: Category[] = [
  {
    id: 'faith',
    title: 'Faith & Light',
    icon: 'Lightbulb',
    color: 'from-blue-500 to-cyan-400',
    challenges: [
      {
        id: 'challenge-1',
        number: 1,
        title: 'A light with a job',
        photoTarget: 'Catch a light and the thing it helps you see in the same photo. Can we guess its job?',
        photoHint: 'Look inside a lit display or follow a patch of light to the shelf it falls on.',
        gospelConnection: 'Point to what the light reveals. How could you help someone else get noticed for something good they did?',
        scripture: 'Matthew 5:14–16',
        completed: false
      },
      {
        id: 'challenge-2',
        number: 2,
        title: 'What keeps it going?',
        photoTarget: 'Find something that needs power. Photograph one clue to what makes it work.',
        photoHint: 'A battery symbol, a cord in a picture or a handle someone turns could give it away.',
        gospelConnection: 'When your own energy runs low, what helps you feel close to Heavenly Father?',
        completed: false
      },
      {
        id: 'challenge-3',
        number: 3,
        title: 'The tiniest clue',
        photoTarget: 'Zoom in on a detail most shoppers walk right past. Can a teammate guess the item from that detail?',
        photoHint: 'Try the pattern on a lid, a stitch or a tiny picture on a box. Leave it on the shelf.',
        gospelConnection: 'What did you miss at first? How could you help a quiet teammate get a turn to share an idea?',
        completed: false
      }
    ]
  },
  {
    id: 'choices',
    title: 'Choices & Agency',
    icon: 'Target',
    color: 'from-purple-500 to-pink-400',
    challenges: [
      {
        id: 'challenge-4',
        number: 4,
        title: 'One budget, two choices',
        photoTarget: 'Find two things that cost about the same. Your team can give just one to a new neighbor. Show both if you can.',
        photoHint: 'Look along one shelf for similar price tags. If both items won’t fit, show the one you’d give.',
        gospelConnection: 'What would you ask the neighbor before choosing? How might their answer change your mind?',
        completed: false
      },
      {
        id: 'challenge-5',
        number: 5,
        title: 'A warning worth reading',
        photoTarget: 'Photograph a warning that could change what someone does next. Make the important part easy to spot.',
        photoHint: 'Look for a symbol, bold print or a sign on the floor. Keep other shoppers out of the frame.',
        gospelConnection: 'What mistake could this prevent? How could you warn a friend about a risky choice without embarrassing them?',
        completed: false
      },
      {
        id: 'challenge-6',
        number: 6,
        title: 'What’s holding it together?',
        photoTarget: 'Find the tiny feature keeping something from spilling, breaking or getting lost. Show just how it protects it.',
        photoHint: 'Look for a seal, a strap or padding. See if you can spot it without touching anything.',
        gospelConnection: 'Imagine this piece is missing. What little thing can you do to protect a friend’s trust?',
        completed: false
      }
    ]
  },
  {
    id: 'service',
    title: "Christ's Love",
    icon: 'Heart',
    color: 'from-red-500 to-orange-400',
    challenges: [
      {
        id: 'challenge-7',
        number: 7,
        title: 'A rough day',
        photoTarget: 'Imagine a friend missed out on something they really wanted. Find an ordinary item that could help you spend time with them.',
        photoHint: 'Look for something two people could share, make or play together.',
        gospelConnection: 'Suppose your friend doesn’t feel like talking. How could you use what you found to show the Savior’s love?',
        completed: false
      },
      {
        id: 'challenge-8',
        number: 8,
        title: 'I can do it myself',
        photoTarget: 'Spot a feature that helps someone do a task on their own. Frame the part that makes the job easier.',
        photoHint: 'A big grip, an easy-open tab or a picture instead of words can help.',
        gospelConnection: 'Who might find this useful? How would you adapt this hunt so a younger child could join in?',
        completed: false
      },
      {
        id: 'challenge-9',
        number: 9,
        title: 'A gift with a backstory',
        photoTarget: 'Find a gift that would make one person laugh or smile. Put the detail that reminds you of them in the center.',
        photoHint: 'Try a favorite color, a hobby or something from a joke you share.',
        gospelConnection: 'What would a stranger miss about this gift? How do you think Jesus shows that He knows each person?',
        completed: false
      }
    ]
  },
  {
    id: 'scriptures',
    title: 'Scriptures & Spiritual Growth',
    icon: 'BookOpen',
    color: 'from-green-500 to-emerald-400',
    challenges: [
      {
        id: 'challenge-10',
        number: 10,
        title: 'The step you’d skip',
        photoTarget: 'Find a set of directions. Photograph the step someone in a hurry might skip.',
        photoHint: 'Look for a picture showing how to open, prepare, wash or store something.',
        gospelConnection: 'What might go wrong if you skipped that step? What teaching of Jesus is easy to skip when you’re in a hurry?',
        completed: false
      },
      {
        id: 'challenge-11',
        number: 11,
        title: 'No words allowed',
        photoTarget: 'Find a picture or symbol that teaches something. Leave the words out of the shot and let a teammate decode it.',
        photoHint: 'Look for arrows, a recycling symbol or a little drawing on a label.',
        gospelConnection: 'How did you work out the message? What symbol would you draw for “love one another”?',
        completed: false
      },
      {
        id: 'challenge-12',
        number: 12,
        title: 'A little every day',
        photoTarget: 'Find something that takes regular care or practice. Show a clue to what someone would do with it tomorrow.',
        photoHint: 'Think of a plant, a toothbrush or something used for practice.',
        gospelConnection: 'What would a week of care change? Pick one small way to practice faith that would fit into an ordinary morning.',
        completed: false
      }
    ]
  },
  {
    id: 'community',
    title: 'The Plan of Salvation',
    icon: 'Globe',
    color: 'from-yellow-500 to-amber-400',
    challenges: [
      {
        id: 'challenge-13',
        number: 13,
        title: 'Before anyone wakes up',
        photoTarget: 'Find a clue to a job someone might do before the rest of a household gets up.',
        photoHint: 'Think about getting breakfast ready, feeding a pet or packing a bag.',
        gospelConnection: 'How can a small act of love make home feel more like heaven? What could you do tonight to make someone’s morning easier?',
        completed: false
      },
      {
        id: 'challenge-14',
        number: 14,
        title: 'Lost on aisle three',
        photoTarget: 'Pretend this is your first visit. Show a sign and the direction it would send you in one shot.',
        photoHint: 'Try a hanging aisle number, a department picture or an arrow. Stand to one side.',
        gospelConnection: 'What helps you find your way back to Heavenly Father? How could you help someone who feels lost at church?',
        completed: false
      },
      {
        id: 'challenge-15',
        number: 15,
        title: 'Worth repairing',
        photoTarget: 'Find something that could mend a tear, fill a gap or join pieces. Let the group guess what broke.',
        photoHint: 'Look for a roll, a tube or a box with a picture of a repair.',
        gospelConnection: 'Imagine you hurt a friend. What could you do after saying sorry? How could Jesus help you take that step?',
        completed: false
      }
    ]
  }
];

export const bonusItems: BonusItem[] = [
  {
    id: 'bonus-1',
    title: 'Two clues, one find',
    hint: 'Choose one photo. Make a case for using it to solve a second clue.',
    connection: 'Let a teammate argue for the other clue. Which detail supports each idea?',
    icon: '📷',
    color: 'from-blue-400 to-blue-600'
  },
  {
    id: 'bonus-2',
    title: 'Guess the clue',
    hint: 'Cover the title of a photo and give the other team three guesses.',
    connection: 'Which detail gave it away? Did their guess give you a new way to think about the picture?',
    icon: '🔍',
    color: 'from-gray-200 to-gray-400'
  },
  {
    id: 'bonus-3',
    title: 'The invisible job',
    hint: 'Look through your photos for work someone did before the store opened.',
    connection: 'Tell the story of that job in ten seconds. What could you do to leave less work for the next person?',
    icon: '🤲',
    color: 'from-red-400 to-red-600'
  },
  {
    id: 'bonus-4',
    title: 'Tomorrow’s reminder',
    hint: 'Pick something in a photo that you will probably see again tomorrow.',
    connection: 'Finish this promise aloud or quietly to yourself. “When I see it, I’ll…”',
    icon: '🗓️',
    color: 'from-purple-400 to-purple-600'
  }
];
