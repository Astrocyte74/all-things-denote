import { defineThemePack, gameRules } from './defineThemePack';

export const scriptureFreezeFramesPack = defineThemePack({
  id: 'scripture-freeze-frames',
  title: 'Scripture Freeze Frames',
  tagline: 'Six scenes for the room to guess',
  setting: 'your meeting space',
  locationLabel: 'At church or at home',
  mascotArt: '',
  mascotEmoji: '🎬',
  mascotAlt: 'A movie clapperboard',
  scriptureCitation: '1 Nephi 19:23',
  scriptureQuote: '“I did liken all scriptures unto us, that it might be for our profit and learning.”',
  blurb: 'Pick a scripture story for each prompt and tell it in one still photo. Later, let the room guess which story your team staged and what gave it away.',
  naming: {
    label: 'Film crew names',
    titles: [
      'Scripture Charades Night', 'Lights, Camera, Scripture!', 'Guess the Story', 'The Still Shot Show',
      'Scripture Charades', 'Six Scenes', 'Freeze and Guess', 'Stories in Focus',
      'The Great Scripture Show', 'One Photo, One Story', 'Strike a Pose', 'Silent Stories',
      'Stories from the Scriptures', 'Ready, Set, Freeze!', 'The Picture Puzzle', 'Name That Scene',
    ],
    teams: [
      'Scene Stealers', 'Camera Crew', 'Silent Stars', 'The Directors', 'Plot Twists',
      'The Freeze Team', 'The Close-Ups', 'The Storytellers', 'Team Spotlight', 'The Stunt Doubles',
      'The Outtakes', 'The Cast', 'The Shutterbugs', 'The Stagehands', 'The Stand-Ins',
      'The Snapshots', 'The Big Picture', 'The Film Club', 'The Guessing Game', 'Team Take Two',
      'The Clapperboards', 'The Matinee', 'The Costume Crew', 'The Final Cut', 'The Flashbacks',
      'The Red Carpet', 'The Screenwriters', 'The Photo Finish', 'Team Action', 'The Producers',
      'The Prop Squad', 'The Zoom Crew', 'The Leading Roles', 'The Editors', 'The Captions',
      'The Picture Pals', 'The Grand Finale', 'The Blockbusters', 'The Storyboards', 'The Bloopers',
      'The Tripods', 'The Mimes', 'The Curtain Call', 'The Light Crew', 'The Headliners',
      'The Portraits', 'The Dramatic Pause', 'The Backdrops', 'The Premieres', 'The Cliffhangers',
    ],
  },
  library: { summary: 'Stage six scripture moments for the group to guess.', label: 'Photo charades', color: '#65C9B6', soft: '#E1F6F1' },
  cluePrompt: 'What detail will help the room guess your story?',
  discussionPrompt: 'Show a scene from your gallery or have the leader open Present. Ask “Which story do you see? What gave it away?” Let the team name the story and tell what happened next.',
  rules: gameRules({
    title: 'Stage a freeze frame',
    description: 'Secretly pick a Bible or Book of Mormon story. Try a different one each round.\nPose, direct or use objects as the cast. Only include willing teammates.\nKeep names and written answers out of the shot. Save the reveal until the room guesses.',
  }),
  groups: [
    {
      id: 'between-people', title: 'Between people', emoji: '🎭', color: '#65C9B6', soft: '#E1F6F1',
      challenges: [
        {
          id: 'noticed', title: 'The moment someone noticed',
          photoTarget: 'Freeze the second someone spots a need, before they help. Put the person and what caught their eye in the same shot.',
          teamStoryIdeas: [
            'Pharaoh’s daughter opens a basket in the reeds and sees a crying baby (Exodus 2:5–6).',
            'Mary notices the wine has run out at a wedding (John 2:1–5).',
            'Jesus sees the crowd in tears as he prepares to leave (3 Nephi 17:5–7).',
          ],
          gospelConnection: 'What caught this person’s attention? Where could we look for a similar need this week?',
        },
        {
          id: 'helper', title: 'An unexpected helper',
          photoTarget: 'Show help arriving from someone surprising. Give the helper one prop or gesture that hints at who they are.',
          teamStoryIdeas: [
            'A Samaritan stops beside a wounded traveler (Luke 10:30–35).',
            'A widow makes bread for Elijah with the little flour and oil she has left (1 Kings 17:10–16).',
            'Abish takes the queen by the hand and helps her stand (Alma 19:28–30).',
          ],
          gospelConnection: 'Who came to help? What made that surprising? When might we overlook someone who has something to offer?',
        },
        {
          id: 'message', title: 'A message arrives',
          photoTarget: 'Freeze the instant news arrives. Give us one clue about the message and another in the listener’s reaction.',
          teamStoryIdeas: [
            'Shepherds watching their flock hear news from an angel (Luke 2:8–12).',
            'Young Samuel hears his name and runs to Eli (1 Samuel 3:4–10).',
            'King Benjamin speaks from a tower while families listen from their tents (Mosiah 2:5–8).',
          ],
          gospelConnection: 'What news would explain that reaction? What did the listener do next that showed they believed the message?',
        },
      ],
    },
    {
      id: 'turning-points', title: 'Turning points', emoji: '🎬', color: '#A99BF4', soft: '#ECE9FF',
      challenges: [
        {
          id: 'choice', title: 'A hard choice',
          photoTarget: 'Put a person between two choices. Use one object or gesture on each side to show what they could do.',
          teamStoryIdeas: [
            'Esther decides to go before the king to plead for her people (Esther 4:11–16).',
            'Daniel chooses to pray by his window even though the king has forbidden it (Daniel 6:7–10).',
            'The Anti-Nephi-Lehies bury their swords as a promise of peace (Alma 24:15–18).',
          ],
          gospelConnection: 'Which two choices can you see? What mattered so much to this person that they were willing to take a risk?',
        },
        {
          id: 'way-through', title: 'A way through',
          photoTarget: 'Show a roadblock and the first sign of a way past it. Build a tabletop scene if the real thing would be too big.',
          teamStoryIdeas: [
            'The Israelites step onto dry ground between walls of water (Exodus 14:21–22).',
            'Four friends lower a man through a roof to Jesus. Try a folded cloth and small objects on a table (Mark 2:3–5).',
            'At the seashore, Nephi asks where to find ore for shipbuilding tools (1 Nephi 17:7–11).',
          ],
          gospelConnection: 'Point to the first sign of a way through. Which step do you think took the most faith?',
        },
        {
          id: 'second-chance', title: 'A second chance',
          photoTarget: 'Stage the moment someone gets another chance. Leave one clue in the picture about what went wrong before.',
          teamStoryIdeas: [
            'A father runs to welcome home the son who left (Luke 15:17–24).',
            'Jonah sets out for Nineveh after the Lord calls him a second time (Jonah 3:1–3).',
            'Alma the Younger visits people he once misled to try to repair the harm (Mosiah 27:32–35).',
          ],
          gospelConnection: 'What hints at the earlier mistake? Who made a fresh start possible? How could we give someone that kind of chance?',
        },
      ],
    },
  ],
  bonuses: [],
});
