// Every word on the site lives here, so you can edit it without touching the layout.

export const name = ['Chikere-', 'Oguguo', 'Chinuru']
export const fullName = 'Chikere-Oguguo Chinuru'
export const role = 'Full-stack web developer in training, and a computer science student in Lagos.'

export const about = {
  heading: 'About me',
  paragraphs: [
    'I’m a computer science student at Miva Open University, based in Lagos, and I’m learning to become a full-stack web developer. I learn best by building real things.',
    'I love seeing code bring software to life, from the designs you see on the frontend to the backend technologies running behind them.',
    'I’m learning on two platforms: TS Academy, where I’m taking Software Development, and Udemy, where I’m taking the Full-Stack Web Development Bootcamp. The stack I’m working through is HTML, CSS, JavaScript, React, Node.js, Express.js, REST APIs and databases.',
    'I’m also a member of the Claude Builders Club at Miva, where my team built Hop, a transit web app that took 1st place among the club’s top 5 builds. It taught me how to split up tasks and work with teammates’ code.',
    'AI is a tool in my workflow. It helps me learn faster, debug and plan my projects, while I make sure I understand the logic behind every line.',
  ],
}

export const stack = {
  heading: 'Stack',
  groups: [
    ['Frontend', ['HTML', 'CSS', 'JavaScript', 'React']],
    ['Also used on Hop', ['TypeScript', 'Tailwind CSS', 'Vite', 'Framer Motion', 'MapLibre GL', 'Lenis']],
    ['Backend', ['Node.js', 'Express.js', 'REST APIs', 'Databases', 'Authentication']],
  ],
}

export const workflow = {
  heading: 'How I build',
  intro: 'The steps I follow to take a project from an idea to a live website.',
  steps: [
    { stage: 'idea', title: 'Idea', text: 'I start with a problem, then write down who it affects and what the website should do about it.' },
    { stage: 'plan', title: 'Plan', text: 'I break the idea into pages and features and decide what the first version needs. I use AI here to look for gaps in the plan.' },
    { stage: 'design', title: 'Design', text: 'I sketch the layout before I write code, so I know where everything goes on a phone and on a laptop.' },
    { stage: 'build', title: 'Build', text: 'I turn the design into code with HTML, CSS, JavaScript and React, one section at a time, and save each step with Git.' },
    { stage: 'test', title: 'Test', text: 'I check it on different screen sizes and fix what breaks. AI helps me debug, and I make sure I understand the fix.' },
    { stage: 'deploy', title: 'Deploy', text: 'I push the code to GitHub, put it online with Vercel and check the live website once more.' },
  ],
}

export const projects = {
  heading: 'Projects',
  intro: 'One so far, built with a team. More will be added here as I finish them.',
  list: [
    {
      title: 'Hop',
      kind: 'Web app, team project, 2026',
      award: '1st place among the top 5 builds at the Claude Builders Club, Miva',
      details: [
        ['The problem', 'In Lagos it’s hard to tell when to leave, or whether a ride, the BRT or a rental car makes more sense for the hour you travel.'],
        ['What we built', 'A planner that compares BRT, trains, danfo, keke, ride-hailing and self-drive rental for your trip, and tells you when to leave.'],
        ['My part', 'I was in charge of the frontend.'],
      ],
      stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'MapLibre GL', 'Lenis'],
      desktop: '/hop-desktop.webp',
      phone: '/hop-phone.webp',
      link: 'https://hop-umber-tau.vercel.app/',
    },
  ],
}

export const contact = {
  heading: 'Contact me',
  intro: 'I’m open to internships, collaborations and open-source contributions, and I like meeting other builders.',
  email: 'ceenuru.ng@gmail.com',
  platforms: [
    { name: 'Email', label: 'ceenuru.ng@gmail.com', action: 'Email me with Gmail', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=ceenuru.ng@gmail.com' },
    { name: 'GitHub', label: 'chikzzy-01', action: 'See my GitHub profile', href: 'https://github.com/chikzzy-01' },
    { name: 'LinkedIn', label: 'Chinuru Chikere-Oguguo', action: 'See my LinkedIn profile', href: 'https://www.linkedin.com/in/chinuru-chikere-oguguo-a392a6405/' },
    { name: 'Instagram', label: 'its.nuru_', action: 'See my Instagram profile', href: 'https://www.instagram.com/its.nuru_/' },
  ],
}
