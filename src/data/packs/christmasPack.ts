import { defineThemePack, gameRules } from './defineThemePack';

export const christmasPack = defineThemePack({
  id: 'christmas', title: 'Christmas',
  tagline: 'Find the meaning behind the merry',
  setting: 'the places you visit', locationLabel: 'At home or around town',
  mascotArt: '', mascotEmoji: '🎄', mascotAlt: 'A Christmas tree topped with a star',
  scriptureCitation: 'Luke 2:10',
  scriptureQuote: '“I bring you good tidings of great joy, which shall be to all people.”',
  blurb: 'Look beyond the wrapping paper. Find 12 everyday reminders of the birth, love, and light of Jesus Christ—Christmas decorations are welcome, but not required.',
  naming: {
    label: 'Christmas names',
    titles: [
      'Christmas Star Hunt', 'Follow the Star', 'Road to Bethlehem', 'A Night of Wonder',
      'Christmas in Focus', 'The Great Gift Hunt', 'Light of the World', 'Christmas Clue Quest',
      'Good Tidings', 'Joy to the World', 'The Bethlehem Trail', 'Find the Light',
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
  library: { summary: 'Discover reminders of Christ in the Christmas season.', label: 'The joy of Christmas', color: '#F48F8F', soft: '#FFF0E8' },
  discussionPrompt: 'Pick a photo that could help tell the Christmas story. Let someone guess the moment. Which detail would you point out to a person hearing about Jesus for the first time?',
  rules: gameRules({ title: 'Find Christmas meaning', description: 'Ordinary objects count. You can play without a single decoration.\nTake turns finding a detail that points to Jesus Christ.\nLeave displays in place and stay in the area your leader chose.' }),
  groups: [
    {
      id: 'night-of-wonder', title: 'A night of wonder', emoji: '⭐', color: '#FFB020', soft: '#FFF4D9',
      challenges: [
        { id: 'star', title: 'A star or a guiding sign', photoTarget: 'Imagine a traveler has only your photo to find the way. Show what to follow and where it leads.', photoHint: 'Look for a star, an arrow or a row of lights. A path disappearing around a corner works too.', gospelConnection: 'What would you follow in this picture? The wise men followed a star. What helps you turn your attention to Jesus at Christmas?', scripture: 'Matthew 2:9–10' },
        { id: 'cloth', title: 'Soft enough for a baby', photoTarget: 'Take a close-up of something soft enough to wrap a baby in. Can we tell how it feels just by looking?', photoHint: 'Look for folds, fluff or tiny loops in a scarf, sleeve or blanket. Keep it where it is.', gospelConnection: 'Mary wrapped Jesus in swaddling clothes. What does your photo help you imagine about caring for Him as a baby?', scripture: 'Luke 2:7' },
        { id: 'shepherds', title: 'Who’s keeping watch?', photoTarget: 'Photograph a clue that someone looks after a living thing. Leave the caretaker out of the picture.', photoHint: 'A water bowl, a garden stake or a plant on a windowsill can tell a story.', gospelConnection: 'The shepherds were working that night. Who quietly looks after something every day? How could you thank them?', scripture: 'Luke 2:8–11' },
        { id: 'good-news', title: 'News worth sharing', photoTarget: 'How would you get exciting news to a friend far away? Show the method and keep the message secret.', photoHint: 'Try an envelope, a mailbox or a teammate’s hand shaped like a phone. Leave names, addresses and screens out.', gospelConnection: 'Imagine you’re one of the shepherds. You have ten seconds to tell a friend the good news. What would you say first?', scripture: 'Luke 2:10–11' },
      ],
    },
    {
      id: 'gifts-of-christ', title: 'Gifts of the Savior', emoji: '🎁', color: '#F48F8F', soft: '#FFE7E4',
      challenges: [
        { id: 'light', title: 'One little light', photoTarget: 'Show a small light and something it makes visible in the same shot. Daylight counts.', photoHint: 'Try a reflection, a patch of window light or a bright spot on the ground.', gospelConnection: 'What would disappear without this light? How could you share Christ’s light with someone who feels left out of the fun?', scripture: 'John 1:4–5' },
        { id: 'king', title: 'A crown in disguise', photoTarget: 'Find a crown shape hiding in an ordinary object. Try lining up a few points or curves in your photo.', photoHint: 'Try a row of roof peaks, the tips of leaves or a crown made from your team’s fingers.', gospelConnection: 'Isaiah calls Jesus the Prince of Peace. If you wore this crown for one day, what would you do to make peace?', scripture: 'Isaiah 9:6–7' },
        { id: 'gift', title: 'A gift with a story', photoTarget: 'Find an everyday object that would make a thoughtful gift for someone you know. Show the detail that made you pick it.', photoHint: 'Think of a favorite color, an inside joke or a job you could do for them. No shopping needed.', gospelConnection: 'What makes your choice personal? What does the gift of Jesus tell you about how Heavenly Father feels about us?', scripture: 'John 3:16' },
        { id: 'peace', title: 'Peace in a busy place', photoTarget: 'Make a peaceful picture in a busy spot. Choose what to leave outside the frame.', photoHint: 'Try a close-up of a still object or a quiet corner. A simple background can change the mood.', gospelConnection: 'What did you leave out of your photo? What could you leave out of a busy Christmas day to make room for Christ?', scripture: 'Luke 2:13–14' },
      ],
    },
    {
      id: 'carry-it-home', title: 'Carry Christmas home', emoji: '❤️', color: '#2FBF71', soft: '#DFF6E9',
      challenges: [
        { id: 'welcome', title: 'Room for one more', photoTarget: 'Imagine a guest has just arrived. Take a picture from their point of view that says there’s room for them.', photoHint: 'Look for an empty place, an open path or an inviting gesture. A teammate can offer a hand.', gospelConnection: 'Think of Mary and Joseph looking for room. What are the first words you could say to help a new person feel welcome?', scripture: 'Luke 2:7' },
        { id: 'song', title: 'Can you hear this photo?', photoTarget: 'Photograph something that could make a beat or give a clue to a Christmas song. Let the team guess the tune.', photoHint: 'Try hands ready to clap or an object that appears in a carol. A musical instrument is optional.', gospelConnection: 'Which song did you have in mind? The angels praised God. What would you want to praise Him for today?', scripture: 'Luke 2:13–14' },
        { id: 'love', title: 'A detail worth keeping', photoTarget: 'Capture one small detail from today that you’d like to remember next Christmas. Let a teammate guess why.', photoHint: 'Think of something that made you laugh, a color you’ll remember or a sign that someone helped.', gospelConnection: 'Mary took time to think about what had happened. Which moment with your team would you like to keep in your heart?', scripture: 'Luke 2:19' },
        { id: 'serve', title: 'A secret act of service', photoTarget: 'Find a tool you could use to help someone before they notice. Show the tool and a clue to the job.', photoHint: 'Look for something that carries, cleans or puts things in order. A pair of helping hands works too.', gospelConnection: 'King Benjamin taught that serving others is serving God. Who could you help with this tool, and when?', scripture: 'Mosiah 2:17' },
      ],
    },
  ],
  bonuses: [
    { id: 'no-price-tag', title: 'No price tag', hint: 'Pick an object in your photos that could stand for a gift of your time.', connection: 'Offer the gift in one sentence. What would you do, for whom and when?', emoji: '🎁' },
    { id: 'include-someone', title: 'An invitation', hint: 'Look at your welcome photo. Imagine a guest who doesn’t know anyone yet.', connection: 'Try out the first words of an invitation. How could you give them a real part in the activity?', emoji: '🏠' },
    { id: 'remember', title: 'A Christmas postcard', hint: 'Choose a photo for the front of a Christmas card. Give it a caption of seven words or fewer.', connection: 'Read the caption aloud. What do you hope someone will remember about the Savior?', emoji: '⭐' },
  ],
});
