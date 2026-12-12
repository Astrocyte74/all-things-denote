import type { Challenge } from '@/types';
import { defineThemePack, gameRules } from './defineThemePack';

// Short excerpts verified against the linked editions. The source link provides
// the complete verse and context; the excerpt itself is available offline.
function clue(id: string, reference: string, excerpt: string, path: string, verse: number, collection: 'Bible' | 'Book of Mormon', photoTarget: string, photoHint: string, gospelConnection: string): Omit<Challenge, 'number' | 'completed'> {
  return {
    id, title: reference,
    photoTarget, photoHint,
    gospelConnection,
    scriptureClue: {
      reference, excerpt, collection,
      url: `https://www.churchofjesuschrist.org/study/scriptures/${path}?lang=eng&id=p${verse}#p${verse}`,
    },
  };
}

export const scriptureDetectivesPack = defineThemePack({
  id: 'scripture-detectives',
  title: 'Scripture Detectives',
  tagline: 'Read it. Find it. Explain it.',
  setting: 'your surroundings',
  locationLabel: 'Indoors or outdoors',
  mascotArt: '', mascotEmoji: '🔎', mascotAlt: 'A magnifying glass for scripture detectives',
  scriptureCitation: 'Alma 37:6',
  scriptureQuote: '“By small and simple things are great things brought to pass.”',
  blurb: 'Your clues are scriptures. Read 12 passages from the Bible and Book of Mormon, then find everyday objects that help you tell their story.',
  naming: {
    label: 'Detective names',
    titles: [
      'The Scripture Case Files', 'Verse by Verse', 'The Missing Clue', 'On the Scripture Trail',
      'The Case of the Hidden Verse', 'Read Between the Lines', 'Clues in the Word', 'The Evidence Room',
      'The Verse Hunt', 'Search the Scriptures', 'Crack the Scripture Code', 'The Twelve Clues',
      'Follow the Footnotes', 'The Great Verse Mystery', 'Small and Simple Things', 'Find the Connection',
    ],
    teams: [
      'Verse Trackers', 'Clue Crew', 'The Footnotes', 'Truth Seekers', 'Case Crackers',
      'Page Turners', 'The Witnesses', 'The Highlighters', 'Word Sleuths', 'Secret Agents',
      'The Bookmarks', 'The Lookouts', 'The Scribes', 'Eagle Eyes', 'Scripture Scouts',
      'The Lost Scrolls', 'Puzzle Patrol', 'The Wise Owls', 'The Investigators', 'Mystery Makers',
      'The Record Keepers', 'The Codebreakers', 'Hidden Hints', 'Team Evidence', 'The Watchers',
      'Chapter Chasers', 'The Trackers', 'The Fine Print', 'The Question Marks', 'The Lanterns',
      'The Magnifiers', 'The Search Party', 'Case Closed', 'The Scholars', 'The Cipher Squad',
      'The Fingerprints', 'The Bookworms', 'The Translators', 'The Clue Hounds', 'The Paper Trail',
      'The Inspectors', 'The Open Books', 'Team Discovery', 'The Underliners', 'The Missing Links',
      'The Riddle Solvers', 'The Notebooks', 'The Librarians', 'The Wise Guides', 'The Last Clue',
    ],
  },
  library: { summary: 'Read a scripture. Find an object. Make the connection.', label: 'Scripture → discovery', color: '#A99BF4', soft: '#ECE9FF' },
  discussionPrompt: 'Read a verse and show your photo. Let the group guess which words you picked. Did someone spot a connection your team missed?',
  rules: gameRules({ title: 'Follow the scripture', description: 'One detective reads the verse. Another picks a word or phrase.\nTake a photo that fits. Can a teammate guess the words you picked?\nSwap roles each round. The excerpt works offline.' }),
  groups: [
    {
      id: 'first-cases', title: 'Case files 01–04', emoji: '🔎', color: '#A99BF4', soft: '#ECE9FF',
      challenges: [
        clue('psalm-119-105', 'Psalm 119:105', 'Thy word is a lamp unto my feet, and a light unto my path.', 'ot/ps/119', 105, 'Bible', 'Frame a view that shows where to put your foot next, but hides the rest of the route.', 'Stand still. Try a lit step, a bend in a hallway or the edge of a path.', 'What can you see from here? How might a verse help someone make one good choice even when the rest is unclear?'),
        clue('alma-37-6', 'Alma 37:6', 'by small and simple things are great things brought to pass', 'bofm/alma/37', 6, 'Book of Mormon', 'Find a tiny part that makes a big difference. Get close, but leave enough in the photo to guess what it belongs to.', 'Look for a hinge, a button, a stitch or a little clip. Leave it attached.', 'What would stop working without this part? What small kindness could change how someone feels about coming to your group?'),
        clue('hebrews-6-19', 'Hebrews 6:19', 'Which hope we have as an anchor of the soul, both sure and steadfast', 'nt/heb/6', 19, 'Bible', 'Find two things in one shot. One can move and the other keeps it from drifting away.', 'Look for a tether, a fastener or the part of a door that stays attached to the wall.', 'Point to the part that holds on. How can hope in Christ steady someone even when the problem is still there?'),
        clue('helaman-5-12', 'Helaman 5:12', 'it is upon the rock of our Redeemer, who is Christ, the Son of God, that ye must build your foundation', 'bofm/hel/5', 12, 'Book of Mormon', 'Find something tall. Show the very bottom so we can see what keeps it standing.', 'Try a post, a stack of books or a chair. Frame the spot where the weight rests.', 'What would happen if the base shifted? How could a teaching of Christ be the starting point for a hard decision?'),
      ],
    },
    {
      id: 'next-cases', title: 'Case files 05–08', emoji: '🕵️', color: '#38B6FF', soft: '#E0F3FF',
      challenges: [
        clue('john-15-5', 'John 15:5', 'I am the vine, ye are the branches', 'nt/john/15', 5, 'Bible', 'Trace a connection that supplies something important. Photograph the spot where the two parts meet.', 'Look for a stem feeding a leaf or a cord leading into a device. Leave it connected.', 'What travels through this connection? What do you think Jesus gives us when we stay close to Him?'),
        clue('alma-32-41', 'Alma 32:41', 'nourish the tree as it beginneth to grow, by your faith with great diligence, and with patience', 'bofm/alma/32', 41, 'Book of Mormon', 'Find evidence that someone kept coming back to care for something. Show a detail that took time.', 'Look for a trimmed plant, a well-used instrument or a patch that someone has repaired.', 'What makes you think someone kept at it? What could help you keep practicing faith on days when growth is hard to see?'),
        clue('matthew-13-31', 'Matthew 13:31–32', 'The kingdom of heaven is like to a grain of mustard seed, which a man took, and sowed in his field', 'nt/matt/13', 31, 'Bible', 'Find a small beginning and leave empty space in your photo for what could grow from it.', 'Look for a seed, a first step or a blank page. Imagine what the next picture would show.', 'What could fill that space? Imagine one small act of service that could grow into a tradition. How would it start?'),
        clue('mosiah-2-17', 'Mosiah 2:17', 'when ye are in the service of your fellow beings ye are only in the service of your God', 'bofm/mosiah/2', 17, 'Book of Mormon', 'Photograph evidence of a quiet favor. Leave the helper out so we can guess what they did.', 'Try a chair set out for someone, a clear walkway or supplies put back in order.', 'Who would benefit from this small favor? How does King Benjamin’s teaching change the way you see the job?'),
      ],
    },
    {
      id: 'final-cases', title: 'Case files 09–12', emoji: '📖', color: '#FFB020', soft: '#FFF4D9',
      challenges: [
        clue('matthew-5-14', 'Matthew 5:14', 'Ye are the light of the world. A city that is set on an hill cannot be hid.', 'nt/matt/5', 14, 'Bible', 'Stand well back. Make one thing stand out in a wide shot without zooming in.', 'Think like a lookout. Scan for a bright color, a high point or a shape against the sky.', 'What made your find stand out? How could you set an example of following Jesus without saying a word?'),
        clue('2-nephi-32-3', '2 Nephi 32:3', 'feast upon the words of Christ; for behold, the words of Christ will tell you all things what ye should do.', 'bofm/2-ne/32', 3, 'Book of Mormon', 'Find a place or object that could help someone slow down and really study a few words.', 'Try a quiet seat, a pencil or a spot where it’s easy to read. Keep private writing out of the picture.', 'Why might Nephi say “feast”? Pick one word from the verse. What question would you ask about that word?'),
        clue('matthew-7-24', 'Matthew 7:24–25', 'I will liken him unto a wise man, which built his house upon a rock', 'nt/matt/7', 24, 'Bible', 'Spot a choice a builder made before bad weather arrived. Photograph what would help when a storm came.', 'Look for a roof edge, a drain or a snug window frame. An indoor view works too.', 'What problem did the builder plan for? Which teaching of Jesus could you practice now to prepare for a hard day?'),
        clue('1-nephi-8-30', '1 Nephi 8:30', 'they did press their way forward, continually holding fast to the rod of iron', 'bofm/1-ne/8', 30, 'Book of Mormon', 'Photograph something a person could hold on to while moving. Show where the hand goes and where the person is headed.', 'Try a rail, a strap or a teammate offering a hand. Stop moving before you take the photo.', 'What could make it hard to keep holding on? What helps you remember God’s word when your day gets busy?'),
      ],
    },
  ],
  bonuses: [
    { id: 'another-angle', title: 'One verse, two takes', hint: 'Read one verse aloud. Ask two players to each point to a different object that fits.', connection: 'Which words did each person choose? How do the two objects help explain each other?', emoji: '🔄' },
    { id: 'connect-two', title: 'One photo, two verses', hint: 'Make one photo do double duty. Find a second verse from the hunt that fits it.', connection: 'Read a phrase from each verse. Which detail do you see differently the second time?', emoji: '🔗' },
    { id: 'put-it-to-work', title: 'A clue for tomorrow', hint: 'Choose a photo that reminds you of something you could do tomorrow.', connection: 'Make a caption from a few words of the verse. What action do you want those words to remind you of?', emoji: '👣' },
  ],
});
