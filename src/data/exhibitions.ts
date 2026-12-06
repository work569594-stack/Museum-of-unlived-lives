import type { Exhibition } from '../types/museum';

export const SEED_EXHIBITIONS: Exhibition[] = [
  {
    id: 'exh-01',
    slug: 'city',
    roomNumber: '01',
    title: 'The City You Never Moved To',
    styledTitle: [
      { text: 'The ' },
      { text: 'City', italic: true },
      { text: ' You Never ' },
      { text: 'Moved', italic: true },
      { text: ' To' },
    ],
    subtitle: 'A quiet room beside a rainy river.',
    premise: 'You had the chance to leave. You stayed. This is one story of the city you never tried.',
    openingPassage: 'You never took the train.\nSomewhere, someone else did.',
    narrative: [
      'They are looking out of a rainy window right now.\nThe street below smells like wet stone.',
      'For the first months, nobody knew their name.\nEven buying bread felt like a small test.',
      'The apartment had thin walls and a slow radiator.\nYou could hear the train cross the bridge every hour.',
      'It was not a happier life.\nIt was just a life with different weather.',
      'On Tuesday evenings, they cooked soup for one.\nThey wondered what the version who stayed was doing.',
      'They never knew you were wondering the exact same thing.'
    ],
    closingLine: 'Somewhere, you stayed.\nSomewhere, you left.\nNeither knew what the other was missing.',
    reflectionPrompt: 'If you had boarded that train, what simple thing would you be doing right now?',
    choicePrompt: 'Before you leave this room, pick what stays with you:',
    choices: [
      {
        id: 'stay-window',
        label: 'Watch the rain on the glass until the last train passes',
        outcomeTitle: 'By the Window',
        outcomeText: 'Moving far away does not fix a restless heart. It only gives it a new street to walk.'
      },
      {
        id: 'walk-street',
        label: 'Walk down the stairs and buy warm bread in the dark',
        outcomeTitle: 'A Small Routine',
        outcomeText: 'The baker nods like he knows your face. Home is mostly made of small habits.'
      }
    ],
    coverImage: '/src/assets/images/exhibition_city_rain_1795575554657.jpg',
    environmentConfig: {
      accentHex: '#B39A70',
      lightTintHex: '#5B7083',
      fogHex: '#0B0E12',
      ambientTone: 'rain',
      architecturalSymbol: 'window',
      lightDirection: 'Rain-blue streetlamp through wet glass',
      roomLabel: 'North Hall · Rain Window'
    },
    soundscape: 'city',
    themeTag: 'Leaving',
    published: true,
    sortOrder: 1,
    secretArtifact: {
      id: 'sec-01',
      exhibitionId: 'exh-01',
      triggerType: 'wait_20s',
      triggerHint: 'Some things only appear if you wait quietly in the room for twenty seconds.',
      unlockLabel: 'Stand still by the rainy window',
      title: 'The Second Coat Hook',
      accessionNumber: 'SEC-01 / RAIN SILENCE',
      narrativeContent: 'After twenty quiet seconds, you notice a spare brass hook behind the door.\nNobody ever hung a second coat there. Still, it was nice to leave room.',
      stampTitle: 'Patience in Rain'
    },
    artifacts: [
      {
        id: 'art-01-1',
        exhibitionId: 'exh-01',
        accessionNumber: 'OBJ-01 / TRAIN TICKET / OCT 14',
        title: 'Unused Train Ticket',
        subtitle: 'Seat 14B · Never punched',
        artifactType: 'object',
        description: 'A stiff paper ticket, soft at the corners from sitting in a coat pocket.',
        narrativeContent: 'Train 07:18.\nYou stood near the iron pillar until the doors shut.\nYour hand stayed on your bag. Your feet stayed on the stone.',
        hiddenNote: 'Back of the ticket in pencil: "If I leave, I cannot pretend I am still waiting to start."',
        crossedWord: { crossed: 'scared', truer: 'careful', contextAfter: 'enough to stay.' },
        rotatable: true,
        sortOrder: 1,
        fragments: [
          { id: 'f1', label: 'Seat', text: '14B, facing backward.' },
          { id: 'f2', label: 'Weather', text: 'Light rain at the bridge.' }
        ]
      },
      {
        id: 'art-01-2',
        exhibitionId: 'exh-01',
        accessionNumber: 'OBJ-02 / PHOTOGRAPH / ROOM 4B',
        title: 'Photo of a Small Room',
        subtitle: 'One window · One mug on the sill',
        artifactType: 'photograph',
        description: 'A faded photo of wooden floorboards and a radiator under tall glass.',
        narrativeContent: 'From this window you could see three roofs and a laundry line.\nIt was smaller than the home you kept. Yet morning light hit the floor differently.',
        hiddenNote: 'Written on the back: "Light here makes even Tuesday look important."',
        sortOrder: 2
      },
      {
        id: 'art-01-3',
        exhibitionId: 'exh-01',
        accessionNumber: 'OBJ-03 / LETTER / UNFINISHED',
        title: 'Unfinished Letter Home',
        subtitle: 'Stopped halfway down the page',
        artifactType: 'letter',
        description: 'Two short paragraphs written at a corner table and left folded.',
        narrativeContent: '"Everything here costs a little more than I planned.\nMy shoes still let the rain in near the canal.\nNobody knows who I used to be, which feels lonely and kind at the same time."',
        redactedLine: 'I almost bought a ticket back last Friday, then gave it to a stranger.',
        sortOrder: 3
      },
      {
        id: 'art-01-4',
        exhibitionId: 'exh-01',
        accessionNumber: 'OBJ-04 / BRASS KEY / POSTCARD',
        title: 'Brass Key & Postcard',
        subtitle: 'Tag #4B · Harbor Bridge',
        artifactType: 'audio_recording',
        description: 'An old brass key tied to an unmailed postcard. Touch to hear the harbor bell.',
        narrativeContent: 'Every evening at six, the iron bridge lifted for boats.\nPeople waited on bicycles in the mist. Waiting felt normal there.',
        audioCueDescription: 'Soft rain on glass, a distant train, and one low harbor bell.',
        audioFrequency: 196,
        rotatable: true,
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-02',
    slug: 'unsaid',
    roomNumber: '02',
    title: 'The Words You Never Said',
    styledTitle: [
      { text: 'The ' },
      { text: 'Words', italic: true },
      { text: ' You Never ' },
      { text: 'Said', italic: true },
    ],
    subtitle: 'Two empty chairs under one warm lamp.',
    premise: 'Most quiet moments happen because we wait for a better time that never comes.',
    openingPassage: 'Two people sat here once.\nThey talked about the weather instead.',
    narrative: [
      'Between the water glasses, the real words stayed folded in a pocket.',
      'You thought there would be another afternoon.\nA softer week when neither of you felt tired.',
      'Nothing broke loudly.\nYou just grew quiet, one polite smile at a time.',
      'This room puts those unspoken words on the table.\nNot to hurt you—only so you don’t have to carry them alone.',
      'You can read what was left unsaid.\nYou can even write your own note and leave it in the dark.'
    ],
    closingLine: 'Some words vanish when spoken.\nOthers vanish because they never were.',
    reflectionPrompt: 'Is there one honest sentence you never said out loud?',
    choicePrompt: 'How do you leave the table in this room?',
    choices: [
      {
        id: 'leave-sealed',
        label: 'Leave the envelope sealed on the wood',
        outcomeTitle: 'Gentle Silence',
        outcomeText: 'Not every truth needs to be mailed. Some things are kinder kept quiet.'
      },
      {
        id: 'speak-quietly',
        label: 'Say the honest thing softly to the empty chair',
        outcomeTitle: 'Lighter Shoulders',
        outcomeText: 'The past stays the same. Still, your chest feels a little less crowded.'
      }
    ],
    coverImage: '/src/assets/images/exhibition_unsaid_room_1795575554343.jpg',
    environmentConfig: {
      accentHex: '#C7A97C',
      lightTintHex: '#B39A70',
      fogHex: '#090909',
      ambientTone: 'tungsten',
      architecturalSymbol: 'chairs',
      lightDirection: 'Candle amber tungsten bulb',
      roomLabel: 'North Hall · Quiet Table'
    },
    soundscape: 'unsaid',
    themeTag: 'Silence',
    published: true,
    sortOrder: 2,
    allowUnsentMessage: true,
    secretArtifact: {
      id: 'sec-02',
      exhibitionId: 'exh-02',
      triggerType: 'click_lamp',
      triggerHint: 'Touch the warm lamp above the table to look closer.',
      unlockLabel: 'Touch the hanging lamp',
      title: 'A Note Under the Table Rim',
      accessionNumber: 'SEC-02 / LAMP SHADOW',
      narrativeContent: 'Taped beneath the wooden table edge is a folded receipt from years ago.\nWritten on it: "Thank you for listening, even when I said the wrong thing."',
      stampTitle: 'Candlelight Keeper'
    },
    artifacts: [
      {
        id: 'art-02-1',
        exhibitionId: 'exh-02',
        accessionNumber: 'OBJ-05 / ENVELOPE / SEALED',
        title: 'Sealed Cream Envelope',
        subtitle: 'No stamp · Initials only',
        artifactType: 'letter',
        description: 'A heavy envelope sealed before the ink dried.',
        narrativeContent: '"I didn’t leave because I stopped caring.\nI left because I didn’t know how to stay without asking you to shrink."',
        redactedLine: 'I still check your city’s weather when storms roll through.',
        sortOrder: 1
      },
      {
        id: 'art-02-2',
        exhibitionId: 'exh-02',
        accessionNumber: 'OBJ-06 / VOICEMAIL / 00:41',
        title: 'Voicemail Never Sent',
        subtitle: 'Recorded in a parked car · 11:14 p.m.',
        artifactType: 'audio_recording',
        description: 'Recorded late at night, erased before pressing send.',
        narrativeContent: '"Hey. I know it’s late.\nI drove past the old library and thought of that book you lent me.\nNever mind. I just wanted to hear if you were okay."',
        audioCueDescription: 'Rain on a car roof, a slow clock tick, and a quiet breath before the tape stops.',
        audioFrequency: 220,
        sortOrder: 2
      },
      {
        id: 'art-02-3',
        exhibitionId: 'exh-02',
        accessionNumber: 'OBJ-07 / TRANSCRIPT / TWO COLUMNS',
        title: 'Notes from the Last Tea',
        subtitle: 'What was said vs. what was meant',
        artifactType: 'transcript',
        description: 'Two columns on thin paper.',
        narrativeContent: 'SAID: "Work has been busy."\nMEANT: "Please ask why I look tired."\n\nSAID: "Let’s meet before winter."\nMEANT: "Neither of us will call."',
        crossedWord: { crossed: 'fine', truer: 'afraid', contextAfter: 'of making things awkward.' },
        sortOrder: 3
      },
      {
        id: 'art-02-4',
        exhibitionId: 'exh-02',
        accessionNumber: 'OBJ-08 / BLANK PAGE / PRIVATE',
        title: 'The Blank Page',
        subtitle: 'Never saved unless you ask',
        artifactType: 'object',
        description: 'Clean white paper beside a dark pen.',
        narrativeContent: 'Write whatever you never got to say.\nIt stays private here—never shared, never published.',
        interactivePrompt: 'Write your private unsent message',
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-03',
    slug: 'almost-loved',
    roomNumber: '03',
    title: 'The Person You Almost Loved',
    styledTitle: [
      { text: 'The ' },
      { text: 'Person', italic: true },
      { text: ' You Almost ' },
      { text: 'Loved', italic: true },
    ],
    subtitle: 'Two coffee cups on a rainy stone table.',
    premise: 'Nothing ended here. Something simply never began. Pick up any piece in any order.',
    openingPassage: 'They were never yours to lose.\nThat is why losing them felt so strange.',
    narrative: [
      'You knew how they stirred sugar without looking.\nYou knew they always arrived four minutes early.',
      'In another story, you missed the 9:15 train on purpose.\nYou sat by the foggy glass until the streetlamps came on.',
      'In real life, you were both polite and careful.\nYou didn’t want to ruin what already felt easy.',
      'So you put on separate coats.\nYou left two warm cups half-finished on stone.',
      'Years later, you still remember the rain on that window.\nNot with pain—just a small, quiet wonder.'
    ],
    closingLine: 'We remember the people we almost loved\nbecause they never had time to disappoint us.',
    reflectionPrompt: 'What tiny detail from a near-miss stays in your head?',
    choicePrompt: 'Choose how to remember that rainy evening:',
    choices: [
      {
        id: 'archive-memory',
        label: 'Keep the memory warm and untouched',
        outcomeTitle: 'Behind Glass',
        outcomeText: 'Some evenings stay sweet precisely because ordinary Tuesdays never tested them.'
      },
      {
        id: 'archive-honesty',
        label: 'Admit that imagining is easier than real love',
        outcomeTitle: 'Clear Morning',
        outcomeText: 'Real love takes courage and messy days. Imagined love only asks for rain and a coffee cup.'
      }
    ],
    coverImage: '/src/assets/images/exhibition_almost_loved_1795575555470.jpg',
    environmentConfig: {
      accentHex: '#B88E68',
      lightTintHex: '#8C6E52',
      fogHex: '#100E0C',
      ambientTone: 'cafe',
      architecturalSymbol: 'arch',
      lightDirection: 'Warm café lamp reflected in rain',
      roomLabel: 'East Hall · Corner Table'
    },
    soundscape: 'almost-loved',
    themeTag: 'Near-Miss',
    published: true,
    sortOrder: 3,
    secretArtifact: {
      id: 'sec-03',
      exhibitionId: 'exh-03',
      triggerType: 'click_window',
      triggerHint: 'Touch the fogged café window to wipe a small clear circle.',
      unlockLabel: 'Wipe the foggy café glass',
      title: 'Initials on the Glass',
      accessionNumber: 'SEC-03 / FOGGED GLASS',
      narrativeContent: 'Someone drew a tiny crescent moon in the condensation years ago.\nIt vanishes five seconds after you notice it.',
      stampTitle: 'Rain Glass Witness'
    },
    artifacts: [
      {
        id: 'art-03-1',
        exhibitionId: 'exh-03',
        accessionNumber: 'OBJ-09 / RECEIPT / 19:42',
        title: 'Folded Café Receipt',
        subtitle: 'Two espressos · One pastry',
        artifactType: 'object',
        description: 'Faded thermal paper folded into a small square.',
        narrativeContent: 'You joked over who would pay.\nYou were really just trying to delay putting your coats back on.',
        hiddenNote: 'Margin pencil note: "Platform B leaves in 11 minutes."',
        sortOrder: 1
      },
      {
        id: 'art-03-2',
        exhibitionId: 'exh-03',
        accessionNumber: 'OBJ-10 / PHOTOGRAPH / BLURRED',
        title: 'Blurred Rain Photo',
        subtitle: 'Taken under a café awning',
        artifactType: 'photograph',
        description: 'Someone mid-laugh, half-turned away from the camera.',
        narrativeContent: 'You never asked for their middle name.\nBy the third time you met, it felt too late to ask.',
        sortOrder: 2
      },
      {
        id: 'art-03-3',
        exhibitionId: 'exh-03',
        accessionNumber: 'OBJ-11 / NAPKIN / SONG TITLE',
        title: 'Song Written on a Napkin',
        subtitle: 'Smudged blue ink',
        artifactType: 'audio_recording',
        description: 'A song title scribbled so you wouldn’t forget it on the ride home.',
        narrativeContent: 'You played it seven times on the late train.\nEven now, four soft notes bring back that wet street.',
        audioCueDescription: 'Soft café murmur, rain on glass, and four quiet piano notes.',
        audioFrequency: 261.63,
        sortOrder: 3
      },
      {
        id: 'art-03-4',
        exhibitionId: 'exh-03',
        accessionNumber: 'OBJ-12 / MESSAGE / 22:08',
        title: 'The Slow Reply',
        subtitle: 'Read 22:14 · Answered 7 days later',
        artifactType: 'transcript',
        description: 'Five simple words sent on the way home.',
        narrativeContent: '"Did you make it home?"\n\nSeven days later: "Yes, sorry—busy week. Hope you’re good."\nThat was the whole story.',
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-04',
    slug: 'afraid-to-choose',
    roomNumber: '04',
    title: 'The Life You Were Afraid to Choose',
    styledTitle: [
      { text: 'The Life You Were ' },
      { text: 'Afraid', italic: true },
      { text: ' to ' },
      { text: 'Choose', italic: true },
    ],
    subtitle: 'An empty theatre under one bright light.',
    premise: 'The creative or bold path you watched from the dark seats, never quite stepping onto the wood.',
    openingPassage: 'You told yourself you were being sensible.\nSensible has warm shoes and a clean calendar.',
    narrative: [
      'In this other life, your floor was covered in paint and sawdust.',
      'Some mornings, you woke up terrified.\nNothing sold for months, and your friends bought houses while you fixed an old coat.',
      'Fear was right about one thing: it really was hard.',
      'What fear forgot to mention was the quiet pride of trying.\nAnd how good five o’clock light looked on an unfinished canvas.',
      'You don’t have to hate your cautious self.\nThey kept you safe. They just also kept you waiting.'
    ],
    closingLine: 'Fear protected you from failing.\nIt may also have protected you from finding out.',
    reflectionPrompt: 'What did you quietly love, while telling yourself it belonged to braver people?',
    choicePrompt: 'Step under the single spotlight:',
    choices: [
      {
        id: 'step-spotlight',
        label: 'Pick up the charcoal and draw one crooked line',
        outcomeTitle: 'An Honest Start',
        outcomeText: 'Starting badly feels much lighter than standing back forever.'
      },
      {
        id: 'bow-practical',
        label: 'Turn off the stage lamp and thank your cautious self',
        outcomeTitle: 'Safe Harbour',
        outcomeText: 'Caution kept the rain off your roof. You can thank it without letting it lock every door.'
      }
    ],
    environmentConfig: {
      accentHex: '#C29B61',
      lightTintHex: '#9A7848',
      fogHex: '#0A0A0B',
      ambientTone: 'spotlight',
      architecturalSymbol: 'stage',
      lightDirection: 'Single overhead theatre spotlight',
      roomLabel: 'West Hall · Empty Stage'
    },
    soundscape: 'afraid-to-choose',
    themeTag: 'Fear',
    published: true,
    sortOrder: 4,
    secretArtifact: {
      id: 'sec-04',
      exhibitionId: 'exh-04',
      triggerType: 'click_instrument',
      triggerHint: 'Strike the brass tuning fork twice inside the studio.',
      unlockLabel: 'Strike the tuning fork in the dark',
      title: 'Backstage Chalk Mark',
      accessionNumber: 'SEC-04 / STAGE FLOOR',
      narrativeContent: 'Under the spotlight dust, someone drew a small white X on the stage floor.\nA note beside it says: "Stand here anyway. Your voice will catch up."',
      stampTitle: 'Stage Courage'
    },
    artifacts: [
      {
        id: 'art-04-1',
        exhibitionId: 'exh-04',
        accessionNumber: 'OBJ-13 / CANVAS / UNFINISHED',
        title: 'Unfinished Linen Canvas',
        subtitle: 'Charcoal lines · No paint yet',
        artifactType: 'object',
        description: 'Clean white cloth stretched on wood, stopped right before the first brush stroke.',
        narrativeContent: 'You stopped while it could still be anything.\nAs long as you never finished it, nobody could say it wasn’t good enough.',
        rotatable: true,
        sortOrder: 1
      },
      {
        id: 'art-04-2',
        exhibitionId: 'exh-04',
        accessionNumber: 'OBJ-14 / LETTER / APRIL 12',
        title: 'The "No" Letter',
        subtitle: 'Creased from reading thirty times',
        artifactType: 'letter',
        description: 'Three polite sentences on cream paper.',
        narrativeContent: '"We saw promise in your work, but we have no space this autumn."\nIn the other life, you mailed your work again in November.',
        redactedLine: 'I threw the second application in a drawer for six months before walking to the postbox.',
        sortOrder: 2
      },
      {
        id: 'art-04-3',
        exhibitionId: 'exh-04',
        accessionNumber: 'OBJ-15 / NOTEBOOK / PAGES 1–140',
        title: 'Pocket Sketchbook',
        subtitle: 'Drawings mixed with rent math',
        artifactType: 'timeline',
        description: 'Every other page is a sketch; every opposite page is grocery prices.',
        narrativeContent: 'Page 12: A theatre stage.\nPage 13: "Rent, bus pass, oats."\nPage 44: "Maybe next spring."',
        fragments: [
          { id: 's1', label: 'Year 1', text: 'Night classes after work.' },
          { id: 's2', label: 'Year 3', text: 'Two full books. Zero mailed.' },
          { id: 's3', label: 'Year 6', text: 'Pencils moved to the top shelf.' }
        ],
        sortOrder: 3
      },
      {
        id: 'art-04-4',
        exhibitionId: 'exh-04',
        accessionNumber: 'OBJ-16 / TUNING FORK / 440 HZ',
        title: 'Brass Tuning Fork',
        subtitle: 'In a worn felt box',
        artifactType: 'audio_recording',
        description: 'One pure metal note before the room fills up.',
        narrativeContent: 'Before the crowd, before the grades, there is just one clean sound hanging in the dust.',
        audioCueDescription: 'Wooden theatre creak and one steady brass ring.',
        audioFrequency: 293.66,
        rotatable: true,
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-05',
    slug: 'ordinary-life',
    roomNumber: '05',
    title: 'The Ordinary Life',
    styledTitle: [
      { text: 'The ' },
      { text: 'Ordinary', italic: true },
      { text: ' Life' },
    ],
    subtitle: 'Sunday morning through a garden door.',
    premise: 'No big prizes. No headlines. Just warm bread, a small yard, and quiet love.',
    openingPassage: 'For years you thought a good life had to be loud.\nLook at the light on these stone steps.',
    narrative: [
      'The kitchen floor slopes a little near the sink.\nSomeone leaves their garden shoes crookedly by the door.',
      'Nobody writes books about Tuesday soup.\nNobody claps when you know every neighbor’s dog by name.',
      'Yet the air here smells like cut lavender and warm toast.\nNothing is urgent for twenty whole minutes.',
      'You realize how hard you worked to impress strangers.\nWhile this quiet Sunday was waiting in plain sight.'
    ],
    closingLine: 'You looked so long for a remarkable life,\nyou almost missed the one that was remarkable to you.',
    reflectionPrompt: 'What small, ordinary habit quietly makes a day feel worth living?',
    choicePrompt: 'Pause by the garden doorway:',
    choices: [
      {
        id: 'sit-steps',
        label: 'Sit on the warm stone steps and listen to the birds',
        outcomeTitle: 'Sunday at Nine',
        outcomeText: 'You don’t check the clock once. Nothing important is late.'
      },
      {
        id: 'water-plants',
        label: 'Water the herb pots beside the wood door',
        outcomeTitle: 'Small Care',
        outcomeText: 'Water hits dry earth. Doing small kind things every day turns out to be plenty.'
      }
    ],
    coverImage: '/src/assets/images/exhibition_ordinary_garden_1795575556418.jpg',
    environmentConfig: {
      accentHex: '#A69D7E',
      lightTintHex: '#7A8C72',
      fogHex: '#121310',
      ambientTone: 'garden',
      architecturalSymbol: 'doorway',
      lightDirection: 'Soft green morning daylight',
      roomLabel: 'South Hall · Garden Door'
    },
    soundscape: 'ordinary-life',
    themeTag: 'Stillness',
    published: true,
    sortOrder: 5,
    secretArtifact: {
      id: 'sec-05',
      exhibitionId: 'exh-05',
      triggerType: 'click_window',
      triggerHint: 'Touch the sunlit doorway curtain to look out into the garden.',
      unlockLabel: 'Part the linen curtain',
      title: 'The Spare Shed Key',
      accessionNumber: 'SEC-05 / GARDEN HOOK',
      narrativeContent: 'Hanging on a rusty nail beside the door is a familiar brass key.\nIn Room 01 it unlocked a city flat. Here, it opens a wooden shed full of flower pots.',
      stampTitle: 'Sunday Light'
    },
    artifacts: [
      {
        id: 'art-05-1',
        exhibitionId: 'exh-05',
        accessionNumber: 'OBJ-17 / MUG / CHIPPED',
        title: 'Chipped Stone Mug',
        subtitle: 'Warm in both hands · Eleven winters old',
        artifactType: 'object',
        description: 'A heavy clay mug with a tiny crack near the rim.',
        narrativeContent: 'You never threw it out because it keeps tea warm for twenty-five minutes.\nJust enough time to read before the street wakes up.',
        rotatable: true,
        sortOrder: 1
      },
      {
        id: 'art-05-2',
        exhibitionId: 'exh-05',
        accessionNumber: 'OBJ-18 / NOTE / FRIDGE DOOR',
        title: 'Errand List in Blue Ink',
        subtitle: 'Torn from a small notepad',
        artifactType: 'letter',
        description: 'A kitchen note about pears and hardware store hours.',
        narrativeContent: '"Grocer closes at 6.\nAsk for the soft pears in the back box.\nBack by five for soup."',
        connectedFromExhibitionId: 'exh-01',
        connectedHint: 'Notice the handwriting—in Room 01 it started a lonely letter. Here it makes dinner for two.',
        sortOrder: 2
      },
      {
        id: 'art-05-3',
        exhibitionId: 'exh-05',
        accessionNumber: 'OBJ-19 / SOUND / GARDEN GATE',
        title: 'Morning Gate Latch',
        subtitle: 'Recorded 08:15 Sunday',
        artifactType: 'audio_recording',
        description: 'Iron latch lifting, gravel crunching, a blackbird in the hedge.',
        narrativeContent: 'No schedule. No big speech.\nJust morning wind through white curtains.',
        audioCueDescription: 'Gentle morning breeze, garden birds, and soft sunlit warmth.',
        audioFrequency: 329.63,
        sortOrder: 3
      },
      {
        id: 'art-05-4',
        exhibitionId: 'exh-05',
        accessionNumber: 'OBJ-20 / PHOTOGRAPH / STONE STEPS',
        title: 'Wooden Shoes by the Door',
        subtitle: 'Warm morning light',
        artifactType: 'photograph',
        description: 'Two worn shoes left crookedly beside clay pots.',
        narrativeContent: 'Nothing in this picture is rare.\nThat is why it makes your throat tight.',
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-06',
    slug: 'didnt-give-up',
    roomNumber: '06',
    title: "The Version That Didn't Give Up",
    styledTitle: [
      { text: 'The Version That ' },
      { text: "Didn't", italic: true },
      { text: ' Give Up' },
    ],
    subtitle: 'Eleven years in a cold workshop.',
    premise: 'You kept going after everyone else stopped. This room shows the real cost—not a poster slogan.',
    openingPassage: 'People only clap at the finish line.\nNobody photographs year six at one in the morning.',
    narrative: [
      'In this room, you refused to quit.\nYou worked weekends while friends went to weddings.',
      'Most nights were not exciting.\nThey were boring, cold, and smelled like metal dust.',
      'By year seven, even you forgot why you started.\nBy year nine, the hinge finally stopped slipping.',
      'When it worked at last, no crowd cheered.\nIt just changed how you trusted your own word.'
    ],
    closingLine: 'Not quitting does not promise a crown.\nIt only shows you what is on the far side of being tired.',
    reflectionPrompt: 'What would you have kept doing, even if nobody clapped at the end?',
    choicePrompt: 'Look over the scarred workbench:',
    choices: [
      {
        id: 'honor-cost',
        label: 'Respect the work, and forgive yourself for walking away',
        outcomeTitle: 'Fair Trade',
        outcomeText: 'Stopping was not weakness. Seeing the real price tag makes it easier to breathe.'
      },
      {
        id: 'keep-making',
        label: 'Set the broken gear beside the good one and keep going',
        outcomeTitle: 'Quiet Patience',
        outcomeText: 'You can pick small work back up without turning your whole life into a fight.'
      }
    ],
    environmentConfig: {
      accentHex: '#9C8359',
      lightTintHex: '#8E734A',
      fogHex: '#0B0B0A',
      ambientTone: 'workshop',
      architecturalSymbol: 'compass',
      lightDirection: 'Clamped desk lamp over wood',
      roomLabel: 'West Hall · Workshop Bench'
    },
    soundscape: 'didnt-give-up',
    themeTag: 'Persistence',
    published: true,
    sortOrder: 6,
    secretArtifact: {
      id: 'sec-06',
      exhibitionId: 'exh-06',
      triggerType: 'wait_20s',
      triggerHint: 'Stay quietly at the workbench for twenty seconds to notice what is behind the calendar.',
      unlockLabel: 'Wait beside the workbench',
      title: 'Prototype #19',
      accessionNumber: 'SEC-06 / BACK DRAWER',
      narrativeContent: 'Hidden behind eleven years of failed metal parts is one smooth brass joint.\nIt turns without a sound. Nobody ever saw it but you.',
      stampTitle: 'Eleven Winters'
    },
    artifacts: [
      {
        id: 'art-06-1',
        exhibitionId: 'exh-06',
        accessionNumber: 'OBJ-21 / CALENDAR / YEARS IV–XI',
        title: 'Marked Wall Calendar',
        subtitle: 'Small red tally marks',
        artifactType: 'timeline',
        description: 'Eight years of late nights counted in pencil strokes.',
        narrativeContent: 'Year 4: 180 nights.\nYear 7: "Think about stopping."\nYear 11: "Works in the cold too."',
        fragments: [
          { id: 'w1', label: 'Year 2', text: 'First letter saying no.' },
          { id: 'w2', label: 'Year 6', text: 'Borrowed cash to fix the motor.' },
          { id: 'w3', label: 'Year 11', text: 'Shipped forty pieces quietly.' }
        ],
        sortOrder: 1
      },
      {
        id: 'art-06-2',
        exhibitionId: 'exh-06',
        accessionNumber: 'OBJ-22 / GEAR #07 / CRACKED',
        title: 'Broken Brass Gear #07',
        subtitle: 'Split right down the middle',
        artifactType: 'object',
        description: 'The seventh try, kept on the shelf as a reminder.',
        narrativeContent: 'To strangers, #07 looked just like #06.\nOnly you knew it lasted thirty seconds longer before snapping.',
        rotatable: true,
        sortOrder: 2
      },
      {
        id: 'art-06-3',
        exhibitionId: 'exh-06',
        accessionNumber: 'OBJ-23 / LEDGER / COFFEE STAINED',
        title: 'Note After a Missed Party',
        subtitle: 'Written 01:15 a.m.',
        artifactType: 'letter',
        description: 'A short line in a spiral notebook.',
        narrativeContent: '"They stopped asking when it will be done.\nThat hurts less than pity.\nStill—the hinge doesn’t stick anymore."',
        crossedWord: { crossed: 'fine', truer: 'lonely', contextAfter: 'in the workshop tonight.' },
        sortOrder: 3
      },
      {
        id: 'art-06-4',
        exhibitionId: 'exh-06',
        accessionNumber: 'OBJ-24 / AUDIO / 01:20 AM',
        title: 'Bench Hum & File Sound',
        subtitle: 'Late night workshop noise',
        artifactType: 'audio_recording',
        description: 'Low lamp buzz, slow metal filing, rain on tin.',
        narrativeContent: 'The sound of staying when nothing feels heroic.',
        audioCueDescription: 'Low workshop hum and steady hand-tool strokes.',
        audioFrequency: 146.83,
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-07',
    slug: 'childhood-house',
    roomNumber: '07',
    title: 'The House You Grew Up In',
    styledTitle: [
      { text: 'The ' },
      { text: 'House', italic: true },
      { text: ' You Grew Up In' },
    ],
    subtitle: 'Rooms smaller than memory remembers.',
    premise: 'The museum does not know your childhood. These are fictional rooms where you can place a memory of your own.',
    openingPassage: 'When you go back years later, the hallway is tiny.\nIt takes five steps, not twenty.',
    narrative: [
      'Four o’clock light falls across the kitchen floor.\nA fan turns slowly above an empty table.',
      'From the next room, a faint radio plays.\nYou can’t quite make out the words.',
      'Everything you worried about at age ten fit in a canvas bag.\nIt still felt heavier than anything you carry now.',
      'Touch any object below to inspect it.\nIf it reminds you of something real, you can attach your own private memory.'
    ],
    closingLine: 'You can never go back to the house you left,\nbecause the kid who lived there grew too tall for its doors.',
    reflectionPrompt: 'What sound or smell from early life still takes you right back to a hallway?',
    choicePrompt: 'Before leaving the parlor, choose what stays warm:',
    choices: [
      {
        id: 'keep-afternoon',
        label: 'Keep the quiet four o’clock light before anyone got home',
        outcomeTitle: 'After School',
        outcomeText: 'For one hour every afternoon, the whole house belonged to dust and daydreams.'
      },
      {
        id: 'keep-kitchen',
        label: 'Keep the sound of voices drifting from the kitchen',
        outcomeTitle: 'Borrowed Shelter',
        outcomeText: 'Much of who you are was shaped quietly while nobody was taking notes.'
      }
    ],
    environmentConfig: {
      accentHex: '#B89F74',
      lightTintHex: '#A68B60',
      fogHex: '#12100E',
      ambientTone: 'hearth',
      architecturalSymbol: 'clock',
      lightDirection: 'Warm 4:30 p.m. hallway sun',
      roomLabel: 'South Hall · Quiet Parlor'
    },
    soundscape: 'childhood-house',
    themeTag: 'Memory',
    published: true,
    sortOrder: 7,
    allowMemoryAssociation: true,
    secretArtifact: {
      id: 'sec-07',
      exhibitionId: 'exh-07',
      triggerType: 'click_clock',
      triggerHint: 'Touch the stopped wall clock three times or open it carefully.',
      unlockLabel: 'Touch the stopped kitchen clock',
      title: 'Pencil Height Marks',
      accessionNumber: 'SEC-07 / DOORFRAME',
      narrativeContent: 'Behind the open parlor door are six faint pencil marks on the painted wood.\nDates beside them—and one summer where you grew two inches and forgot to write the year.',
      stampTitle: 'Hallway Measure'
    },
    artifacts: [
      {
        id: 'art-07-1',
        exhibitionId: 'exh-07',
        accessionNumber: 'OBJ-25 / WALL CLOCK / 4:17',
        title: 'Stopped Kitchen Clock',
        subtitle: 'Hands stuck at 4:17',
        artifactType: 'clock',
        description: 'A round cream clock that stopped during a summer storm.',
        narrativeContent: 'Four-seventeen was the exact hour after school when afternoons felt endless.',
        rotatable: true,
        sortOrder: 1
      },
      {
        id: 'art-07-2',
        exhibitionId: 'exh-07',
        accessionNumber: 'OBJ-26 / SCHOOL BAG / CANVAS',
        title: 'Canvas School Bag',
        subtitle: 'Ink spot inside the pocket',
        artifactType: 'object',
        description: 'Heavy cloth bag holding two library books and a bent ruler.',
        narrativeContent: 'Every worry you had at age ten lived inside two zippered pockets.',
        sortOrder: 2
      },
      {
        id: 'art-07-3',
        exhibitionId: 'exh-07',
        accessionNumber: 'OBJ-27 / PHOTOGRAPH / KITCHEN',
        title: 'Faded Kitchen Photo',
        subtitle: 'Rounded corners · Color shifted',
        artifactType: 'photograph',
        description: 'A wooden table with a fruit bowl and half a newspaper.',
        narrativeContent: 'Nobody took photos of ordinary afternoons.\nThose are the ones you miss most.',
        sortOrder: 3
      },
      {
        id: 'art-07-4',
        exhibitionId: 'exh-07',
        accessionNumber: 'OBJ-28 / RADIO & FAN / PARLOR',
        title: 'Ceiling Fan & Radio',
        subtitle: 'Fictional house sound',
        artifactType: 'audio_recording',
        description: 'Slow wooden blades overhead and a low kitchen radio.',
        narrativeContent: 'A fictional memory of shelter—familiar without claiming to be yours.',
        connectedFromExhibitionId: 'exh-03',
        connectedHint: 'Listen closely: the faint melody on the kitchen radio is the same song written on the napkin in Room 03.',
        audioCueDescription: 'Soft ceiling fan pulse, warm radio static, and a distant melody.',
        audioFrequency: 246.94,
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-08',
    slug: 'missed-call',
    roomNumber: '08',
    title: "The Call You Didn't Make",
    styledTitle: [
      { text: 'The Call You ' },
      { text: "Didn't", italic: true },
      { text: ' Make' },
    ],
    subtitle: 'A dark room, a phone, and a ticking clock.',
    premise: 'One phone call could have changed a week or a decade. None of the outcomes here is promised as better.',
    openingPassage: 'You picked up the phone twice.\nBoth times, you set it back down.',
    narrative: [
      'A number stayed memorized long after it stopped belonging to anyone you knew.',
      'We like to think making the call would have fixed everything neatly.',
      'This room refuses that easy story.\nIf you had dialed, you might have mended things—or learned you were already strangers.',
      'Look at the three possible lines below.\nNone of them is labeled the right one.'
    ],
    closingLine: 'Every unmade call holds three futures—\nand none of them promises you would have liked it.',
    reflectionPrompt: 'Why do we assume the road we skipped would have been kinder?',
    choicePrompt: 'Choose which uncertain line to leave open:',
    choices: [
      {
        id: 'branch-repaired',
        label: 'Line A · They answer—and rebuilding trust is harder than silence',
        outcomeTitle: 'Real Work',
        outcomeText: 'Speaking again was honest, though it took months of awkwardness to feel easy again.'
      },
      {
        id: 'branch-voicemail',
        label: 'Line B · It rings five times and goes to a polite voicemail',
        outcomeTitle: 'One-Sided Bell',
        outcomeText: 'You left your name and waited. Calling didn’t force an answer—it only showed you tried.'
      },
      {
        id: 'branch-closure',
        label: 'Line C · You talk for ninety seconds and realize you both moved on',
        outcomeTitle: 'Clean Air',
        outcomeText: 'Nothing broke. Hanging up simply ended a question you had carried for years.'
      }
    ],
    environmentConfig: {
      accentHex: '#9A8C78',
      lightTintHex: '#5E6873',
      fogHex: '#08090B',
      ambientTone: 'wire',
      architecturalSymbol: 'receiver',
      lightDirection: 'Cool moonlight on black bakelite',
      roomLabel: 'North Hall · Telephone Booth'
    },
    soundscape: 'missed-call',
    themeTag: 'Uncertainty',
    published: true,
    sortOrder: 8,
    secretArtifact: {
      id: 'sec-08',
      exhibitionId: 'exh-08',
      triggerType: 'wait_20s',
      triggerHint: 'Wait twenty seconds beside the ticking clock without picking up the phone.',
      unlockLabel: 'Listen past midnight',
      title: 'The Torn Number Slip',
      accessionNumber: 'SEC-08 / DESK BLOTTER',
      narrativeContent: 'At 00:01, the desk clock chimes softly once.\nUnder the blotter lies a paper scrap with seven digits crossed out and written again.',
      stampTitle: 'Midnight Line'
    },
    artifacts: [
      {
        id: 'art-08-1',
        exhibitionId: 'exh-08',
        accessionNumber: 'OBJ-29 / TELEPHONE / ROTARY',
        title: 'Black Rotary Phone',
        subtitle: 'Coiled cord · Heavy dial',
        artifactType: 'telephone',
        description: 'A black phone on a stone stand. Lift it to hear the open line.',
        narrativeContent: 'The dial clicks back slowly—seven numbers between hesitation and choice.',
        audioCueDescription: 'Clear analog dial tone and steady clock ticks.',
        audioFrequency: 349.23,
        rotatable: true,
        sortOrder: 1
      },
      {
        id: 'art-08-2',
        exhibitionId: 'exh-08',
        accessionNumber: 'OBJ-30 / FILE 08-A / ANSWERED',
        title: 'Outcome A: They Picked Up',
        subtitle: 'Uncertain branch',
        artifactType: 'transcript',
        description: 'What might have happened on the fourth ring.',
        narrativeContent: '"I didn’t think you’d call." — "Neither did I."\nRelief lasted twenty minutes. Then came two years of catching up.',
        sortOrder: 2
      },
      {
        id: 'art-08-3',
        exhibitionId: 'exh-08',
        accessionNumber: 'OBJ-31 / FILE 08-B / CHANGED',
        title: 'Outcome B: Wrong Number',
        subtitle: 'Uncertain branch',
        artifactType: 'transcript',
        description: 'When waiting lasted longer than the phone plan.',
        narrativeContent: 'A polite stranger answers.\nYou apologize and realize the door had quietly closed months ago.',
        sortOrder: 3
      },
      {
        id: 'art-08-4',
        exhibitionId: 'exh-08',
        accessionNumber: 'OBJ-32 / DESK CLOCK / 23:58',
        title: 'Brass Desk Clock',
        subtitle: 'Two minutes to midnight',
        artifactType: 'clock',
        description: 'Stopped right at the minute you decided it was too late to call.',
        narrativeContent: 'At 23:58 you told yourself you shouldn’t wake them.\nBy morning the nerve was gone.',
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-09',
    slug: 'prove-nothing',
    roomNumber: '09',
    title: 'The Life That Never Needed to Prove Anything',
    styledTitle: [
      { text: 'The Life That Never Needed to ' },
      { text: 'Prove', italic: true },
      { text: ' Anything' },
    ],
    subtitle: 'Pine wind through an open wood window.',
    premise: 'No trophies. No crowd. Just a quiet cabin and mornings that belong only to you.',
    openingPassage: 'There are no awards on these wood walls.\nNobody outside this valley knows what you did today.',
    narrative: [
      'At first, living without an audience felt like vanishing.\nYou waited for someone to ask what you were building next.',
      'Slowly, the rush faded away.\nA walk in the pines became just a walk in the pines—not a story to post or prove.',
      'You read books slowly.\nYou drank hot tea while mist lifted off the trees.',
      'Here, the air feels wider than anywhere else in the museum.'
    ],
    closingLine: 'Nobody knew how good this life was.\nThat was the point.',
    reflectionPrompt: 'Who would you be if nobody kept score of your year?',
    choicePrompt: 'Stand by the open cedar window:',
    choices: [
      {
        id: 'open-book',
        label: 'Read two quiet pages without taking notes',
        outcomeTitle: 'Unmeasured Morning',
        outcomeText: 'For once, nothing you learn needs to be repeated to impress anyone.'
      },
      {
        id: 'breathe-pines',
        label: 'Watch the valley fog lift off the trees',
        outcomeTitle: 'Enough',
        outcomeText: 'The mountains never ask for your resume. You breathe out and feel whole.'
      }
    ],
    coverImage: '/src/assets/images/exhibition_prove_nothing_cabin_1795575556431.jpg',
    environmentConfig: {
      accentHex: '#A8A292',
      lightTintHex: '#6E8275',
      fogHex: '#101412',
      ambientTone: 'pine',
      architecturalSymbol: 'horizon',
      lightDirection: 'Cool green dawn light',
      roomLabel: 'East Hall · Cedar Cabin'
    },
    soundscape: 'prove-nothing',
    themeTag: 'Enoughness',
    published: true,
    sortOrder: 9,
    secretArtifact: {
      id: 'sec-09',
      exhibitionId: 'exh-09',
      triggerType: 'click_window',
      triggerHint: 'Touch the open wooden casement overlooking the pine ridge.',
      unlockLabel: 'Lean out the open cabin window',
      title: 'Carved Initials on the Sill',
      accessionNumber: 'SEC-09 / CEDAR SILL',
      narrativeContent: 'Someone carved only the date they stopped rushing—not their name.\nWind moves through the wet needles below.',
      stampTitle: 'Open Window'
    },
    artifacts: [
      {
        id: 'art-09-1',
        exhibitionId: 'exh-09',
        accessionNumber: 'OBJ-33 / FIELD BOOK / LINEN',
        title: 'Linen Field Notebook',
        subtitle: 'Notes on birds and bread',
        artifactType: 'letter',
        description: 'Plain pages filled with frost dates and soup recipes.',
        narrativeContent: '"May 14: Mist stayed low until nine.\nBread rose well.\nWalked four miles and spoke to nobody until dusk."',
        sortOrder: 1
      },
      {
        id: 'art-09-2',
        exhibitionId: 'exh-09',
        accessionNumber: 'OBJ-34 / FRAME / EMPTY',
        title: 'Empty Walnut Frame',
        subtitle: 'Hanging beside the stove',
        artifactType: 'object',
        description: 'Clean glass with nothing inside.',
        narrativeContent: 'You decided not to hang anything that needed explaining to guests.',
        rotatable: true,
        sortOrder: 2
      },
      {
        id: 'art-09-3',
        exhibitionId: 'exh-09',
        accessionNumber: 'OBJ-35 / AUDIO / 06:05 AM',
        title: 'Pine Wind & Stove',
        subtitle: 'Dawn recording',
        artifactType: 'audio_recording',
        description: 'Cool mountain air moving through needles and wood popping softly.',
        narrativeContent: 'The sound of a day that owes nobody anything.',
        audioCueDescription: 'Mountain wind in pine trees and soft open harmony.',
        audioFrequency: 174.61,
        sortOrder: 3
      },
      {
        id: 'art-09-4',
        exhibitionId: 'exh-09',
        accessionNumber: 'OBJ-36 / MUG / PINE DESK',
        title: 'Clay Mug by the Window',
        subtitle: 'Warm tea · Misty ridge',
        artifactType: 'photograph',
        description: 'Steaming tea next to an open book.',
        narrativeContent: 'A whole life fitting comfortably inside one quiet morning.',
        sortOrder: 4
      }
    ]
  },
  {
    id: 'exh-10',
    slug: 'last-room',
    roomNumber: '10',
    title: 'The Last Room',
    styledTitle: [
      { text: 'The ' },
      { text: 'Last', italic: true },
      { text: ' Room' },
    ],
    subtitle: 'A tall mirror at the end of the hall.',
    premise: 'No glass cases. No letters. The music slowly fades into silence.',
    openingPassage: 'All these lives were only stories.\nThis one is still happening.',
    narrative: [
      'Every room before this door was an act of imagination.',
      'As the sound grows quiet, feel the solid floor under your shoes.',
      'You don’t have to live every road to have lived well.',
      'You can’t walk every road.\nBut you are standing on one.'
    ],
    closingLine: 'All these lives were only stories.\nThis one is still happening.',
    reflectionPrompt: 'Looking in the quiet glass, what matters most in the life you are walking today?',
    choicePrompt: 'There is no test here. Stay as long as you want, or step onward:',
    choices: [
      {
        id: 'remain-silence',
        label: 'Stay a moment in the quiet room',
        outcomeTitle: 'Present Tense',
        outcomeText: 'Nothing is rushing you. Your reflection waits steadily in the dark glass.'
      },
      {
        id: 'proceed-mirror',
        label: 'Walk into the Mirror Room of your visit',
        outcomeTitle: 'Turning Home',
        outcomeText: 'Behind the mirror, a bright hall leads back out into the world.'
      }
    ],
    environmentConfig: {
      accentHex: '#E7E0D4',
      lightTintHex: '#E7E0D4',
      fogHex: '#050505',
      ambientTone: 'mirror',
      architecturalSymbol: 'mirror',
      lightDirection: 'Soft halo around floor-to-ceiling mirror',
      roomLabel: 'End of the Hall · The Mirror'
    },
    soundscape: 'last-room',
    themeTag: 'Now',
    published: true,
    sortOrder: 10,
    isLastRoom: true,
    secretArtifact: {
      id: 'sec-10',
      exhibitionId: 'exh-10',
      triggerType: 'wait_20s',
      triggerHint: 'Stay inside the silence of The Last Room for twenty seconds.',
      unlockLabel: 'Stand in silence before the mirror',
      title: 'Dust on the Mirror Frame',
      accessionNumber: 'SEC-10 / SILENCE',
      narrativeContent: 'After twenty quiet seconds, a single line appears at the bottom edge of the glass:\n"You made it here today. That is enough."',
      stampTitle: 'Present Witness'
    },
    artifacts: [
      {
        id: 'art-10-1',
        exhibitionId: 'exh-10',
        accessionNumber: 'OBJ-37 / MIRROR / UNFRAMED',
        title: 'The Tall Mirror',
        subtitle: 'Dark polished glass',
        artifactType: 'object',
        description: 'No plaque. Only a quiet reflection of the visitor standing here.',
        narrativeContent: 'You can’t walk every road.\nBut you are standing on one.',
        sortOrder: 1
      }
    ]
  },
  {
    id: 'exh-11',
    slug: 'hallway-between',
    roomNumber: '11',
    title: 'The Hallway Between Choices',
    styledTitle: [
      { text: 'The ' },
      { text: 'Hallway', italic: true },
      { text: ' Between Choices' },
    ],
    subtitle: 'A hidden door that only appeared after five rooms.',
    premise: 'This door was not on the map when you walked in. It holds the quiet space between one life and the next.',
    openingPassage: 'You walked through five doors.\nSo a sixth one opened where there used to be a wall.',
    narrative: [
      'Most people think a life changes in one loud afternoon.',
      'Usually it changes in an ordinary hallway—between putting on a coat and unlocking a door.',
      'Here sit the small objects that followed you from other rooms.\nA brass key. A folded ticket. A half-remembered tune.',
      'They remind you that every version of you is still made of the same small kindnesses.'
    ],
    closingLine: 'Even the doors you missed\nhelped teach your hands how to open this one.',
    reflectionPrompt: 'What small thing stays true about you, no matter which road you pick?',
    choicePrompt: 'Before leaving this secret hall:',
    choices: [
      {
        id: 'carry-threads',
        label: 'Carry the small threads gently back to the main hall',
        outcomeTitle: 'Whole Story',
        outcomeText: 'Nothing you ever wondered about was wasted. Every room belonged to the same person.'
      }
    ],
    environmentConfig: {
      accentHex: '#B39A70',
      lightTintHex: '#B39A70',
      fogHex: '#0A0908',
      ambientTone: 'hallway',
      architecturalSymbol: 'key',
      lightDirection: 'Thin golden seam along dark stone',
      roomLabel: 'Hidden Wing · Room 11'
    },
    soundscape: 'secret-hallway',
    themeTag: 'Secret Room',
    published: true,
    sortOrder: 11,
    isSecretRoom: true,
    artifacts: [
      {
        id: 'art-11-1',
        exhibitionId: 'exh-11',
        accessionNumber: 'OBJ-38 / PASSAGE / CONNECTED',
        title: 'The Second Ticket',
        subtitle: 'Stamped with today’s date',
        artifactType: 'object',
        description: 'A clean cardstock ticket waiting on a dark stone bench.',
        narrativeContent: 'In Room 01, a ticket stayed in a pocket.\nHere, the date is blank—meaning you haven’t missed the next train yet.',
        connectedFromExhibitionId: 'exh-01',
        connectedHint: 'Connected to Room 01: The unused train ticket returns here, unstamped.',
        rotatable: true,
        sortOrder: 1
      },
      {
        id: 'art-11-2',
        exhibitionId: 'exh-11',
        accessionNumber: 'OBJ-39 / KEY RING / BRASS',
        title: 'Three Keys on One Ring',
        subtitle: 'City flat · Garden shed · Front door',
        artifactType: 'object',
        description: 'Three worn brass keys resting together.',
        narrativeContent: 'One key for the city you never tried.\nOne for the garden you slowed down to see.\nAnd one for the home you actually return to tonight.',
        connectedFromExhibitionId: 'exh-05',
        connectedHint: 'Joins the brass key from Room 01 and the shed key from Room 05.',
        sortOrder: 2
      },
      {
        id: 'art-11-3',
        exhibitionId: 'exh-11',
        accessionNumber: 'OBJ-40 / CHIME / SECRET HALL',
        title: 'Echo of Five Rooms',
        subtitle: 'Warm harmonic chord',
        artifactType: 'audio_recording',
        description: 'All five earlier room notes blended softly together.',
        narrativeContent: 'Listen closely: every life you imagined shares the same quiet heartbeat.',
        audioCueDescription: 'Gentle layered harmonic chime echoing across stone.',
        audioFrequency: 392,
        sortOrder: 3
      }
    ]
  }
];
