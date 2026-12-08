/* Default Portfolio Profile Configuration for T S Venkata Pruthvi Reddy
 * Editable in real time via the password-protected /admin Editor Studio page.
 */

export const DEFAULT_PROFILE = {
  monogram: 'PR',
  brandName: 'Pruthvi',
  fullName: 'T S Venkata Pruthvi Reddy',
  role: 'Software & AI Engineer',
  company: 'Dyashin Technosoft',
  location: 'Bengaluru, India',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST',

  heroLead: 'I build',
  heroBold1: 'Python & FastAPI backends',
  heroBold2: 'AI/ML systems',
  heroBold3: 'full-stack web apps',
  heroUnderline: 'complexity into calm',
  heroSuffix: '— B.E. CSE (AI & ML) engineer shipping reliable software from Bengaluru.',
  contactSubtitle:
    "I'm actively looking for Software & AI Engineering job opportunities — drop me a message if you're hiring, have an interesting problem, or want to collaborate.",

  // Real-time availability override ('auto' follows daily schedule; 'manual' sets custom live status)
  availabilityOverride: {
    mode: 'auto', // 'auto' | 'manual'
    status: 'available', // 'available' | 'busy' | 'offline'
    title: 'Open to Software & AI Engineering roles',
    shortPill: 'Available · Open to roles',
    replyHint: 'Online now — fast replies',
  },

  about: {
    heading: 'The human behind the code',
    paragraphs: [
      {
        before:
          'I am a Software Engineer with full SDLC experience across Python, Flask, FastAPI, SQL, and MongoDB — grounded in ',
        highlight: 'DSA, OOP, DBMS, and REST APIs',
        highlightType: 'underline',
        after: '.',
      },
      {
        before: 'Pursuing my ',
        highlight: 'B.E. in CSE (AI & ML) at Dr T. Thimmaiah Institute of Technology',
        highlightType: 'underline',
        after:
          ' (Nov 2022 – 2026), I enjoy bridging predictive ML models (Scikit-Learn, TensorFlow) with clean, responsive web interfaces.',
      },
      {
        before: 'Beyond shipping code, I bring published AI healthcare research and hands-on leadership as ',
        highlight: 'Department Placement Coordinator',
        highlightType: 'box',
        after: ' guiding 60+ peers and supervising technical project teams.',
      },
    ],
    quickFacts: [
      { label: 'Focus', value: 'Python, FastAPI, Flask & AI/ML' },
      { label: 'Education', value: 'B.E. in CSE (AI & ML)' },
      { label: 'Location', value: 'Bengaluru, India (IST)' },
    ],
  },

  experience: [
    {
      id: 'dyashin-intern',
      company: 'Dyashin Technosoft',
      monogram: 'DT',
      role: 'AI Engineer Intern',
      employmentType: 'Internship',
      period: 'Feb 2026 – May 2026',
      location: 'Bengaluru, India',
      isCurrent: true,
      summary:
        'Independently designed and developed an AI-based employee retention predictor using Python and Scikit-Learn with analytical feature selection and model evaluation.',
      highlights: [
        'Independently designed and developed an AI-based employee retention predictor using Python and Scikit-Learn with analytical feature selection and model evaluation.',
        'Improved employee risk identification efficiency by 40% through predictive analytics and automated risk assessment.',
        'Built an interactive HR analytics dashboard supporting workforce insights and retention analytics.',
      ],
    },
  ],

  educations: [
    {
      id: 'dr-ttit',
      institution: 'Dr T. Thimmaiah Institute of Technology',
      degree: 'B.E. in Computer Science Engineering (AI & ML)',
      location: 'KGF, Karnataka',
      period: 'Nov 2022 – 2026',
    },
  ],

  education: {
    institution: 'Dr T. Thimmaiah Institute of Technology',
    degree: 'B.E. in Computer Science Engineering (AI & ML)',
    period: 'Nov 2022 – 2026',
  },

  publications: [
    {
      id: 'feel-free-paper',
      title: 'Feel Free – Managing Emotional Disabilities',
      date: 'July 2025',
      description:
        'Published research on an AI-powered mental health platform integrating chatbot-assisted emotional support and secure healthcare communication.',
      link: 'https://github.com/pruthvi2005/mental_health_porta',
    },
  ],

  leadership: [
    'Department Placement Coordinator — managed campus recruitment coordination for 60+ peers against externally set deadlines.',
    'Supervised academic mini-project teams, overseeing technical deliverables and providing direction to peer contributors.',
  ],

  links: {
    github: 'https://github.com/pruthvi2005',
    githubHandle: '@pruthvi2005',
    linkedin: 'https://www.linkedin.com/in/pruthvireddy',
    linkedinHandle: 'in/pruthvireddy',
    leetcode: 'https://leetcode.com/u/pruthvi2005',
    instagram: 'https://www.instagram.com/pruthvi2005',
    email: 'pruthvireddy618@gmail.com',
    phone: '9353142256',
    // Paste a free Formspree endpoint (https://formspree.io/f/...) or Web3Forms key for silent Gmail delivery
    formEndpoint: '',
    web3formsKey: '',
    resumeUrl: '/resume.pdf',
    resumeFileName: 'T_S_Venkata_Pruthvi_Reddy_Resume.pdf',
    hasCustomResume: false,
    customResumeSize: '',
  },

  projects: [
    {
      id: 'mental-health-portal',
      title: 'Mental Health Portal',
      tagline:
        'Full-stack mental health platform with appointment booking and GPT-powered AI chatbot support.',
      summary:
        'Designed and maintained secure authentication and REST API architecture supporting 3 distinct user roles (patients, doctors, administrators), cutting manual query handling by 60%.',
      tech: ['Flask', 'SQLAlchemy', 'SQLite', 'Python', 'HTML', 'CSS', 'JavaScript'],
      liveUrl: 'https://mental-health-porta.vercel.app',
      codeUrl: 'https://github.com/pruthvi2005/mental_health_porta',
      year: '2025',
      metrics: '3 User Roles · 60% fewer manual queries',
      caseStudy: {
        problem:
          'Patients needed accessible, private emotional support and appointment scheduling without overwhelming clinical staff with repetitive triage queries.',
        solution:
          'Architected a role-based Flask + SQLAlchemy platform with dedicated portals for patients, doctors, and admins, paired with an end-to-end GPT-assisted support module.',
        outcomes: [
          'Supported 3 distinct authenticated user roles with secure REST API boundaries.',
          'Took ownership of the AI assistance module end-to-end, reducing manual query handling by 60%.',
          'Published accompanying healthcare AI research paper in July 2025.',
        ],
      },
    },
    {
      id: 'lung-cancer-cnn',
      title: 'AI Lung Cancer Detection System',
      tagline:
        'Deep learning CNN classifier achieving 95%+ test accuracy across 4 tissue classes in under 2 seconds.',
      summary:
        'Responsive Flask web application supporting drag-and-drop scan uploads, optimised image preprocessing pipelines, and confidence-based visual predictions.',
      tech: ['Python', 'Flask', 'TensorFlow', 'CNN'],
      liveUrl: 'https://lung-cancer-prediction-phi.vercel.app',
      codeUrl: 'https://github.com/pruthvi2005/-Lung-Cancer-Prediction',
      year: '2025',
      metrics: '95%+ Accuracy · <2s Inference',
      caseStudy: {
        problem:
          'Manual screening of lung tissue scans is time-intensive and sensitive to inconsistent image preprocessing.',
        solution:
          'Applied an iterative ML engineering workflow from data analysis to CNN model validation and built a drag-and-drop Flask interface for instant confidence visualisations.',
        outcomes: [
          'Achieved 95%+ test accuracy across 4 distinct lung tissue classes.',
          'Automated preprocessing and inference pipelines to return predictions in under 2 seconds.',
          'Improved inference consistency and model reliability through standardised image normalisation.',
        ],
      },
    },
    {
      id: 'employee-retention-ai',
      title: 'Employee Retention Predictor & HR Analytics',
      tagline:
        'Predictive attrition scoring engine and interactive workforce analytics dashboard built at Dyashin Technosoft.',
      summary:
        'Developed an end-to-end Scikit-Learn retention classifier with feature importance insights that improved employee risk identification efficiency by 40%.',
      tech: ['Python', 'Scikit-Learn', 'Pandas', 'SQL', 'Analytics Dashboard'],
      liveUrl: 'https://github.com/pruthvi2005/InnollegeEmployeeDashboard',
      codeUrl: 'https://github.com/pruthvi2005/InnollegeEmployeeDashboard',
      year: '2026',
      metrics: '+40% Risk Identification Efficiency',
      caseStudy: {
        problem:
          'HR teams lacked early visibility into attrition signals across large workforce datasets.',
        solution:
          'Selected high-signal workforce features, trained and evaluated Scikit-Learn classifiers, and surfaced automated risk assessments in an interactive HR dashboard.',
        outcomes: [
          'Improved employee risk identification efficiency by 40%.',
          'Delivered actionable workforce insights for proactive retention planning.',
        ],
      },
    },
  ],

  // Fallback baseline (overridden live from GitHub API for @pruthvi2005)
  githubStats: {
    repositories: 25,
    stars: 0,
    followers: 4,
    contributions: 181,
  },

  skills: {
    core: [
      'Python',
      'Flask',
      'FastAPI',
      'JavaScript',
      'SQL',
      'MySQL',
      'MongoDB',
      'SQLite',
      'TensorFlow',
      'Scikit-Learn',
      'Pandas',
      'REST APIs',
      'Git',
      'Linux',
      'Postman',
    ],
    groups: [
      {
        category: 'Languages & Frameworks',
        items: ['Python', 'JavaScript', 'SQL', 'Flask', 'FastAPI'],
      },
      {
        category: 'AI & ML Libraries',
        items: ['TensorFlow', 'Scikit-Learn', 'Pandas', 'CNN', 'Predictive Analytics'],
      },
      {
        category: 'Databases & Tools',
        items: ['MySQL', 'MongoDB', 'SQLite', 'Git', 'Linux', 'Postman'],
      },
      {
        category: 'Core Concepts',
        items: [
          'Data Structures & Algorithms',
          'OOP',
          'DBMS',
          'REST APIs',
          'Unit Testing',
          'SDLC',
          'Software Design',
          'ETL/ELT Pipelines',
        ],
      },
    ],
  },

  schedule: {
    weekdays: [
      {
        id: 'sleep',
        startHour: 0,
        endHour: 7,
        rangeLabel: '12 AM – 7 AM',
        title: 'Offline, recharging',
        shortPill: 'Offline · Back at 7 AM',
        replyHint: 'Replies in the morning',
        status: 'offline',
        mood: 'sleep',
      },
      {
        id: 'morning',
        startHour: 7,
        endHour: 10,
        rangeLabel: '7 AM – 10 AM',
        title: 'Morning routine & placement prep',
        shortPill: 'Available · Morning inbox',
        replyHint: 'Usually replies within an hour',
        status: 'available',
        mood: 'coffee',
      },
      {
        id: 'deep-work',
        startHour: 10,
        endHour: 18,
        rangeLabel: '10 AM – 6 PM',
        title: 'Building AI & backend systems',
        shortPill: 'Building · Heads down',
        replyHint: 'Replies in the evening',
        status: 'busy',
        mood: 'laptop',
      },
      {
        id: 'dinner',
        startHour: 18,
        endHour: 20,
        rangeLabel: '6 PM – 8 PM',
        title: 'Break, walk & dinner',
        shortPill: 'Stepped away · Back soon',
        replyHint: 'Replies later tonight',
        status: 'busy',
        mood: 'wave',
      },
      {
        id: 'night-build',
        startHour: 20,
        endHour: 24,
        rangeLabel: '8 PM – 12 AM',
        title: 'Projects, DSA & open to chat',
        shortPill: 'Available · Open to chat',
        replyHint: 'Online now — fast replies',
        status: 'available',
        mood: 'headphones',
      },
    ],
    weekend: [
      {
        id: 'wk-sleep',
        startHour: 0,
        endHour: 8,
        rangeLabel: '12 AM – 8 AM',
        title: 'Offline, sleeping in',
        shortPill: 'Offline · Weekend rest',
        replyHint: 'Replies later today',
        status: 'offline',
        mood: 'sleep',
      },
      {
        id: 'wk-explore',
        startHour: 8,
        endHour: 14,
        rangeLabel: '8 AM – 2 PM',
        title: 'ML experiments & open-source',
        shortPill: 'Available · Tinkering',
        replyHint: 'Usually replies quickly',
        status: 'available',
        mood: 'coffee',
      },
      {
        id: 'wk-offline',
        startHour: 14,
        endHour: 19,
        rangeLabel: '2 PM – 7 PM',
        title: 'Unwinding & time offline',
        shortPill: 'Away · Recharging',
        replyHint: 'Replies this evening',
        status: 'busy',
        mood: 'wave',
      },
      {
        id: 'wk-night',
        startHour: 19,
        endHour: 24,
        rangeLabel: '7 PM – 12 AM',
        title: 'Side projects & reading papers',
        shortPill: 'Available · Building',
        replyHint: 'Online now — fast replies',
        status: 'available',
        mood: 'headphones',
      },
    ],
  },
};

export const PROFILE = DEFAULT_PROFILE;
