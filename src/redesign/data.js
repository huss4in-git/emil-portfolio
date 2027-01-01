/*
 * EVERYTHING EMIL MAY WANT TO EDIT LIVES HERE.
 *
 * projects   one entry per project, in the order of the Projects page
 *   cover      picture on the Projects page
 *   gallery    pictures that drift past on the project page (a '#colour' draws a plain block)
 *   text, partners, link   shown in the glass panel; leave out what you don't have
 * selected   the five projects in the scroll section on Home, in order
 *   tiles      [picture, x, y, width, height], measured from the centre of the screen
 *              on the 1280 x 720 design
 *   phone      the same pictures for phones, on a screen 390 wide
 */
const files = import.meta.glob('./images/*.jpg', { eager: true, import: 'default' });
const img = (name) => files[`./images/${name}.jpg`];


export const contact = {
  email: 'hello@example.com', // placeholder from the current site
  links: [
    ['Email', 'mailto:hello@example.com'],
    ['Instagram', 'https://www.instagram.com/'],
    ['LinkedIn', 'https://www.linkedin.com/'],
    ['Behance', 'https://www.behance.net/'],
  ],
  place: 'Kerala, India',
  timeZone: 'Asia/Kolkata',
  text: 'A good idea, an interesting problem, or just a conversation that goes somewhere unexpected.',
};

const subspace = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => img(`subspace-${n}`));

export const projects = [
  { id: 'pachakuth', name: 'Pachakuth', type: 'Visual Identity', cover: img('pachakuth'),
    gallery: [img('pachakuth'), '#1b1b1b', '#d9d9d9'] },
  { id: 'southwave', name: 'SouthWave', type: 'Brand Strategy', cover: img('southwave'),
    gallery: [img('southwave'), '#62f2af', '#d9d9d9'] },
  { id: 'bermito', name: 'Bermito', type: 'Visual Identity, Website', cover: img('bermito-envelope'),
    gallery: [img('bermito'), img('bermito-envelope'), '#ffe016'] },
  { id: 'subspace', name: 'Subspace', type: 'Brand Strategy & Creative Direction', cover: img('subspace-cover'),
    gallery: [subspace[0], subspace[1], subspace[2], subspace[3], subspace[7], subspace[4], subspace[6], subspace[5]],
    text: 'Subspace is an experimental platform bringing music, architecture and community together through immersive, site-specific experiences. The first edition, Subspace 37m², grew from the idea of turning the limitations of a 37-square-metre venue into the foundation of its identity. I contributed to shaping the project from the ground up, developing its name and narrative, curating the experience, coordinating execution and helping build its visual identity at CURB Studio.',
    partners: ['Moosa Rizwi', 'Manshad', 'Pookutti'] },
  { id: 'solon', name: 'Solon', cover: img('solon-2'),
    gallery: [img('solon-1'), img('solon-2'), img('solon-3'), img('solon-4'), img('southwave')] },
  { id: 'nustate', name: 'Nustate', cover: img('nustate-cover'), gallery: [img('nustate'), '#fb6a12', '#d9d9d9'] },
  { id: 'palm-heritage', name: 'Palm Heritage', cover: img('palm-heritage-cover'), gallery: [img('palm-heritage'), '#c4633f', '#d9d9d9'] },
  { id: 'dohman', name: 'Dohman', cover: img('dohman-cover'), gallery: [img('dohman'), '#7ecfff', '#d9d9d9'] },
];

export const selected = [
  { id: 'pachakuth', name: 'Pachakuth', tiles: [
    ['#6575d8', -286, -306, 215, 184], ['#ffcdcd', 66, -343, 199, 249], ['#d8ff70', -246, -43, 278, 215], [img('pachakuth'), 83, 15, 190, 249]],
    phone: [['#6575d8', -183, -176, 112, 96], ['#ffcdcd', -8, -186, 150, 184], ['#d8ff70', 50, 12, 133, 103], [img('pachakuth'), -128, 2, 164, 215]] },
  { id: 'solon', name: 'Solon', tiles: [
    [img('solon-2'), -119, -159, 301, 297], [img('solon-1'), -273, -304, 189, 183], [img('solon-3'), 66, -342, 199, 249],
    [img('southwave'), -268, -14, 266, 346], [img('solon-4'), 83, 15, 189, 249]],
    phone: [[img('solon-2'), -92, -70, 176, 174], [img('solon-1'), -183, -186, 118, 114], [img('solon-3'), 28, -196, 134, 168],
      [img('southwave'), -183, 12, 160, 208], [img('solon-4'), 52, 24, 131, 173]] },
  { id: 'subspace', name: 'Subspace', tiles: [
    [subspace[0], -330, -290, 320, 180], [subspace[1], 40, -250, 288, 162], [subspace[7], -250, -60, 250, 160],
    [subspace[3], 30, -30, 352, 198], [subspace[2], -200, 140, 266, 150]],
    phone: [[subspace[0], -183, -188, 196, 110], [subspace[1], 26, -150, 157, 88], [subspace[7], -183, -64, 128, 72],
      [subspace[3], -42, -48, 225, 127], [subspace[2], -150, 92, 214, 120]] },
  { id: 'bermito', name: 'Bermito', tiles: [
    [img('bermito'), -300, -300, 272, 192], [img('bermito-envelope'), 30, -280, 250, 248], ['#ffe016', -250, -50, 220, 270], ['#3d3500', 20, 20, 260, 170]],
    phone: [[img('bermito'), -183, -182, 156, 110], [img('bermito-envelope'), -12, -160, 172, 170], ['#ffe016', -168, -58, 138, 170], ['#3d3500', -16, 24, 199, 130]] },
  { id: 'southwave', name: 'Southwave', tiles: [
    ['#62f2af', -286, -306, 215, 184], ['#62f2af', 26, -341, 300, 297], ['#62f2af', -268, -14, 266, 346], ['#62f2af', 36, 73, 258, 138]],
    phone: [['#62f2af', -183, -176, 112, 96], ['#62f2af', -8, -190, 156, 154], ['#62f2af', -150, -20, 176, 228], ['#62f2af', 40, 26, 143, 77]] },
];

