/* Reference data (categories, chapters, prompts) and the example family shown on first open. */
(function () {
  const CATEGORIES = [
    { id: 'birthday', name: 'Birthday' },
    { id: 'love', name: 'Love & proposal' },
    { id: 'marriage', name: 'Marriage' },
    { id: 'child', name: 'Children' },
    { id: 'firsts', name: 'Firsts' },
    { id: 'school', name: 'School & college' },
    { id: 'work', name: 'Work & career' },
    { id: 'success', name: 'Success' },
    { id: 'hardship', name: 'Hardship & failure' },
    { id: 'loss', name: 'Loss' },
    { id: 'friends', name: 'Friendship' },
    { id: 'home', name: 'Home & roots' },
    { id: 'travel', name: 'Travel' },
    { id: 'festival', name: 'Festivals & faith' },
    { id: 'health', name: 'Health' },
    { id: 'everyday', name: 'Everyday life' }
  ];

  /* chapters follow the storyteller's age, so the timeline organises itself */
  const CHAPTERS = [
    { id: 'childhood', name: 'Childhood', from: 0, to: 12 },
    { id: 'growing', name: 'Growing up', from: 13, to: 17 },
    { id: 'becoming', name: 'Becoming myself', from: 18, to: 24 },
    { id: 'building', name: 'Building a life', from: 25, to: 39 },
    { id: 'steady', name: 'The steady years', from: 40, to: 59 },
    { id: 'elder', name: 'Looking back', from: 60, to: 150 }
  ];

  const MOODS = {
    '-3': 'One of the hardest days of my life',
    '-2': 'A really difficult time',
    '-1': 'A low moment',
    '0': 'An ordinary, important day',
    '1': 'A good day',
    '2': 'A proud, happy time',
    '3': 'One of the best days of my life'
  };

  const PROMPTS = {
    childhood: [
      'What is your earliest memory?',
      'Describe the house you grew up in, room by room.',
      'What did your mother cook that you still miss?',
      'Who was your best friend as a child, and what did you get up to?',
      'What were you most afraid of as a child?',
      'What games did you play in the street?',
      'What did your father do for work, and what did you think of it?',
      'Tell the story of a time you got into real trouble.',
      'What did a normal Sunday look like?',
      'What was your favourite festival, and how did your family celebrate it?'
    ],
    growing: [
      'Who was the teacher who changed how you saw yourself?',
      'What was your first real failure, and how did you get through it?',
      'What music did you play over and over?',
      'What did you want to be when you grew up?',
      'Tell me about your first crush.',
      'What was a rule at home you hated then but understand now?',
      'What did you do with your first money of your own?',
      'When did you first feel like an adult?'
    ],
    becoming: [
      'How did you choose your college or your first job?',
      'Tell the story of the day you met the love of your life.',
      'How did the proposal happen? Leave nothing out.',
      'What was your wedding day really like, behind the photos?',
      'What did your first salary buy?',
      'Which friend from those years do you still think about?',
      'What risk did you take that your parents disagreed with?',
      'Where did you live on your own for the first time?'
    ],
    building: [
      'Describe the day your first child was born.',
      'What do you remember about your child’s first steps or first words?',
      'What was the hardest year of your marriage, and what kept you together?',
      'Tell me about a time money was really tight.',
      'What was the proudest moment of your working life?',
      'What did you get wrong as a young parent?',
      'What did you sacrifice for the family that nobody saw?',
      'Describe your child’s first day of school, from your side.',
      'Which home was the happiest, and why?',
      'Tell the story of a gift you gave that meant everything.'
    ],
    steady: [
      'What do you know now about work that you wish you knew at 25?',
      'How did it feel to watch your child leave home?',
      'Tell the story of losing someone you loved.',
      'What did your parents’ old age teach you?',
      'What is a friendship you repaired, and how?',
      'What would you do differently if you could start your career again?',
      'When were you most scared for your family?'
    ],
    elder: [
      'What did holding your first grandchild feel like?',
      'What do you want your grandchildren to know about where they come from?',
      'Which object in the house holds the most story? Tell it.',
      'What are you still curious about?',
      'What is the best advice you ever received?',
      'What does a good life mean to you now?',
      'If you could relive one day, which would it be?',
      'What do you hope people say about you when you are gone?'
    ]
  };


  /* ages for a lifetime of letters, written today for a child, opened one by one */
  const LADDER = [
    { age: 1, title: 'Your first birthday story', hint: 'The day you were born, your first year, the little things you did.' },
    { age: 5, title: 'What we love about you', hint: 'What makes them them at five. Their laugh, their words, their questions.' },
    { age: 10, title: 'Our memories of you as a child', hint: 'The stories they are too young to remember.' },
    { age: 13, title: 'Advice for your teenage years', hint: 'What you wish someone had told you at thirteen.' },
    { age: 18, title: 'A letter for your adulthood', hint: 'Freedom, mistakes, and what home will always mean.' },
    { age: 21, title: 'Our dreams for your future', hint: 'What you hope for them, and what you hope they hope for.' },
    { age: 25, title: 'Life advice from your parents', hint: 'Money, work, love, friends. The things that actually matter.' },
    { age: 30, title: 'A special message from your parents', hint: 'Who you imagine they have become.' },
    { age: 40, title: 'Memories of your childhood', hint: 'The details only a parent remembers.' },
    { age: 50, title: 'Your lifetime story', hint: 'Look back with them on the whole journey.' }
  ];

  /* occasion gifts: each becomes a small book of seven sections the recipient opens like a present */
  const GIFT_TEMPLATES = [
    { id: 'life-journey', name: 'Life journey', occasion: 'Birthday', title: '{name}’s Life Journey', greeting: 'Happy birthday, {first}. This is your story so far, and the letters still waiting for you.', accent: '#8e2b3b', storyHint: 'How they came into your life, and who they are becoming.' },
    { id: 'welcome', name: 'Welcome to the world', occasion: 'Newborn or naming ceremony', title: 'Welcome to the World, {first}', greeting: 'We waited so long for you. Here is the world you were born into, and everything we want you to know as you grow.', accent: '#4d6380', storyHint: 'The day they arrived, the name you chose and why.' },
    { id: 'love-story', name: 'Our love story', occasion: 'Wedding or engagement', title: 'Our Love Story', greeting: 'From the first time we met to forever. This is us.', accent: '#6b2d56', storyHint: 'How you met, the proposal, the day you knew.' },
    { id: 'anniversary', name: 'Forever together', occasion: 'Wedding anniversary', title: 'Forever Together', greeting: 'Every year with you is my favourite chapter.', accent: '#9c7630', storyHint: 'The years together, the hard ones and the best ones.' },
    { id: 'reasons', name: 'Reasons I love you', occasion: 'Valentine’s Day', title: 'Reasons I Love You', greeting: 'I started counting and could not stop.', accent: '#b03a54', storyHint: 'Write the reasons as special moments. Hide a few as surprises.' },
    { id: 'home', name: 'Our new home story', occasion: 'Housewarming', title: 'Our New Home Story', greeting: 'From a dream on paper to the door we just unlocked.', accent: '#3f7a55', storyHint: 'The search, the sacrifices, the first night in the new house.' },
    { id: 'graduation', name: 'My achievement journey', occasion: 'Graduation', title: '{first}’s Achievement Journey', greeting: 'You did it. Here is the road that brought you here.', accent: '#2f5f8a', storyHint: 'The late nights, the failures and the wins on the way.' },
    { id: 'parents', name: 'Our greatest blessing', occasion: 'A parent’s birthday', title: 'Our Greatest Blessing', greeting: 'Everything we are, we learned from you.', accent: '#9c7630', storyHint: 'What they gave up for you, and what you saw.' },
    { id: 'mother', name: 'A letter to Mom', occasion: 'Mother’s Day', title: 'A Letter to Amma', greeting: 'For every meal, every prayer, and every time you waited up.', accent: '#b0566d', storyHint: 'The things you never said out loud.' },
    { id: 'father', name: 'A letter to Dad', occasion: 'Father’s Day', title: 'A Letter to Achan', greeting: 'For the quiet sacrifices nobody saw.', accent: '#4d6380', storyHint: 'What he taught you without saying a word.' },
    { id: 'friendship', name: 'Our friendship story', occasion: 'Friendship', title: 'Our Friendship Story', greeting: 'Some people become family. You did.', accent: '#2f6f73', storyHint: 'How you met, the trips, the fights, the inside jokes.' },
    { id: 'retirement', name: 'A lifetime of achievements', occasion: 'Retirement', title: 'A Lifetime of Achievements', greeting: 'Decades of work, and everyone you lifted along the way.', accent: '#5b4b8a', storyHint: 'The career, the people, the proudest days.' },
    { id: 'farewell', name: 'Memories we shared', occasion: 'Farewell', title: 'Memories We Shared', greeting: 'Wherever you go next, you take a piece of us with you.', accent: '#646b78', storyHint: 'The years together and what you will miss.' },
    { id: 'legacy', name: 'Our family legacy', occasion: 'Family reunion', title: 'Our Family Legacy', greeting: 'Where we come from, and who we are together.', accent: '#6b2d56', storyHint: 'The roots, the elders, the traditions.' },
    { id: 'baby-shower', name: 'Waiting for you', occasion: 'Baby shower', title: 'Waiting for You', greeting: 'You are not here yet, and we already love you.', accent: '#4d8a9c', storyHint: 'The wait, the hopes, the names you considered.' },
    { id: 'business', name: 'Our business journey', occasion: 'Business anniversary', title: 'Our Business Journey', greeting: 'From one idea to everyone it feeds today.', accent: '#7a5a2e', storyHint: 'The first customer, the near-failures, the team.' },
    { id: 'pet', name: 'My pet’s life story', occasion: 'Pet birthday or memorial', title: '{first}’s Life Story', greeting: 'The best friend who never needed words.', accent: '#8a6d3b', storyHint: 'The day they came home and every silly habit since.' }
  ];

  /* flagship templates: each has its own chapters, and every chapter has room for photos and words */
  const A = (n, title, hint) => ({ k: 'a' + n, n, unit: 'age', title, hint });
  const Y = (n, title, hint) => ({ k: 'y' + n, n, unit: 'year', title, hint });
  const C = (k, title, hint) => ({ k, title, hint });
  const FLAGSHIP = {
    'life-journey': { flagship: 1, name: 'A journey from 1 to 100', occasion: 'Birthday', cover: 'birthday', journey: 'From 1 to 100', startLabel: 'Their birth date', startFromBirth: true,
      blurb: 'A photo for every age, from their first year to their hundredth. Future ages hold messages that open on that birthday.',
      chapters: [A(1, 'Your first year', 'Their first photo, first smile, the day you brought them home.'), A(5, 'The curious you', 'The questions, the games, the funny things they said.'), A(10, 'Your growing dreams', 'What they loved and wanted to be.'), A(13, 'A note for your teen years', 'What you want them to know as a teenager.'), A(16, 'Sweet sixteen', 'Who they are becoming.'), A(18, 'Stepping into adulthood', 'Freedom, choices, and what home will always mean.'), A(21, 'Life and career advice', 'What you learned about work and money.'), A(25, 'Finding your way', 'Love, friends, and being brave.'), A(30, 'Our dreams for you', 'What you hope they have found.'), A(40, 'Wisdom for a bigger life', 'Family, health and what lasts.'), A(50, 'A look back with pride', 'Look back with them on the whole road.'), A(60, 'Your diamond years', 'A message for their sixtieth.'), A(75, 'Three quarters of a century', 'A message across the generations.'), A(100, 'A legacy of your life', 'For their hundredth birthday.')] },
    'love-story': { flagship: 2, name: 'Our love story', occasion: 'Marriage', cover: 'love', journey: 'Our chapters', startLabel: 'Wedding date',
      blurb: 'From the first meeting to forever, one chapter at a time, each with its photos and the story behind it.',
      chapters: [C('met', 'How we met', 'Where, when, and what you first noticed.'), C('date', 'Our first date', 'Where you went and what you talked about.'), C('fell', 'Falling in love', 'The moment you knew.'), C('family', 'Meeting the families', 'The nervous lunch, the blessing.'), C('propose', 'The proposal', 'Every detail, even the parts that went wrong.'), C('engaged', 'Our engagement', 'The ring, the ceremony, the people.'), C('wedding', 'Our wedding day', 'The rituals, the food, the dance.'), C('honeymoon', 'The honeymoon', 'Where you went and what you will never forget.'), C('home', 'Our first home', 'The first night, the first fight, the first meal you cooked.'), C('forever', 'Forever', 'What you promise each other now.')] },
    'anniversary': { flagship: 3, name: 'Forever together', occasion: 'Wedding anniversary', cover: 'rings', journey: 'Year by year', startLabel: 'Wedding date',
      blurb: 'Your marriage year by year, from the wedding day to the golden jubilee. Future anniversaries hold messages that open on the day.',
      chapters: [Y(0, 'Our wedding day', 'The day it all began.'), Y(1, 'Our first year', 'Paper anniversary. The first home, the first habits.'), Y(5, 'Five years', 'Wood anniversary. What you built together.'), Y(10, 'Ten years', 'Tin anniversary. The hard years and the good ones.'), Y(15, 'Fifteen years', 'Crystal anniversary.'), Y(20, 'Twenty years', 'China anniversary.'), Y(25, 'Silver jubilee', 'Twenty-five years together.'), Y(30, 'Pearl anniversary', 'Thirty years.'), Y(40, 'Ruby anniversary', 'Forty years.'), Y(50, 'Golden jubilee', 'Fifty years together.'), Y(60, 'Diamond jubilee', 'Sixty years.')] },
    'welcome': { flagship: 4, cover: 'baby', journey: 'Your firsts', startLabel: 'Birth date', startFromBirth: true,
      blurb: 'The first day, the first smile, the first steps. A baby book they can open for the rest of their life.',
      chapters: [C('wait', 'Waiting for you', 'The months before, the hopes, the preparations.'), C('arrived', 'The day you arrived', 'Time, place, weight, and who was there.'), C('name', 'Your name and why', 'How you chose it.'), C('smile', 'Your first smile', 'Who got it first.'), C('word', 'Your first word', 'What it was, and who was proud.'), C('steps', 'Your first steps', 'Where and when.'), C('food', 'Your first food', 'The first taste and the face you made.'), C('bday', 'Your first birthday', 'The party, the cake, the people.')] },
    'graduation': { flagship: 5, cover: 'graduation', journey: 'The road here', startLabel: 'Graduation date',
      blurb: 'Every step from the first day of school to the graduation stage, and a word for what comes next.',
      chapters: [C('first', 'First day of school', 'The uniform, the tears, the tiffin.'), C('primary', 'Primary school', 'Friends, teachers, report cards.'), C('board', 'Board exams', 'The pressure and how they handled it.'), C('choice', 'Choosing a path', 'How they decided what to study.'), C('college', 'College days', 'The hostel, the friends, the late nights.'), C('hard', 'The hardest semester', 'When it nearly went wrong.'), C('grad', 'Graduation day', 'The stage, the cap, the proud faces.'), C('next', 'What comes next', 'Your hopes for the next chapter.')] },
    'home': { flagship: 6, cover: 'house', journey: 'Building our home', startLabel: 'Moving-in date',
      blurb: 'From a dream on paper to the griha pravesh. Every stage of the house, with the photos and the sacrifices behind it.',
      chapters: [C('dream', 'The dream', 'When you first imagined it.'), C('save', 'Saving up', 'What you gave up to make it happen.'), C('find', 'Finding the place', 'The search and the moment you knew.'), C('ground', 'Breaking ground', 'The bhoomi puja and the first brick.'), C('build', 'Building it', 'The delays, the decisions, the visits to the site.'), C('keys', 'Getting the keys', 'Holding them for the first time.'), C('griha', 'Griha pravesh', 'The puja, the milk boiling over, the guests.'), C('first', 'Our first night', 'Sleeping in the new home.')] },
    'reasons': { cover: 'hearts' }, 'legacy': { cover: 'siblings' }, 'parents': { cover: 'family' }, 'friendship': { cover: 'friends' }, 'mother': { cover: 'letter' }
  };
  GIFT_TEMPLATES.forEach(t => Object.assign(t, FLAGSHIP[t.id] || {}));

  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const addYears = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setFullYear(d.getFullYear() + n); return iso(d); };

  async function seedDemo(Store, Seal) {
    const img = n => 'url:assets/img/' + n + '.jpg';
    await Store.put('meta', {
      id: 'profile', name: 'Raghav Menon', born: '1958-03-14', place: 'Kochi, Kerala',
      motto: 'Work with your hands, keep your word, and never eat alone.', demo: true, createdAt: Date.now()
    });
    await Store.put('meta', { id: 'settings', theme: 'system', weeklyPrompt: true });

    const people = [
      { id: 'p_achan', name: 'Krishnan Menon', relation: 'Father', born: '1929-08-17', passed: '1998', color: '#646b78' },
      { id: 'p_amma', name: 'Saraswathi Menon', relation: 'Mother', born: '1934-01-05', passed: '2009', color: '#8a6d3b' },
      { id: 'p_lakshmi', name: 'Lakshmi Menon', relation: 'Wife', born: '1961-07-02', color: '#8e2b3b', keeper: true },
      { id: 'p_arjun', name: 'Arjun Menon', relation: 'Son', born: '1982-11-09', color: '#4d6380' },
      { id: 'p_meera', name: 'Meera Menon', relation: 'Daughter', born: '1987-05-21', color: '#3f7a55' },
      { id: 'p_aarav', name: 'Aarav Menon', relation: 'Grandson', born: '2008-11-20', color: '#9c7630', parent: 'p_arjun' },
      { id: 'p_diya', name: 'Diya Menon', relation: 'Granddaughter', born: '2014-02-11', color: '#6b2d56', parent: 'p_arjun' }
    ];
    for (const p of people) await Store.put('people', p);

    const E = (o) => Object.assign({ id: Store.uid('ev'), media: [], people: [], visibleTo: 'all', createdAt: Date.now(), precision: 'day' }, o);
    const events = [
      E({ title: 'Born in a rented room above the spice shop', date: '1958-03-14', category: 'birthday', mood: 1, place: 'Mattancherry, Kochi', people: ['p_achan', 'p_amma'],
        story: 'Amma used to say I arrived during the first rain of the year, and that the whole street smelled of wet pepper. Achan was at the shop downstairs and only came up when the neighbour banged on the floor with a broom.\n\nWe had one room, one window and one fan that worked when it felt like it. I did not know we were poor. I knew we were together.' }),
      E({ title: 'My first bicycle was stolen the day I got it', date: '1967-06-01', precision: 'month', category: 'hardship', mood: -1, place: 'Temple Road, Kochi', people: ['p_achan'],
        story: 'Achan saved for nine months for a second-hand Hercules. I left it outside the temple for ten minutes. When I came out, it was gone. I cried all the way home, ready to be beaten.\n\nHe did not shout. He walked me back to the temple and we searched every lane until dark. We never found it.',
        lesson: 'Achan taught me that night that how you treat someone after a mistake matters more than the mistake.' }),
      E({ title: 'I failed my tenth-standard maths exam', date: '1973-05-20', category: 'hardship', mood: -2, place: 'St. Albert’s School, Kochi', media: [img('school')],
        story: 'Thirty-one marks out of a hundred. The results were pasted on the school wall and my name was near the bottom. Boys I had laughed at were above me.\n\nI went home the long way, by the backwaters, and sat there until it was dark. I had decided I was stupid.',
        lesson: 'Failing is an event, not a person. I had to fail at maths to learn how to study at all.' }),
      E({ title: 'Passed the retake with a distinction', date: '1974-03-30', category: 'success', mood: 2, place: 'Kochi',
        story: 'Joseph Sir gave me his evenings for free for one whole year. He made me explain every problem back to him as if he were the student. In March I scored 84. He bought me a cup of tea and said, "Now you know you can." I have kept that sentence for fifty years.' }),
      E({ title: 'Munnar with the hostel gang', date: '1978-12-27', category: 'friends', mood: 2, place: 'Munnar', media: [img('friends')], song: 'Dum Maro Dum, on a borrowed cassette player',
        story: 'Six of us, one borrowed Ambassador, forty rupees between us. The car broke down twice. We slept in a tea estate shed and watched the sun come up over the hills.\n\nThree of those boys are still my brothers. Two are gone now. When I see this picture I can hear Thomas laughing.' }),
      E({ title: 'Graduated in mechanical engineering', date: '1980-06-15', category: 'school', mood: 3, place: 'College of Engineering, Trivandrum', media: [img('graduation')], people: ['p_achan'],
        story: 'First in our family to hold a degree. Achan wore his only good shirt and sat in the last row because he was shy of the professors. When my name was called I looked for him and he was standing on his chair.' }),
      E({ title: 'First job: ₹850 a month at the steel plant', date: '1981-01-05', category: 'work', mood: 1, place: 'Bhilai',
        story: 'I sent ₹500 home every month and lived on the rest. Night shifts, the heat of the furnace, and the best mentor of my life, Gupta-ji, who taught me that a machine always tells you what is wrong if you are patient enough to listen.' }),
      E({ title: 'I proposed to Lakshmi at Marine Drive', date: '1981-12-18', category: 'love', mood: 3, place: 'Marine Drive, Kochi', people: ['p_lakshmi'], song: 'Chura Liya Hai Tumne, from a radio at the tea stall',
        story: 'I had rehearsed a speech for two weeks. When the moment came I forgot every word and just said, "Will you come with me to Bhilai? It is very hot there." She laughed so hard a fisherman turned around. Then she said yes.\n\nArjun, if you ever doubt yourself, remember your father proposed with a weather report.' }),
      E({ title: 'Our wedding at the Guruvayur temple', date: '1982-02-04', category: 'marriage', mood: 3, place: 'Guruvayur', media: [img('wedding')], people: ['p_lakshmi'],
        story: 'Two hundred guests, a borrowed car and a sadya that people still talk about. I wore the white shirt that is now in the cupboard. Lakshmi’s grandmother tied a thread on my wrist and told me, "Look after her, she is braver than you." She was right.' }),
      E({ title: 'Arjun was born', date: '1982-11-09', category: 'child', mood: 3, place: 'Steel Plant Hospital, Bhilai', media: [img('baby')], people: ['p_arjun', 'p_lakshmi'],
        story: 'You were born at 4:40 in the morning during a power cut. The nurse brought you to me by the light of a torch. You were so small and so angry. I promised you, right there, that you would never have to leave the temple without your bicycle.' }),
      E({ title: 'Arjun’s first steps', date: '1983-10-02', category: 'firsts', mood: 3, place: 'Quarter 14-B, Sector 6, Bhilai', media: [img('steps')], people: ['p_arjun'],
        story: 'Four steps from the sofa to my knees, then you sat down and clapped for yourself. Your mother missed it because she was making tea, so you did it again for her. You have always liked an audience.' }),
      E({ title: 'Bought our first motorcycle', date: '1985-04-14', category: 'firsts', mood: 2, place: 'Bhilai', media: [img('scooter')],
        story: 'A second-hand Yezdi Roadking, black and loud. Lakshmi in the back, Arjun standing in front holding the handle. That bike took us to Kerala and back twice.' }),
      E({ title: 'The plant closed and I lost my job', date: '1991-08-30', category: 'hardship', mood: -3, place: 'Bhilai',
        story: 'One notice on the gate. Ten years of work, and they gave us two weeks. I hid it from Lakshmi for four days and left the house every morning in my uniform. I sat in the library pretending to read.\n\nWhen she found out she did not cry. She took out her gold bangles and put them on the table.',
        lesson: 'Do not carry bad news alone. The four days I hid it were worse than the year of struggle that followed.' }),
      E({ title: 'Started Menon Engineering Works with two lathes', date: '1993-01-15', category: 'success', mood: 2, place: 'Peenya, Bengaluru',
        story: 'A rented shed, two second-hand lathes and one customer who paid late. Lakshmi did the books at night. Arjun swept the floor on Saturdays for one rupee. By 2001 we had fourteen people on the payroll.' }),
      E({ title: 'Achan passed away', date: '1998-09-11', category: 'loss', mood: -3, place: 'General Hospital, Kochi', people: ['p_achan'],
        story: 'I reached the hospital forty minutes too late. He had asked the nurse whether the train was on time. In his shirt pocket there was a folded newspaper cutting about my workshop.',
        lesson: 'Say the thing now. I always thought there would be another visit to tell him he was my hero.' }),
      E({ title: 'Meera’s first day at college', date: '2005-07-18', category: 'school', mood: 2, place: 'Pune', people: ['p_meera'],
        story: 'She would not let me carry her bag into the hostel. I waited in the car for an hour after she went in, just in case. She never came back out. That is how it should be.' }),
      E({ title: 'I became a grandfather', date: '2008-11-20', category: 'child', mood: 3, place: 'Bengaluru', media: [img('family')], people: ['p_aarav', 'p_arjun'],
        story: 'Aarav, you were born on a Thursday, and you had your great-grandfather’s ears. Your father handed you to me and his hands were shaking, the same way mine did in 1982. Some things are inherited without a will.' }),
      E({ title: 'Heart surgery, and a second chance', date: '2013-01-22', category: 'health', mood: -2, place: 'Narayana Health, Bengaluru', people: ['p_lakshmi', 'p_arjun'],
        story: 'Triple bypass at fifty-four. The night before, I wrote letters to all of you and hid them in the workshop drawer. I am glad you never had to read them then.',
        lesson: 'Your health is the first thing you give your family. I learned to walk every morning, and I still do.' }),
      E({ title: 'My 60th birthday and handing over the workshop', date: '2018-03-14', category: 'birthday', mood: 2, place: 'Bengaluru', media: [img('birthday')], people: ['p_arjun', 'p_meera', 'p_lakshmi', 'p_aarav', 'p_diya'],
        story: 'Diya made the balloons and Aarav made a speech. I gave the workshop keys to Arjun at the end of the party. He tried to refuse. I told him a key is only useful if somebody turns it.' })
      ,E({ title: 'The day Achan gave me the workshop keys', date: '2018-03-15', category: 'work', mood: 2, place: 'Peenya, Bengaluru', toldBy: 'p_arjun', people: ['p_arjun'],
        story: 'My side of the story. At the party I tried to give the keys back. The next morning I went to the workshop at six, thinking I would be the first. Achan was already there, sweeping the floor like he did in 1993. He said, "The keys are yours. The broom is still mine." He came every morning for another year.',
        lesson: 'Handing over is a process, not a moment.' })
    ];
    for (const e of events) await Store.put('events', e);

    const heirlooms = [
      { id: 'h_watch', name: 'Achan’s HMT Janata wristwatch', era: '1964', kept: 'Steel almirah, top shelf, red cloth', photos: [img('watch')], bequeathTo: 'p_aarav',
        story: 'My father bought this watch with his first bonus in 1964 and wore it every day for thirty-four years. It was on his wrist in the hospital. It still runs if you wind it every morning, which is exactly how he lived.\n\nAarav, wind it every morning. That is all I ask.' },
      { id: 'h_shirt', name: 'The white shirt from my wedding', era: '1982', kept: 'Cupboard in the guest room, in the muslin bag', photos: [img('shirt')], bequeathTo: 'p_arjun',
        story: 'Stitched by Abdul tailor near Jew Town for ₹35. I wore it at my wedding, at your naming ceremony, on the day I opened the workshop and on my 60th birthday. It no longer fits, but it has been in every important room of my life.' },
      { id: 'h_tools', name: 'The first micrometer from the workshop', era: '1993', kept: 'Workshop office, glass case', photos: [], bequeathTo: 'p_meera',
        story: 'Bought for ₹1,200 when we had ₹3,000 to our name. Every part we made in the first year was checked with this. Meera, you were the only one who ever asked how it worked.' },
      { id: 'h_letters', name: 'Amma’s recipe notebook', era: '1955–1999', kept: 'Kitchen, behind the rice tin', photos: [img('letter')], bequeathTo: 'p_diya',
        story: 'Sixty-two recipes in Malayalam, with notes in the margins like "Raghav likes extra coconut" and "do not tell anyone about the jaggery". The fish curry on page 14 is the reason every Sunday lunch of my life tasted like home.' }
    ];
    for (const h of heirlooms) await Store.put('heirlooms', h);

    const L = async (o, payload) => {
      const id = Store.uid('lt');
      const sealed = await Seal.seal(id, payload);
      await Store.put('letters', Object.assign({ id, sealedAt: Date.now() - 86400000 * 400, status: 'sealed', sealed, openedAt: null }, o));
    };
    await L({ to: 'p_aarav', title: 'For your 18th birthday', unlock: { type: 'age', age: 18 } }, {
      body: 'My dear Aarav,\n\nIf you are reading this, you are eighteen, and I hope I am sitting next to you while you do.\n\nI want to tell you three things nobody told me at your age.\n\nOne: you will fail at something important. I failed maths. Your father failed his driving test twice. Failure is part of the family tradition. Take it as a teacher and not as a judge.\n\nTwo: the watch in the almirah is yours now. It belonged to my father. Wind it every morning. It will remind you that small habits are what hold a life together.\n\nThree: call your grandmother more than you think you need to.\n\nI am proud of you already, for things you have not done yet.\n\nYour Appooppan',
      media: [img('watch')]
    });
    await L({ to: 'p_arjun', title: 'For the day you think you have failed', unlock: { type: 'milestone', label: 'When Arjun asks for it', keeper: 'p_lakshmi' } }, {
      body: 'Arjun,\n\nIn 1991 I sat in a library for four days pretending to have a job. I want you to know that the man you admire was once that frightened.\n\nWhatever has happened, it is survivable. Go home and tell your family today.\n\nAchan', media: []
    });
    await L({ to: 'p_meera', title: 'On your wedding day', unlock: { type: 'milestone', label: 'On Meera’s wedding day', keeper: 'p_lakshmi' } }, {
      body: 'Meera molu,\n\nYou were always the brave one. I have nothing to teach you about courage. I only want to say: choose kindness on the days you do not feel like it. That is the whole secret.\n\nAchan', media: []
    });
    await L({ to: 'p_diya', title: 'When you turn 21', unlock: { type: 'age', age: 21 } }, {
      body: 'Diya,\n\nAmma’s recipe notebook is yours. Page 14. Extra coconut. Do not tell anyone about the jaggery.\n\nAppooppan', media: [img('letter')]
    });
    await L({ to: 'all', title: 'For the whole family, New Year 2030', unlock: { type: 'date', date: '2030-01-01' } }, {
      body: 'To all of you,\n\nA new decade. Sit together tonight and each say one thing you are grateful for. I will be listening from wherever I am.\n\nRaghav', media: []
    });

    /* a lifetime of letters for Diya, written by her grandfather */
    const at = d => new Date(d + 'T10:00:00').getTime();
    await L({ to: 'p_diya', title: 'What we love about you', unlock: { type: 'age', age: 5 }, sealedAt: at('2014-03-01'), openedAt: at('2019-02-11') }, {
      body: 'Diya kutty,\n\nYou are five. You call me "Appooppa-ji" because you heard your cousin say it. You think the moon follows our car. You give every stray dog a name.\n\nNever stop naming the dogs.\n\nAppooppan', media: []
    });
    await L({ to: 'p_diya', title: 'Our memories of you as a child', unlock: { type: 'age', age: 10 }, sealedAt: at('2014-03-01'), openedAt: at('2024-02-11') }, {
      body: 'Diya,\n\nYou will not remember this, but at two you fell asleep on my chest in the workshop office while the lathes were running. Fourteen men tiptoed around you all afternoon.\n\nAppooppan', media: [img('steps')]
    });
    await L({ to: 'p_diya', title: 'Advice for your teenage years', unlock: { type: 'age', age: 13 }, sealedAt: at('2014-03-01') }, {
      body: 'Diya,\n\nYou will feel that nobody understands you. Your grandmother will. Try her first.\n\nAppooppan', media: []
    });
    await L({ to: 'p_diya', title: 'A letter for your adulthood', unlock: { type: 'age', age: 18 }, sealedAt: at('2014-03-01') }, {
      body: 'Diya,\n\nEighteen. The world is yours. Come home for Onam anyway.\n\nAppooppan', media: []
    });

    /* occasion gifts */
    const ev = t => (events.find(e => e.title.startsWith(t)) || {}).id;
    await Store.put('gifts', {
      id: 'g_anniv', template: 'anniversary', title: 'Forever Together: 44 Years', to: 'p_lakshmi', from: 'Raghav', date: '2026-02-04', start: '1982-02-04',
      chapters: {
        y0: { photos: [img('wedding')], text: 'Guruvayur, 4 February 1982. Two hundred guests, a borrowed car, and you, braver than me.' },
        y1: { photos: [img('baby')], text: 'Our first year gave us Arjun, born during a power cut in Bhilai.' },
        y5: { photos: [img('scooter')], text: 'The Yezdi, the three of us, and two trips to Kerala and back.' },
        y10: { photos: [], text: 'The year the plant closed. You put your bangles on the table. We started again.' },
        y25: { photos: [img('family')], text: 'Silver jubilee, with Arjun and Meera grown, and Aarav on the way.' },
        y40: { photos: [img('rings')], text: 'Ruby. Forty years, and you still laugh at my proposal.' },
        y50: { photos: [], text: 'Lakshmi, if we reach fifty, I want you to know I would propose with a weather report all over again.' },
        y60: { photos: [], text: 'Sixty years. Whoever reads this, we made it.' }
      },
      greeting: 'Lakshmi, forty-four years ago you said yes to a man who proposed with a weather report. This is everything since.',
      story: 'You married a steel-plant engineer with ₹850 a month and a borrowed car. You followed me to Bhilai’s heat, put your bangles on the table when the plant closed, and did the workshop’s books at midnight for eight years.\n\nEverything good in this family started with you saying yes.',
      milestones: [
        { date: '1981-12-18', title: 'The proposal at Marine Drive', text: 'You laughed so hard a fisherman turned around.' },
        { date: '1982-02-04', title: 'Our wedding at Guruvayur', text: 'Your grandmother told me you were braver than me.' },
        { date: '1991-08-30', title: 'The year we nearly lost everything', text: 'You never once said "I told you so".' },
        { date: '2008-11-20', title: 'We became grandparents', text: 'You cried more than Arjun did.' }
      ],
      memoryIds: [ev('I proposed'), ev('Our wedding'), ev('Arjun was born'), ev('Started Menon')].filter(Boolean),
      photos: [img('wedding'), img('family'), img('birthday')],
      messages: [
        { from: 'Arjun', text: 'Amma, you are the reason Achan never gave up. Happy anniversary to the real boss of Menon Engineering.' },
        { from: 'Meera', text: 'Thank you for showing me what a partnership looks like. I hope I find half of what you two have.' },
        { from: 'Aarav', text: 'Ammamma, please teach me the fish curry before Diya steals the notebook.' }
      ],
      moments: [
        { title: 'Her sadya, 1982', text: 'People still talk about the payasam at our wedding.', surprise: false },
        { title: 'The bangles', text: 'You never asked for them back. They are in the bank locker. They are yours again.', surprise: true },
        { title: 'One more thing', text: 'I have booked the houseboat in Alleppey for our 45th. The same one from 1983. Pack the camera.', surprise: true }
      ],
      createdAt: Date.now()
    });
    await Store.put('gifts', {
      id: 'g_diya', template: 'life-journey', title: 'Diya’s Life Journey', to: 'p_diya', from: 'Appooppan', date: '2026-02-11', start: '2014-02-11',
      chapters: {
        a1: { photos: [img('steps')], text: 'Your first year. You hated socks and loved the ceiling fan.' },
        a5: { photos: [img('birthday')], text: 'Five, and the balloons for my 60th were your idea.' },
        a10: { photos: [img('school')], text: 'Ten. You read every book in the house, including my workshop manuals.' },
        a13: { photos: [], text: 'Thirteen. When nobody understands you, your grandmother will. Try her first.' },
        a18: { photos: [img('siblings')], text: 'Eighteen. The world is yours. Come home for Onam anyway.' },
        a21: { photos: [], text: 'Twenty-one. The recipe notebook is yours now. Page 14.' },
        a50: { photos: [], text: 'Fifty. I hope you are reading this with someone who makes you laugh like your grandmother made me laugh.' },
        a100: { photos: [], text: 'One hundred. You are the family’s memory now. Tell them about us.' }
      },
      greeting: 'Happy 12th birthday, Diya. Here is your story so far, and the letters that will find you as you grow.',
      story: 'You were born on a cold February morning in Bengaluru, the second grandchild and the first girl in three generations. Your grandmother had the gold anklets ready for months.\n\nThis book will keep growing with you. Some chapters are open now. The rest are sealed until the right birthday.',
      milestones: [
        { date: '2014-02-11', title: 'You were born', text: 'Two weeks early, and in a hurry ever since.' },
        { date: '2018-03-14', title: 'You made the balloons for my 60th', text: 'Forty balloons. You blew up eleven and fell asleep.' },
        { date: '2024-06-03', title: 'First day of middle school', text: 'You told your father not to walk you to the gate.' }
      ],
      memoryIds: [ev('My 60th')].filter(Boolean),
      photos: [img('birthday'), img('steps')],
      messages: [
        { from: 'Ammamma', text: 'My molu, the recipe notebook is waiting for you. Page 14 first.' },
        { from: 'Aarav chettan', text: 'You are still not allowed to touch my cricket bat. Happy birthday.' }
      ],
      moments: [
        { title: 'Your first word', text: 'It was "dog". Not Amma, not Achan. Dog.', surprise: false },
        { title: 'A secret', text: 'Your name was almost Devika. Your grandmother won the argument.', surprise: true }
      ],
      createdAt: Date.now() - 1000
    });
  }

  window.HeirloomData = { CATEGORIES, CHAPTERS, MOODS, PROMPTS, LADDER, GIFT_TEMPLATES, seedDemo, addYears };
})();
