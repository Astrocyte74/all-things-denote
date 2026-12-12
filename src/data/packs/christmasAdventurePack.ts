import { christmasPack } from './christmasPack';
import { defineThemePack } from './defineThemePack';

function idea(id: string, title: string, preview: string, photoTarget: string, gospelConnection: string, scripture?: string) {
  return { id, title, preview, photoTarget, gospelConnection, scripture };
}

function personal(...args: Parameters<typeof idea>) {
  return { ...idea(...args), noPhoto: true };
}

export const christmasAdventurePack = defineThemePack({
  id: 'christmas-adventure', title: 'Christmas Adventure', playMode: 'choice',
  tagline: 'Light the world, one neighbor at a time',
  setting: 'the neighborhood', locationLabel: 'Around the neighborhood',
  mascotArt: '', mascotEmoji: '🏡', mascotAlt: 'A neighborhood home',
  scriptureCitation: christmasPack.scriptureCitation, scriptureQuote: christmasPack.scriptureQuote,
  blurb: 'Sing on a doorstep, find a yard full of lights or lend a hand. Choose one activity from each category together. Stay for as many extras as you like.',
  library: { summary: 'Choose a carol, a neighborhood discovery, an act of service, a creative challenge and a moment with Christ. Any order, at your own pace.', label: 'Team choice', color: '#68D7B7', soft: '#E1F8EF' },
  naming: {
    label: 'Christmas names', teams: christmasPack.naming!.teams,
    titles: [
      'Light the World', 'Christmas Around the Block', 'Carols & Kindness', 'A Night of Good Tidings',
      'Neighborhood Noel', 'Let Your Light Shine', 'Christmas on Our Street', 'The Giving Walk',
      'Lights, Laughter & Love', 'Joy at the Door', 'A Starry Night Out', 'Christmas Close to Home',
      'O Come, All Ye Neighbors', 'A Little More Light', 'Under the Christmas Lights', 'The Carol Crew',
    ],
  },
  leaderNote: 'Arrange visits with willing households ahead of time. Give each team an adult, a different list of stops, a meeting place and a return time. Every category also works without a visit.',
  rules: [
    { id: 'rule-1', icon: '✨', title: 'Let everyone choose', description: 'Take turns picking one activity in each category. Go in any order.\nTry more for fun, or swap an idea that doesn’t fit. There are no scores.' },
    { id: 'rule-2', icon: '🏘️', title: 'Visit by invitation', description: 'Stay with your adult leader and return at the agreed time. Visit only homes expecting your team.\nEnjoy displays from public paths. Keep driveways clear.' },
    { id: 'rule-3', icon: '❤️', title: 'Share the moment', description: 'Tap “We did it” to finish without a photo. Keep visits and messages private.\nAsk everyone pictured before taking or sharing a photo. Leave out addresses and license plates.' },
    { id: 'rule-5', icon: '📱', title: 'Invite friends', description: 'One phone per team is enough.' },
  ],
  discussionPrompt: 'Take turns telling the story of a moment you want to remember. Who helped you feel the love of Jesus Christ tonight? How could you pass it on this week?',
  groups: [
    {
      id: 'cheer', title: 'Spread Christmas cheer', emoji: '🎶', color: '#FA959C', soft: '#FFE8E7',
      challenges: [
        personal('ward', 'Joy to the ward', 'Sing for a ward member', 'Sing a verse of a Christmas carol for a ward member expecting your visit. Invite them to join in on the chorus.', 'What changed when you sang for someone instead of rehearsing with your team?'),
        personal('neighbor', 'Share the joy', 'Carol for a friend outside the ward', 'Sing for a friend or neighbor outside our ward who has welcomed a visit. Ask what song feels like Christmas to them.', 'The angel brought good news for all people. Who else could we include in our traditions?', 'Luke 2:10'),
        personal('company', 'A little extra company', 'Listen to a Christmas memory', 'Visit someone your leader has arranged for you to spend time with. Ask about a favorite Christmas memory and give them time to tell it.', 'What did you learn by letting someone else do the talking?'),
        personal('request', 'You pick the song', 'Let someone pick the carol', 'At a planned stop, let your host choose a carol. If you’re with your team, invite the quietest willing singer to choose. Humming counts!', 'When did someone make you feel that your choice mattered?'),
        idea('remix', 'Carol remix', 'Perform a carol in a new style', 'Perform a carol for your team in a new style. Try a barbershop quartet, a whisper choir or a beat made with mittens. Give everyone a part. If everyone agrees, record a keepsake on your phone.', 'Which line stood out when you heard it a different way?'),
        personal('miles', 'Christmas across the miles', 'Sing to someone over the phone', 'Arrange a call with a faraway friend or family member. Sing a carol together or leave a cheerful voice message.', 'Who helped you feel close to someone far away this year?'),
      ],
    },
    {
      id: 'discover', title: 'Explore the neighborhood', emoji: '🏘️', color: '#68CEEF', soft: '#DFF5FF',
      challenges: [
        idea('lights', 'The Christmas spectacular', 'Find a dazzling light display', 'Find a home whose lights make everyone stop and look. Let each teammate point out a detail the others missed.', 'What might the person who put up all those lights hope a stranger would feel?'),
        idea('nativity', 'Back to Bethlehem', 'Spot an outdoor Nativity', 'Look for an outdoor Nativity. From the sidewalk, choose one figure and imagine what they could see.', 'If you could ask that person one question about the night of Jesus’s birth, what would it be?', 'Luke 2:7–16'),
        idea('star', 'The star of Bethlehem', 'Look for an unusual star', 'Find an unusual star on a rooftop, in a window or high in a tree. Show how someone could use it as a landmark.', 'What helps you find your way back to Christ when life gets busy?', 'Matthew 2:9–10'),
        idea('surprise', 'Wait, is that a…?', 'Discover a funny decoration', 'Spot the most unexpected decoration on your walk. Invent a funny, kind story about how it joined the display.', 'Who made you laugh tonight? What does shared laughter do for a group?'),
        idea('zoo', 'A Christmas zoo', 'Spot three kinds of animal decorations', 'Spot three different kinds of animals in the decorations along your way. Which one seems farthest from home?', 'What is one small way we can care for God’s creatures in winter?'),
        idea('giant', 'The Christmas giant', 'Find a towering inflatable', 'Find an inflatable taller than anyone on your team. If there are none nearby, try a giant ornament or towering tree.', 'Which tiny detail would be easy to overlook next to something this big?'),
        idea('savior', 'The reason for the season', 'Look for a symbol of Christ', 'Find a sign, symbol or display that celebrates Jesus Christ. See if your team can explain it to someone who has never heard the Christmas story.', 'Which part of His story would you tell first?'),
        idea('simple', 'A little light', 'Spot a simple, beautiful decoration', 'Choose a simple decoration that feels beautiful all on its own. A single candle in a window counts.', 'What small act of kindness has stayed with you?'),
        idea('motion', 'Christmas in motion', 'Copy a moving decoration', 'Find a decoration that dances, spins or sways. See if your team can copy its movement together from a clear spot.', 'Whose idea helped everyone join in?'),
        idea('color', 'All is bright', 'Find a single-color display', 'Spot a house or tree lit almost entirely in one color. Give that shade a Christmas name.', 'How did lots of small lights change the whole scene?'),
        idea('postcard', 'Christmas card perfect', 'Frame a view for a Christmas card', 'Find a view that belongs on a Christmas card. Frame it with your fingers and write a greeting of seven words or fewer.', 'Who would you send this greeting to, and why?'),
      ],
    },
    {
      id: 'service', title: 'Give a little kindness', emoji: '🎁', color: '#6BD9AC', soft: '#DCF8EB',
      challenges: [
        idea('elves', 'The Christmas elves', 'Help quietly at your meeting place', 'Quietly do a helpful job at your meeting place. Set out chairs, tidy a shared space or help someone carry supplies.', 'What felt different about serving without asking for credit?', 'Mosiah 2:17'),
        personal('delivery', 'A Christmas surprise', 'Deliver a note on a planned visit', 'Write a note and deliver it to a household expecting your team. Include a leader-provided treat if you have one.', 'Which words made your message personal?'),
        idea('thanks', 'Thank you for serving', 'Thank a community helper', 'Make a card for someone who serves your community. Name a specific thing they do. Give it to your leader to deliver if they’re busy.', 'What might go unnoticed if nobody did this job?'),
        idea('chore', 'Snow angels', 'Help with an outdoor chore', 'With permission and your adult leader, help with a small chore. Clear a snowy walkway, sweep a porch or put away supplies.', 'Who normally takes care of this task? What could you do for them again?'),
        personal('gratitude', 'The gift of gratitude', 'Write a personal thank-you', 'Each teammate can write or send a private thank-you to someone who helped them this year. Include one thing you remember.', 'How does noticing what others have done change the way you feel about your day?'),
        idea('encourage', 'Christmas cheer patrol', 'Make an encouraging card', 'Make an encouraging card for someone who could use a smile. Have everyone add a word, a doodle or a wish.', 'What would you want to hear on a hard day?'),
        personal('missionaries', 'Remember the missionaries', 'Send a greeting to a missionary', 'Make a group Christmas greeting for a missionary away from home. Give it to your leader to send through their family or ward.', 'What would remind you of home if you were away at Christmas?'),
      ],
    },
    {
      id: 'create', title: 'Get creative together', emoji: '🎭', color: '#B6A3FF', soft: '#EEE9FF',
      challenges: [
        idea('living', 'A living Nativity', 'Pose as the Nativity', 'Use scarves, coats and poses to create a still scene from the first Christmas. A narrator can introduce the scene.', 'Whose point of view did you imagine while setting up the scene?', 'Luke 2:7–16'),
        idea('album', 'Christmas album cover', 'Invent a band and pose together', 'Pick a band name and pose for your Christmas album cover. Give it a title that fits the mood of your team.', 'Which Christmas song would you put first on the album? Why?'),
        idea('tree', 'The human Christmas tree', 'Make a tree with your team', 'Make the shape of a Christmas tree with your poses. Keep feet on the ground. Can you add a star and some ornaments?', 'What part of the picture needed someone else’s idea?'),
        idea('carol', 'Guess that carol', 'Act out a song title', 'Freeze in a pose that gives away a Christmas song title without words. Save the answer for the other teams to guess.', 'What does one line of that song mean to you?'),
        idea('movie', 'Christmas movie magic', 'Mime a movie moment', 'Act out a moment from a Christmas movie using only gestures and whatever you have with you. Let someone guess the movie.', 'What choice did a character make that you would like to try in real life?'),
        idea('days', 'The twelve days of Christmas', 'Portray a gift from the song', 'Pick a gift from the song. Use your hands, shadows or poses to show it. Can someone guess the day?', 'Which gift of your time would make someone’s day easier?'),
        idea('commercial', 'The Christmas commercial', 'Advertise a gift nobody can buy', 'Perform a 15-second ad for the greatest Christmas gift money can’t buy. Give one teammate the closing line.', 'How could someone actually give that gift this week?'),
      ],
    },
    {
      id: 'christ', title: 'Find Christ in Christmas', emoji: '⭐', color: '#FFC04C', soft: '#FFF2CF',
      challenges: [
        idea('room', 'No room at the inn', 'Spot a reminder of Mary and Joseph', 'Find a doorway, bench or other reminder of Mary and Joseph looking for a place to stay. Imagine what a welcome would have sounded like.', 'Who might be looking for a place to belong at our next activity?', 'Luke 2:7'),
        idea('watch', 'While shepherds watched', 'Look for signs of a night shift', 'Find a reminder of someone working while others sleep. Look for a sign or a light and leave the worker out of the picture.', 'Why do you think the news of Jesus’s birth came to people on a night shift?', 'Luke 2:8–11'),
        idea('light', 'Light of the world', 'Find a light in the darkness', 'Look for one light shining in a dark place. Take turns naming something you can see because of it.', 'When has following Jesus helped you see what to do next?', 'John 1:4–5'),
        idea('gifts', 'Gifts of the wise men', 'Find symbols for three gifts', 'Spot three everyday things that could stand in for gold, frankincense and myrrh. Try a golden color, a sweet scent and something used for care.', 'What would you bring the Savior if you could visit Him tonight?', 'Matthew 2:11'),
        idea('peace', 'Peace on earth', 'Take a quiet minute together', 'Find a peaceful spot with your leader. Spend a quiet minute together, then share one sound or detail you noticed.', 'Where could you make a little more room for Christ’s peace at home?', 'Luke 2:14'),
        idea('gift', 'The greatest gift', 'Show a gift Christ has given you', 'Each teammate can point to something that represents a gift Jesus Christ has given them. Let a friend guess the connection.', 'How could you share a little of that gift with someone else?', 'John 3:16'),
        idea('child', 'Unto us a child is born', 'Find a reminder of the baby Jesus', 'Find something that reminds you the Savior began His earthly life as a baby. Try a soft fabric, a tiny mitten or a warm light.', 'What does it mean to you that Jesus once needed someone to care for Him?', 'Isaiah 9:6'),
      ],
    },
  ],
  bonuses: [],
});