// endless gallery on Home
export const heroMedia = [subspace[0], img('pachakuth'), img('nustate'), subspace[3], img('bermito'), subspace[7],
  img('palm-heritage'), subspace[1], img('dohman'), subspace[4], img('subtle'), subspace[6]];

// scattered photos on About. '#d9d9d9' = still waiting for a photo of Emil's
export const aboutMedia = [img('emil'), '#d9d9d9', '#d9d9d9', img('emil-phone'), '#d9d9d9', '#d9d9d9', '#d9d9d9', '#d9d9d9'];

export const portrait = img('emil');

export const about = {
  hero: ['A little bit of strategy.', 'A little bit of instinct.', 'A lot of curiosity.'],
  lead: ['I’m drawn to the space between', 'disciplines. Where a brand becomes', 'an experience, where technology becomes', 'a tool for expression, and where a small', 'idea finds a life of its own.'],
  background: [
    'I’m Emil, a creative director and strategist interested in how ideas take shape, connect with people, and become something real. I move between brand thinking, creative direction, culture, experiences and creative technology.',
    'My path has moved through technology, design, brand building and community-led projects. I’ve worked around immersive media and digital experiences, then found myself increasingly interested in the bigger picture: the idea, the people, the story and how all the moving parts come together.',
    'That mix still shapes how I approach things. I like working with people from different disciplines, asking better questions, and staying close enough to the making to see an idea through.',
  ],
  services: [
    ['Strategy & direction', 'Finding the thought at the centre of a project, shaping its point of view, and giving the team a direction worth following.', 'Positioning, concept, creative direction'],
    ['Brands & experiences', 'Building worlds people can recognise and connect with, across identity, campaigns, spaces, activations and the details in between.', 'Identity, campaigns, experiences'],
    ['Culture & community', 'Exploring how people gather around shared interests, and how ideas can turn into something people feel part of.', 'Culture, community, collaboration'],
    ['Creative technology', 'Playing with tools and emerging formats, from interactive digital spaces to generative visuals, prototypes and experiments.', 'Interaction, generative, prototypes'],
  ],
  roles: [
    ['Southwave', 'Brand Strategist (Freelance)', 'Nov 2024 – Present', 'Hybrid', [
      'Work with the founding team on brand positioning, communication, and marketing within India’s streetwear and fashion landscape.',
      'Develop content and campaign ideas for product storytelling, launches, and day-to-day brand communication.',
      'Direct and contribute to fashion shoots, supporting concepts, styling, locations, and visual output.',
      'Support in-store events, community initiatives, festival pop-ups, and brand activations, connecting content with real-world brand experiences.']],
    ['Curb Studio', 'Creative Director', 'Jun 2023 – Present', 'India, Hybrid', [
      'Work across brand strategy, creative direction, campaigns, and visual communication for businesses and emerging brands.',
      'Translate brand positioning into cohesive creative output across identities, digital experiences, content, and campaigns.',
      'Coordinate with clients and multidisciplinary collaborators to move projects from concept through execution.']],
    ['Freeground Music Festival', 'Creative Designer', 'Aug 2024 – Mar 2025', 'Kozhikode, Kerala, Hybrid', [
      'Contributed to social media content and audience-facing festival communication.',
      'Developed sponsorship pitch materials and ideated brand activation concepts for prospective partners.',
      'Supported art direction and experience planning for Road to Freeground, including signage, entrances, ticketing, and installation areas.']],
    ['Global Degrees', 'Designer / Operations Manager', 'Dec 2023 – Mar 2024', 'Kozhikode, Kerala', [
      'Created social media designs and promotional posters, and maintained a content calendar for consistent communication.',
      'Supported operational coordination and helped respond to student enquiries through the application process.']],
    ['Softronicis', 'MERN Stack Developer Intern', 'Jun 2023 – Nov 2023', 'Kozhikode, Kerala', [
      'Completed an internship in MERN stack development.']],
    ['Artifitia Solutions', 'Unity3D & AR Developer', 'Apr 2023 – Sep 2023', 'Kozhikode, Kerala', [
      'Helped prototype an AR-enabled 3D virtual studio for television news channels using Unity3D and Blender.']],
    ['Iluzia Labs', 'Unity Developer & AR/VR Designer Intern', 'Sep 2021 – Apr 2022', 'Kozhikode, Kerala', [
      'Designed and developed AR-enhanced educational projects, including an interactive textbook and children’s playing-card experience.',
      'Contributed to VR projects and learned foundational 3D asset workflows using Blender.']],
  ],
  outside: ['Music, live culture & visual worlds', 'TouchDesigner and things that react', 'Unity, spatial ideas & digital play', 'Coffee, objects & printed matter', 'Learning instruments, badly but enthusiastically'],
};

// the small number next to Projects in the menu: counts the projects above by itself
export const PROJECT_COUNT = projects.length;
