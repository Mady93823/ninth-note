export const sizes = [30, 50, 100]
export const samplePrice = 199
export const families = ['All', 'Fresh', 'Floral', 'Woody', 'Amber']
export const links = [
  'Spray',
  'Notes',
  'Shelf',
  'Trail',
  'Wheel',
  'Origins',
  'Vanity',
  'Post',
]
export const sections = [
  'top',
  'notes',
  'shelf',
  'trail',
  'wheel',
  'origins',
  'vanity',
  'post',
  'nowaytech',
]
export const layers = ['Top', 'Heart', 'Base']
export const parts = ['Cap', 'Collar', 'Atomiser & dip tube', 'Glass', 'Liquid']
export const scents = [
  {
    name: 'First Rain',
    title: ['Rain,', 'bottled.'],
    tone: '#7FC8F8',
    hue: 0,
    family: 'Fresh',
    notes: ['Bergamot', 'Wet jasmine', 'White musk'],
    price: 7800,
    photo: 'rain',
    line: 'Cool citrus and jasmine, just after the sky breaks.',
    story:
      'The first drops hit the courtyard at dusk. Jasmine spills over the wet stone, carrying the last warmth of the day.',
    time: '18:06',
    cap: '#d5e0ed',
  },
  {
    name: 'Velvet Fig',
    title: ['Fig goes', 'dark.'],
    tone: '#6B2D5C',
    hue: 95,
    family: 'Fruity',
    notes: ['Fig leaf', 'Cassis', 'Sandalwood'],
    price: 8950,
    photo: 'fig',
    line: 'Green at first, then soft as the heart of a fig.',
    story:
      'Between the trees, the last purple light catches a split fig. Its sweetness clings to your fingertips all the way home.',
    time: '19:24',
    cap: '#30221e',
  },
  {
    name: 'Midnight Oud',
    title: ['Oud after', 'hours.'],
    tone: '#C9A24B',
    hue: 198,
    family: 'Amber',
    notes: ['Saffron', 'Oud', 'Smoked vanilla'],
    price: 14500,
    photo: 'oud',
    line: 'A dark curl of woodsmoke threaded with saffron.',
    story:
      'The lamps go out one at a time. A shaving of oud burns down to a thread of smoke and leaves the room warm.',
    time: '00:01',
    cap: '#e7bb65',
  },
  {
    name: 'Neon Rose',
    title: ['Rose,', 'turned up.'],
    tone: '#FF3D8B',
    hue: 127,
    family: 'Floral',
    notes: ['Pink pepper', 'Rose', 'Cedar'],
    price: 8450,
    photo: 'rose',
    line: 'Fresh petals with a bright kick of pink pepper.',
    story:
      'Light from the street falls across a garden wall. The roses glow pink long after the city has gone quiet.',
    time: '22:17',
    cap: '#f5aa91',
  },
  {
    name: 'Sun Pith',
    title: ['Sunlight,', 'peeled.'],
    tone: '#FF8A1F',
    hue: 181,
    family: 'Citrus',
    notes: ['Blood orange', 'Neroli', 'Vetiver'],
    price: 6500,
    photo: 'sun',
    line: 'Bitter orange peel, warm hands and white flowers.',
    story:
      'An orange twists free at noon. Oil from its peel hangs in the light above the grove for a moment.',
    time: '12:00',
    cap: '#e6bc88',
  },
  {
    name: 'Salt Hour',
    title: ['Salt on', 'skin.'],
    tone: '#1FA39A',
    hue: -34,
    family: 'Fresh',
    notes: ['Sea salt', 'Sage', 'Driftwood'],
    price: 7250,
    photo: 'salt',
    line: 'Clean air on the skin, dry wood underneath.',
    story:
      'Just before sunrise, waves break against the chalk. Salt dries on your wrists as the tide slips out.',
    time: '05:42',
    cap: '#f5f3e9',
  },
  {
    name: 'Snow Iris',
    title: ['Snow that', 'smells.'],
    tone: '#D9D2F2',
    hue: 51,
    family: 'Floral',
    notes: ['Aldehydes', 'Iris', 'Cashmere musk'],
    price: 9900,
    photo: 'iris',
    line: 'A powdery iris wrapped in soft cashmere musk.',
    story:
      'Snow has softened every sound in the field. An iris bends under the weight, a single streak of lilac against white.',
    time: '08:09',
    cap: '#c4bad8',
  },
  {
    name: 'Ghost Vetiver',
    title: ['Smoke in', 'the grass.'],
    tone: '#8FAF8A',
    hue: -88,
    family: 'Woody',
    notes: ['Green tea', 'Vetiver', 'Smoke'],
    price: 11200,
    photo: 'vetiver',
    line: 'Green tea lifts above smoky roots and wet grass.',
    story:
      'Mist moves through the tall grass in slow waves. A distant fire leaves a trace of smoke in the damp roots.',
    time: '06:33',
    cap: '#35352c',
  },
].map((s, i) => ({
  ...s,
  id: s.name.toLowerCase().replace(' ', '-'),
  ink: i === 2 ? '#1A1410' : s.tone,
  number: String(i + 1).padStart(2, '0'),
  prices: [
    Math.round((s.price * 0.7) / 50) * 50,
    s.price,
    Math.round((s.price * 1.58) / 50) * 50,
  ],
}))
export const tips = [
  [
    'Spray, don’t rub.',
    'spray',
    'Give the droplets a moment to dry. Rubbing your wrists together spreads the fragrance and warms the skin, so those bright opening notes can disappear sooner.',
  ],
  [
    'Pulse points, not clothes.',
    'pulse',
    'Try the inside of one elbow or the base of your neck. Your skin warms the scent gently, and delicate fabrics stay clear of oil spots.',
  ],
  [
    'Moisturise first.',
    'cream',
    'Smooth on an unscented lotion after a shower. Once it sinks in, add your perfume. A little moisture gives the scent somewhere to linger.',
  ],
  [
    'Keep it out of the sun.',
    'light',
    'Choose a cool drawer away from windows and steamy bathrooms. Slip the cap back on after every use and save the box for travel.',
  ],
  [
    'Three sprays is plenty.',
    'tray',
    'Start with one spray near the collarbone. Add another to each inner elbow if you want a longer trail. Give a strong perfume time to settle before adding more.',
  ],
  [
    'Your nose gets used to it. Others don’t.',
    'mist',
    'After a while a familiar perfume can fade into the background for you. Step outside for a breath of fresh air before reaching for another spray.',
  ],
]
export const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export const studio = {
  phone: '+91 82480 54671',
  instagram: 'heynowaytech',
  message:
    'Hi NowayTech, I saw Ninth Note. I want a website like this for my brand.',
}
export const photos = [
  'ingredients',
  'niche',
  'post',
  'samples',
  ...scents.flatMap((s) => [s.photo, s.id]),
  ...tips.map((t) => t[1]),
]
