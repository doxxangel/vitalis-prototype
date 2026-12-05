/* Content for the prototype.
   Innovations are taken from vitalis.nl/over-ons/innovatie (Dec 2026).
   Edit this file to change texts, keywords or add innovations. */

const ICONS = {
  send: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  person: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/>',
  feet: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  cat: '<path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  puzzle: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};

// color: which brand color the card visual uses (teal | red | yellow)
const INNOVATIONS = [
  {
    id: 'medido', name: 'Medido', theme: 'medication', icon: 'pill', color: 'red',
    short: 'A medication dispenser that releases the right medication at the right time, so your loved one can take it themselves.',
    forWho: 'For people who want to take their own medication but sometimes forget when',
    what: 'Medido is an automatic medication dispenser. It holds a roll of medication bags prepared by the pharmacy.',
    how: 'At the right time Medido gives a signal and releases the right bag of medication. Care staff refill the dispenser once a week.',
    why: 'Your loved one can keep taking their own medication at the right moment, without waiting for a caregiver.',
    keywords: ['medication', 'medicine', 'medicines', 'meds', 'pill', 'pills', 'tablet', 'tablets', 'forget', 'forgets', 'forgetting', 'forgetful', 'remember', 'remembering', 'memory', 'dose', 'pharmacy']
  },
  {
    id: 'druppelbril', name: 'Eye-drop glasses', theme: 'medication', icon: 'eye', color: 'red',
    short: 'Glasses that guide eye drops into the eye, so your loved one can put them in without help.',
    forWho: 'For people who use eye drops and would like to do it themselves',
    what: 'The eye-drop glasses (Druppelbril) are a simple aid shaped like a pair of glasses.',
    how: 'The bottle of eye drops sits in the glasses, right above the eye. That makes it easy to aim and put in the drops yourself.',
    why: 'Your loved one no longer has to wait for a caregiver to put in their eye drops.',
    keywords: ['eye', 'eyes', 'drop', 'drops', 'eyedrops', 'eye-drops', 'glasses', 'vision']
  },
  {
    id: 'helpsoq', name: 'Helpsoq', theme: 'care', icon: 'feet', color: 'yellow',
    short: 'An electronic aid that makes compression stockings easy to put on, by a carer or by your loved one themselves.',
    forWho: 'For people who wear compression stockings and need help putting them on',
    what: 'Helpsoq is an electronic aid for putting on compression (support) stockings.',
    how: 'The device does the heavy pulling, so the stocking goes on with much less effort. A carer can use it, and some people can use it on their own.',
    why: 'Putting on compression stockings takes a lot of strength. Helpsoq makes it lighter for your loved one and for the carer.',
    keywords: ['sock', 'socks', 'stocking', 'stockings', 'compression', 'support', 'dressing', 'dress', 'legs', 'leg', 'feet', 'foot']
  },
  {
    id: 'swash', name: 'Swash', theme: 'care', icon: 'droplet', color: 'yellow',
    short: 'Pre-moistened wash cloths with skin-friendly lotion that clean and care for the skin without rinsing.',
    forWho: 'For people for whom showering or a full wash is tiring or difficult',
    what: 'Swash are wash cloths that are already moistened with a skin-friendly lotion.',
    how: 'The cloths are used instead of water and soap. No rinsing is needed and the skin is cared for at the same time.',
    why: 'Washing becomes quicker and less tiring, and can feel more pleasant than a full shower.',
    keywords: ['wash', 'washing', 'shower', 'showering', 'bath', 'bathing', 'hygiene', 'clean', 'skin']
  },
  {
    id: 'tessa', name: 'Tinybot Tessa', theme: 'routine', icon: 'clock', color: 'teal',
    short: 'A small talking robot that uses a friendly voice to give reminders about medication, meals, drinks and appointments.',
    forWho: 'For older people who want to stay independent, including those with early memory problems',
    what: 'Tessa is a small, friendly-looking robot that talks to your loved one.',
    how: 'Family or carers set up reminders in an app. At the right time Tessa says them out loud, for example "It is time for your medication" or "Don\'t forget to drink some water".',
    why: 'Spoken reminders give structure to the day and help your loved one do things on their own.',
    keywords: ['forget', 'forgets', 'forgetting', 'forgetful', 'remember', 'remembering', 'memory', 'appointment', 'appointments', 'reminder', 'reminders', 'eat', 'eating', 'meal', 'meals', 'drink', 'drinking', 'routine', 'structure', 'day', 'dementia', 'confused', 'medication', 'medicine', 'pills']
  },
  {
    id: 'libre', name: 'FreeStyle Libre 2', theme: 'routine', icon: 'activity', color: 'teal',
    short: 'A sensor on the upper arm that measures glucose continuously, so finger pricks aren\'t needed.',
    forWho: 'For people with type 1 or type 2 diabetes',
    what: 'The FreeStyle Libre 2 is a small sensor worn on the upper arm.',
    how: 'The sensor measures the glucose level all day and night. The values can be read with a reader or phone.',
    why: 'No more daily finger pricks, and a better picture of how the glucose level changes.',
    keywords: ['diabetes', 'diabetic', 'sugar', 'glucose', 'insulin', 'finger', 'prick', 'pricks', 'blood']
  },
  {
    id: 'robotcat', name: 'Robot pet', theme: 'calm', icon: 'cat', color: 'red',
    short: 'A robot cat that moves, purrs and responds to touch like a real pet, helping people feel calmer and less lonely.',
    forWho: 'For people who feel restless, anxious or lonely, for example with dementia',
    what: 'A robot animal, such as a robot cat, that looks and feels like a real pet.',
    how: 'The robot pet moves, makes sounds and responds when it is stroked or held. It needs no care.',
    why: 'Holding and stroking the pet can bring calm, comfort and a feeling of safety.',
    keywords: ['lonely', 'alone', 'loneliness', 'anxious', 'anxiety', 'restless', 'calm', 'cat', 'pet', 'animal', 'dog', 'dementia', 'unsafe', 'scared', 'sad', 'comfort', 'agitated']
  },
  {
    id: 'somnox', name: 'Somnox', theme: 'calm', icon: 'moon', color: 'teal',
    short: 'A sleep robot that mimics a calm breathing rhythm and plays soothing sounds to help people relax and fall asleep.',
    forWho: 'For people who sleep badly or feel restless in the evening or at night',
    what: 'Somnox is a soft sleep robot you hold in bed, like a pillow.',
    how: 'It "breathes" in a slow, steady rhythm and can play calming sounds. Breathing along with it comes naturally.',
    why: 'A calmer breathing rhythm helps to relax and fall asleep more easily.',
    keywords: ['sleep', 'sleeps', 'sleeping', 'asleep', 'night', 'nights', 'insomnia', 'awake', 'restless', 'anxious', 'evening', 'tired', 'calm', 'relax']
  },
  {
    id: 'crdl', name: 'CRDL', theme: 'connection', icon: 'hand', color: 'yellow',
    short: 'A touch-activated device that plays different sounds depending on how it is touched, encouraging contact.',
    forWho: 'For people with cognitive impairments for whom talking has become difficult',
    what: 'CRDL (Cradle) is a device that turns touch into sound.',
    how: 'Two people touch the device and each other. Depending on how they touch, CRDL plays different sounds, like music or nature sounds.',
    why: 'It creates a moment of contact and connection, even when words no longer work well.',
    keywords: ['contact', 'connect', 'connection', 'talk', 'talking', 'communication', 'communicate', 'touch', 'dementia', 'lonely', 'withdrawn', 'words', 'speak', 'visit', 'visits']
  },
  {
    id: 'table', name: 'Experience table', theme: 'connection', icon: 'puzzle', color: 'teal',
    short: 'A large interactive screen table with games that encourage movement, memory and playing together.',
    forWho: 'For people who could use more activity, movement or social contact',
    what: 'The experience table (Belevenistafel) is a table with a large touchscreen and games.',
    how: 'Residents play games together on the table. The games can be adjusted to different abilities.',
    why: 'It gets people moving, keeps the brain active and brings people together in a fun way.',
    keywords: ['move', 'moving', 'movement', 'exercise', 'active', 'activity', 'activities', 'bored', 'boredom', 'game', 'games', 'play', 'brain', 'memory', 'social', 'together', 'lonely']
  }
];

const THEMES = [
  { id: 'medication', label: 'Medication & eyes', icon: 'pill', color: 'red' },
  { id: 'care', label: 'Dressing & personal care', icon: 'feet', color: 'yellow' },
  { id: 'routine', label: 'Daily routine & health checks', icon: 'clock', color: 'teal' },
  { id: 'calm', label: 'Calm & feeling safe', icon: 'moon', color: 'teal' },
  { id: 'connection', label: 'Connection & movement', icon: 'heart', color: 'red' }
];

const EXAMPLES = [
  'My mother often forgets things',
  'He needs help putting on compression stockings',
  'She sleeps badly and feels restless',
  'My father feels lonely',
  'She wants to do her own eye drops'
];
