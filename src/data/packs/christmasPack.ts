import { defineThemePack } from './defineThemePack';

export const christmasPack = defineThemePack({
  id: 'christmas', title: 'Christmas Store Hunt',
  tagline: 'Find the Christmas story in the aisles',
  setting: 'the store', locationLabel: 'At a large store',
  mascotArt: '', mascotEmoji: '🎄', mascotAlt: 'A Christmas tree topped with a star',
  scriptureCitation: 'Luke 2:10',
  scriptureQuote: '“I bring you good tidings of great joy, which shall be to all people.”',
  blurb: 'Can you find a king’s crown in the kitchen aisle? Explore six departments, solve two clues in each and discover reminders of Jesus Christ in unexpected places.',
  naming: {
    label: 'Christmas names',
    titles: [
      'Christmas Store Hunt', 'Follow the Star', 'Bethlehem in the Aisles', 'A Night of Wonder',
      'Christmas in the Aisles', 'The Great Gift Hunt', 'Light of the World', 'Christmas Clue Quest',
      'Good Tidings in Groceries', 'Joy to the World', 'The Bethlehem Trail', 'Find the Light',
      'The Christmas Photo Hunt', 'A Star in the East', 'The First Christmas', 'Gifts of Christmas',
    ],
    teams: [
      'Star Chasers', 'Silent Knights', 'Cocoa Crew', 'Sleigh Squad', 'Bethlehem Bound',
      'Gift Wrappers', 'The Innkeepers', 'Jingle Jam', 'Tinsel Titans', 'Joy Riders',
      'Midnight Shepherds', 'The Carolers', 'Snow Patrol', 'Manger Rangers', 'Candy Canes',
      'Angel Choir', 'The Drummers', 'North Pole Ninjas', 'Good News Crew', 'The Wise Ones',
      'Silver Bells', 'The Star Gazers', 'Ginger Snaps', 'Reindeer Racers', 'Noel Patrol',
      'Sheep Seekers', 'The Nutcrackers', 'Team Evergreen', 'Snowball Squad', 'Golden Halos',
      'The Magi', 'Peppermint Pals', 'The Tree Toppers', 'Candle Keepers', 'Jolly Jumpers',
      'Stable Stars', 'Cookie Bandits', 'The Snow Angels', 'Ribbon Racers', 'Camel Caravan',
      'Team Tidings', 'The Stockings', 'Jingle Joggers', 'The Gift Givers', 'Polar Pals',
      'Frosty Foxes', 'Twinkle Lights', 'The Bell Ringers', 'The First Noel', 'Holly Rollers',
    ],
  },
  library: { summary: 'Discover the Christmas story in everyday items. Solve two clues in each of six departments.', label: 'Christmas story', color: '#F48F8F', soft: '#FFF0E8' },
  discussionPrompt: 'Show your most surprising find without saying which clue it solved. Can another team guess how it connects to Jesus Christ? Then tell them what you saw in it.',
  rules: [
    { id: 'rule-1', icon: '📸', title: 'Two clues per stop', description: 'Follow the department name at the top of each clue. Take turns spotting and explaining finds.\nMissing a department? Try a nearby shelf or a picture on a package.' },
    { id: 'rule-2', icon: '🚶', title: 'Leave room for shoppers', description: 'Walk together and keep aisles clear. Leave everything on the shelf. There’s nothing to buy.\nIf an aisle is busy, skip ahead and come back.' },
    { id: 'rule-3', icon: '❤️', title: 'Respect store rules', description: 'Check with your leader before taking photos. Keep shoppers and staff out of the picture.\nNo photos allowed? Point out your find and tap “Mark as done.”' },
    { id: 'rule-5', icon: '📱', title: 'Invite friends', description: 'One phone per team is enough.' },
  ],
  // Rotate whole departments so teams start apart and finish both clues before moving on.
  buildPaths(departments) {
    return departments.map((department, index) => {
      const id = 'ABCDEF'[index];
      const stops = [...departments.slice(index), ...departments.slice(0, index)];
      return {
        id,
        startLocation: department.title,
        name: `Path ${id} - Start in ${department.title}`,
        description: `Solve two clues here, then head to ${stops[1].title}.`,
        order: stops.flatMap(stop => stop.challenges.map(clue => clue.number)),
      };
    });
  },
  groups: [
    {
      id: 'clothing', title: 'Clothing', emoji: '🧣', color: '#FFB020', soft: '#FFF4D9',
      challenges: [
        {
          id: 'star', title: 'A star or a guiding sign',
          photoTarget: 'Find a star you could wear. If the stars are hiding, find a sign that would guide a traveler to something warm to wear.',
          photoHint: 'Scan socks and pajamas for a star. A sign for coats or sweaters works too.',
          gospelConnection: 'The wise men followed a star to Jesus. Who has helped you find your way closer to Him? What did they do?',
          scripture: 'Matthew 2:9–10',
        },
        {
          id: 'cloth', title: 'Soft enough for a baby',
          photoTarget: 'Find something soft enough to wrap a baby in. Zoom in until a teammate can see the texture but has to guess the garment.',
          photoHint: 'Try the fuzzy cuff of a mitten, a fluffy hood or the tiny loops of a sock. Leave it on the rack.',
          gospelConnection: 'Mary wrapped Jesus in swaddling clothes. Imagine caring for Him that night. What small thing would you want to do for Him?',
          scripture: 'Luke 2:7',
        },
      ],
    },
    {
      id: 'groceries', title: 'Groceries', emoji: '🥛', color: '#2FBF71', soft: '#DFF6E9',
      challenges: [
        {
          id: 'shepherds', title: 'The missing animal',
          photoTarget: 'Find a food that took an animal’s help to make. Hide any animal pictures outside the frame. Can your team name the animal?',
          photoHint: 'Think about who made the honey or where the milk in a chocolate bar came from.',
          gospelConnection: 'Shepherds were working the night shift when an angel told them about Jesus. Who might still be working on Christmas night? How could you thank them?',
          scripture: 'Luke 2:8–11',
        },
        {
          id: 'good-news', title: 'A headline on a box',
          photoTarget: 'Borrow one big word from a food package. Use it in a six-word headline announcing the birth of Jesus.',
          photoHint: 'Look for words like “new,” “great” or “sweet.” Even a tiny word like “the” can get you started.',
          gospelConnection: 'Read your headline aloud. The angel said the news was for all people. Who might especially need to hear your headline this Christmas?',
          scripture: 'Luke 2:10–11',
        },
      ],
    },
    {
      id: 'kitchen', title: 'Kitchen', emoji: '🍴', color: '#38B6FF', soft: '#E0F3FF',
      challenges: [
        {
          id: 'light', title: 'Borrowed light',
          photoTarget: 'Catch a bright spot on a kitchen tool that makes no light of its own. Can you tell where the light came from?',
          photoHint: 'Look for a streak of light along a pan, a spoon or a glossy box. Keep faces out of reflections.',
          gospelConnection: 'Your find reflects light from somewhere else. When have you caught a glimpse of Christ’s love in something another person did?',
          scripture: 'John 1:4–5',
        },
        {
          id: 'king', title: 'A crown in disguise',
          photoTarget: 'Find a royal crown hiding in a kitchen item. Change your angle until the crown is all you see. Leave the item where it is.',
          photoHint: 'Try the points of a fork, the loops of a whisk or the fluted edge of a baking pan. A picture on the box counts.',
          gospelConnection: 'Isaiah calls Jesus the Prince of Peace. If you wore this crown, what could you say to help two friends stop arguing?',
          scripture: 'Isaiah 9:6–7',
        },
      ],
    },
    {
      id: 'toys', title: 'Toys & games', emoji: '🎲', color: '#F48F8F', soft: '#FFE7E4',
      challenges: [
        {
          id: 'gift', title: 'The gift that takes two',
          photoTarget: 'Find something that’s more fun with a partner. Show a detail on the box that suggests what the second person gets to do.',
          photoHint: 'Look for a second controller, two team colors, a ball to catch or a puzzle big enough to share.',
          gospelConnection: 'John tells us that God gave His Son because He loves us. Who would value your time more than this toy? What could you invite them to do for free?',
          scripture: 'John 3:16',
        },
        {
          id: 'peace', title: 'Silent night, noisy aisle',
          photoTarget: 'Make the most peaceful picture you can in the toy aisle. Zoom in until the noise and excitement of the other toys disappear.',
          photoHint: 'Look for a sleeping face, a tiny patch of sky on a box or one soft color on a stuffed animal.',
          gospelConnection: 'The angels spoke of peace on earth. What did you leave out of this picture? What could you set aside for a few minutes to make room for Christ?',
          scripture: 'Luke 2:13–14',
        },
      ],
    },
    {
      id: 'cards', title: 'Cards & wrap', emoji: '🎁', color: '#A59BFF', soft: '#ECE9FF',
      challenges: [
        {
          id: 'welcome', title: 'A card without words',
          photoTarget: 'Find a design on a card, bag or wrapping paper that says “You’re welcome here.” Tell the whole story without showing any words.',
          photoHint: 'Look for an open door, a warm light or a group with space for one more. A favorite color could welcome a particular friend.',
          gospelConnection: 'Luke tells us there was no room for Mary and Joseph at the inn. If someone arrived alone at your next activity, what would you do in the first minute?',
          scripture: 'Luke 2:7',
        },
        {
          id: 'song', title: 'Name that carol',
          photoTarget: 'Find a new design on a card, bag or wrapping paper that hints at a Christmas song. Can your teammates guess the tune without seeing the title?',
          photoHint: 'A bell, a tree or a night sky can suggest a song. Even plain white paper could stand in for snow.',
          gospelConnection: 'The angels praised God together. If you could add one line to their song, what would you thank God for?',
          scripture: 'Luke 2:13–14',
        },
      ],
    },
    {
      id: 'cleaning', title: 'Cleaning supplies', emoji: '🫧', color: '#FF9DE2', soft: '#FFE9F7',
      challenges: [
        {
          id: 'love', title: 'The smell of Christmas',
          photoTarget: 'Find a scent or picture on a label that brings back a Christmas memory. Let the team guess what it reminds you of. Keep every bottle closed.',
          photoHint: 'Pine might mean a Christmas tree. Fresh laundry might mean a visit to Grandma’s. A picture or color on a box can spark a memory too.',
          gospelConnection: 'Mary kept the events of that night in her heart. What Christmas moment would you want to remember years from now?',
          scripture: 'Luke 2:19',
        },
        {
          id: 'serve', title: 'After everyone goes home',
          photoTarget: 'Imagine the Christmas party just ended. Find a tool for a job everyone forgot. Show only part of it and let a teammate guess the job.',
          photoHint: 'Think about cookie crumbs, a trail of muddy footprints or the mountain of wrapping paper.',
          gospelConnection: 'King Benjamin taught that serving others is serving God. Who usually does this job? When could you take their turn without being asked?',
          scripture: 'Mosiah 2:17',
        },
      ],
    },
  ],
  bonuses: [
    { id: 'no-price-tag', title: 'No price tag', hint: 'Pick a find from any aisle. Turn it into a Christmas gift that costs nothing.', connection: 'Offer the gift in one sentence. What would you do, for whom and when?', emoji: '🎁' },
    { id: 'include-someone', title: 'A seat at the table', hint: 'Choose one find from Groceries and one from Kitchen. Imagine hosting a Christmas meal with them.', connection: 'Who might be missing from the table? Practice inviting them in a way that feels personal.', emoji: '🍽️' },
    { id: 'remember', title: 'The unlikely pair', hint: 'Pick two finds from different departments. Tell part of the Christmas story using both in 20 seconds.', connection: 'Which detail helped you picture the first Christmas in a new way?', emoji: '⭐' },
  ],
});
