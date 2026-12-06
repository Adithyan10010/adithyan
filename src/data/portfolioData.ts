export interface ProjectItem {
  id: string;
  dbId?: number;
  title: string;
  subtitle: string;
  category: 'ml' | 'web' | 'edge';
  categoryLabel: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  techStack: string[];
  githubUrl?: string;
  paperUrl?: string;
  visualType: 'swasthscribe' | 'noteflow' | 'marketing-ml' | 'landslide' | 'plant-leaf';
}

export interface TimelineItem {
  id: string;
  dbId?: number;
  period: string;
  role: string;
  organization: string;
  location: string;
  description: string;
  highlight?: string;
  isFeatured?: boolean;
}

export interface AchievementItem {
  id: string;
  dbId?: number;
  title: string;
  category: string;
  issuer: string;
  date: string;
  description: string;
  linkUrl?: string;
  documentId?: string;
  isPublication: boolean;
}

export type SkillGroupIcon = 'brain' | 'globe' | 'smartphone';

export type SkillItemIcon =
  | 'network'
  | 'cpu'
  | 'message-square'
  | 'scan-eye'
  | 'bar-chart'
  | 'code'
  | 'server'
  | 'database'
  | 'layers'
  | 'terminal'
  | 'smartphone'
  | 'radio';

export interface SkillGroup {
  id: 'ml' | 'web' | 'mobile';
  label: string;
  eyebrow: string;
  icon: SkillGroupIcon;
  description: string;
  skills: {
    name: string;
    focus: string;
    icon: SkillItemIcon;
  }[];
}

export interface AchievementMetric {
  id: string;
  value: number;
  decimals: number;
  suffix?: string;
  prefix?: string;
  label: string;
  context: string;
}

export interface CertificateItem {
  id: string;
  dbId?: number;
  title: string;
  category: string;
  issuer: string;
  date: string;
  credentialId?: string;
  description: string;
  fileUrl: string;
  fileType: 'image' | 'pdf';
}

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ieee-disaster-impact-paper',
    title:
      'Web-Based Disaster Detection and Impact Prediction: Integrating Gender Perspectives for Inclusive Disaster Resilience',
    category: 'Published Research Paper · 2025 IEEE GTC',
    issuer: 'Amrita School of Computing & Amrita WNA',
    date: 'Jan 2025',
    description:
      'Co-authored IEEE Xplore paper (DOI: 10.1109/GTC64325.2025.11478240) combining a near real-time online news crawler/scraper, Support Vector Machine (SVM) disaster classification, manual gender-vulnerability analysis, and an interactive first-responder dashboard—validated on the 2024 Wayanad landslide with 70–80% accuracy.',
    linkUrl: 'https://ieeexplore.ieee.org/document/11478240',
    documentId: 'IEEE Xplore Document #11478240',
    isPublication: true,
  },
  {
    id: 'tcs-ion-merit',
    title: 'TCS iON AI Hackathon — Certificate of Merit',
    category: 'Recognition & Credentials',
    issuer: 'Tata Consultancy Services',
    date: 'Oct 2026',
    description: 'SwasthScribe offline PHC clinical speech scribe recognized with Merit distinction.',
    documentId: '26051117156',
    isPublication: false,
  },
  {
    id: 'cyber-security-industrial-training',
    title: 'Cyber Security Industrial Training',
    category: 'Recognition & Credentials',
    issuer: 'Extech Digital · Offenso & Traboda Academy',
    date: '2024',
    description: 'Defensive engineering workflows, web vulnerability analysis, and security hardening.',
    isPublication: false,
  },
];

export const TYPING_ROLES = [
  'AI / ML Developer',
  'Co-founder & Technical Head, 12codes',
  'Deep Learning & TinyML Engineer',
  'IEEE Xplore Published Researcher',
];

export const EDUCATION_RECORDS = [
  {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'LEAD College Autonomous',
    location: 'Palakkad, Kerala',
    period: 'Pursuing',
    detail: 'Advanced systems architecture and applied machine intelligence.',
  },
  {
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Amrita School of Computing',
    location: 'Amrita Vishwa Vidyapeetham, Amritapuri',
    period: 'Graduated 2026',
    detail: 'CGPA 8.72 · Core grounding in algorithms, machine learning, and computer vision.',
  },
];

export const EXPERIENCE_TIMELINE: TimelineItem[] = [
  {
    id: 'twelve-codes',
    period: 'Current',
    role: 'Co-founder & Technical Head',
    organization: '12codes',
    location: 'Kerala, India',
    description:
      'Leading product strategy, full-stack architecture, and engineering delivery—building production websites, web platforms, mobile applications, and student innovation builds.',
    highlight: 'End-to-end engineering leadership & client delivery',
  },
  {
    id: 'amrita-ml-intern',
    period: 'Feb 2024 – Oct 2024',
    role: 'Machine Learning Intern (9 Months)',
    organization: 'Amrita Center for Wireless Networks & Applications',
    location: 'Digital Resilience Lab · Amritapuri',
    description:
      'Completed a 9-month research and model development internship focused on web-based disaster detection, SVM-driven impact prediction, and gender-inclusive resilience mapping.',
    highlight: 'Resulted in 1 peer-reviewed IEEE Xplore publication',
    isFeatured: true,
  },
  {
    id: 'extech-security',
    period: 'Sep 2024 – Oct 2024',
    role: 'Cyber Security Industrial Intern',
    organization: 'Extech Digital · Edu-versity',
    location: 'Remote',
    description:
      'Completed industrial training and applied cyber security workflows covering web vulnerability assessment and defensive engineering practices.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'swasthscribe',
    title: 'SwasthScribe',
    subtitle: 'TCS AI Hackathon Project · Offline PHC Doctor Scribe',
    category: 'edge',
    categoryLabel: 'TCS AI Hackathon · Edge ML',
    summary:
      'Built for the TCS AI Hackathon—an offline-first clinical speech transcription and structured medical note scribe engineered for rural Primary Health Centres without internet connectivity.',
    problem:
      'Doctors in rural Primary Health Centres lose valuable patient care time manually charting consultations where reliable internet access is unavailable.',
    approach:
      'Combines quantized on-device speech recognition with lightweight NLP entity extraction to transform spoken doctor-patient consultations into structured clinical records locally.',
    outcome:
      'Recognized at the TCS iON AI Hackathon for delivering private, zero-latency clinical documentation entirely at the edge.',
    techStack: ['NLP', 'Android Studio', 'Java', 'On-Device Inference'],
    visualType: 'swasthscribe',
  },
  {
    id: 'noteflow',
    title: 'NoteFlow',
    subtitle: 'Multimodal Audio & Video Note Summarizer',
    category: 'web',
    categoryLabel: 'Multimodal AI · Web Platform',
    summary:
      'A multimodal study pipeline that converts long lecture recordings and presentation frames into searchable, timestamp-anchored structured notes.',
    problem:
      'Revising dense technical lectures becomes slow when spoken explanations and visual slide formulas remain trapped inside lengthy video files.',
    approach:
      'Integrates Whisper speech transcription with EasyOCR and OpenCV slide frame extraction, compiling clean PDFs via ReportLab on a Python, Flask, and MySQL backend.',
    outcome:
      'Produces searchable revision documents linked to exact recording moments, including an offline-friendly basic mode requiring no external API key.',
    techStack: ['Python', 'Flask', 'Whisper', 'EasyOCR', 'OpenCV', 'ReportLab', 'MySQL'],
    githubUrl: 'https://github.com/Adithyan10010',
    visualType: 'noteflow',
  },
  {
    id: 'marketing-campaign-responder',
    title: 'Marketing Campaign Responder',
    subtitle: 'Logistic Regression Propensity Model',
    category: 'ml',
    categoryLabel: 'Supervised ML · Predictive Analytics',
    summary:
      'A disciplined binary classification pipeline built with Logistic Regression over a 3,000+ record customer dataset, achieving 65% accuracy with minimal overfitting.',
    problem:
      'Marketing teams waste outreach budget when targeting campaigns broadly without reliable propensity scoring or models that fail to generalize beyond training data.',
    approach:
      'Engineered clean feature preprocessing and trained a regularized Logistic Regression classifier on a 3k+ dataset, prioritizing bias-variance balance over brittle complexity.',
    outcome:
      'Delivered a stable 65% accuracy model with very low train-to-test variance, demonstrating strong out-of-sample generalization.',
    techStack: ['Python', 'Logistic Regression', 'Scikit-Learn', 'Data Visualization'],
    githubUrl: 'https://github.com/Adithyan10010/marketing-campaign-responder',
    visualType: 'marketing-ml',
  },
  {
    id: 'landslide-detection',
    title: 'Disaster & Landslide Detection',
    subtitle: 'Web-Based Impact Prediction · IEEE GTC 2025',
    category: 'ml',
    categoryLabel: 'Supervised ML (SVM) · IEEE Xplore',
    summary:
      'A web-based disaster detection and impact prediction system leveraging near real-time online news crawling and a Support Vector Machine (SVM) model, validated on the 2024 Wayanad landslide case study with 70–80% accuracy and gender-inclusive vulnerability insights.',
    problem:
      'While existing systems forecast physical hazards, first responders face gaps in coordinating relief and assessing disproportionate impacts on vulnerable groups such as women and children during unfolding disasters.',
    approach:
      'Developed a web crawler, scraper, and data filter to extract disaster-relevant online news reports, trained a Support Vector Machine (SVM) classifier to identify disaster events and impact, and integrated gender-vulnerability analysis into an interactive responder dashboard.',
    outcome:
      'Validated on the 2024 Wayanad, Kerala landslide case study with 70–80% event detection accuracy, surfacing women’s vulnerabilities and recovery roles in my published 2025 IEEE GTC paper (#11478240).',
    techStack: ['SVM', 'Web Scraping', 'NLP', 'Interactive Dashboard', 'Data Visualization'],
    paperUrl: 'https://ieeexplore.ieee.org/document/11478240',
    visualType: 'landslide',
  },
  {
    id: 'plant-leaf-disease',
    title: 'Plant Leaf Disease Detection',
    subtitle: 'Bilingual Vegetable Crop Diagnostics',
    category: 'ml',
    categoryLabel: 'Computer Vision · Agricultural AI',
    summary:
      'An image-based plant leaf disease prediction system trained on Kaggle vegetable plant datasets, achieving 85% accuracy and delivering actionable treatment steps in both English and regional language.',
    problem:
      'Vegetable growers often spot leaf infections too late and face technical agricultural advisories written only in English rather than accessible local languages.',
    approach:
      'Trained a computer vision classification pipeline on Kaggle vegetable leaf imagery to diagnose disease classes from uploaded leaf photos and output guided recovery steps in English and regional language.',
    outcome:
      'Reached 85% diagnostic accuracy across vegetable leaf classes with clear, bilingual step-by-step action guidance for end users.',
    techStack: ['Python', 'CNN', 'Computer Vision', 'Kaggle Dataset', 'Bilingual Output'],
    githubUrl: 'https://github.com/Adithyan10010/plantdisease',
    visualType: 'plant-leaf',
  },
];

export const ACHIEVEMENT_METRICS: AchievementMetric[] = [
  {
    id: 'cgpa',
    value: 8.72,
    decimals: 2,
    label: 'BCA CGPA',
    context: 'Amrita School of Computing',
  },
  {
    id: 'internship',
    value: 9,
    decimals: 0,
    suffix: ' mo',
    label: 'ML Internship',
    context: 'Amrita WNA · Feb–Oct 2024',
  },
  {
    id: 'paper',
    value: 1,
    decimals: 0,
    prefix: '0',
    label: 'Research Paper',
    context: 'Published on IEEE Xplore',
  },
  {
    id: 'projects',
    value: 5,
    decimals: 0,
    prefix: '0',
    label: 'Core ML & Software Builds',
    context: 'Edge, Multimodal, CV & Analytics',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'amrita-ml-internship',
    title: 'Machine Learning Model Development for Disaster Impact Assessment',
    category: 'Research Internship',
    issuer: 'Amrita Center for Wireless Networks & Applications',
    date: 'Feb 2024 – Oct 2024',
    description:
      'Awarded by Amrita Vishwa Vidyapeetham (Amritapuri campus) for completing the internship program developing machine learning models for disaster impact assessment.',
    fileUrl: '/assets/aistudio/amrita_internship_fbb21fc6.jpeg',
    fileType: 'image',
  },
  {
    id: 'tcs-ion-ai-hackathon',
    title: 'TCS iON AI Hackathon — Certificate of Merit',
    category: 'Hackathon Merit',
    issuer: 'TCS iON · Tata Consultancy Services',
    date: '30 Oct 2026 (Issued 05 Nov 2026)',
    credentialId: '26051117156',
    description:
      'Awarded for securing a Merit position in the AI Hackathon held on 30 October 2026 at LEAD College Autonomous, Palakkad, demonstrating applied problem-solving with SwasthScribe.',
    fileUrl: '/assets/aistudio/certificate_page-0001_25d5ac1c.jpg',
    fileType: 'image',
  },
  {
    id: 'mathworks-image-processing',
    title: 'Image Processing Onramp',
    category: 'Computer Vision Training',
    issuer: 'MathWorks Training Services',
    date: '19 Nov 2026',
    description:
      'Successfully completed 100% of the self-paced Image Processing Onramp course covering image segmentation, filtering, and practical computer vision workflows.',
    fileUrl: '/assets/aistudio/imageprocessing_certificate_1aa4f296.pdf',
    fileType: 'pdf',
  },
  {
    id: 'extech-cyber-internship',
    title: 'Industrial Internship in Cyber Security',
    category: 'Industrial Internship',
    issuer: 'Extech Digital · Edu-versity',
    date: '01 Sep 2024 – 30 Oct 2024',
    credentialId: 'Verified via Wipro DICE ID',
    description:
      'Completed an industrial internship in Cyber Security (issued 25 January 2025), applying system hardening and vulnerability assessment techniques.',
    fileUrl: '/assets/aistudio/0_1738394706170_1017d274.pdf',
    fileType: 'pdf',
  },
  {
    id: 'extech-industrial-training',
    title: 'Industrial Training in Cyber Security',
    category: 'Industrial Training',
    issuer: 'Extech Digital · Edu-versity',
    date: '01 Sep 2024 – 30 Oct 2024',
    credentialId: 'Verified via Wipro DICE ID',
    description:
      'Completed intensive industrial training in Cyber Security fundamentals, defensive workflows, and web application security practices (issued 25 January 2025).',
    fileUrl: '/assets/aistudio/0_1737859087952_f6a631ed.pdf',
    fileType: 'pdf',
  },
  {
    id: 'traboda-web-security',
    title: 'Web Security Workshop (2 Days)',
    category: 'Security Workshop',
    issuer: 'Traboda Academy · Amrita Center for Cybersecurity',
    date: 'Sep 2023',
    description:
      'Certificate of Participation for completing the 2-day hands-on Web Security workshop conducted by Traboda Academy in association with Amrita Center for Cybersecurity Systems and Networks.',
    fileUrl: '/assets/aistudio/A_ADITHYAN__eedc0992.pdf',
    fileType: 'pdf',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'ml',
    label: 'ML Skills',
    eyebrow: 'Intelligence · AI Research',
    icon: 'brain',
    description: 'Model architecture, statistical generalization, computer vision, and edge inference.',
    skills: [
      {
        name: 'CNN / ANN',
        focus: 'Multi-label classification & deep neural networks',
        icon: 'network',
      },
      {
        name: 'TinyML',
        focus: 'Quantized offline inference on constrained devices',
        icon: 'cpu',
      },
      {
        name: 'NLP',
        focus: 'Clinical speech structuring & text extraction',
        icon: 'message-square',
      },
      {
        name: 'Computer Vision',
        focus: 'OpenCV, EasyOCR, terrain & crop leaf pipelines',
        icon: 'scan-eye',
      },
      {
        name: 'Data Visualization',
        focus: 'Diagnostic metrics, variance & exploratory plots',
        icon: 'bar-chart',
      },
    ],
  },
  {
    id: 'web',
    label: 'Web Skills',
    eyebrow: 'Full-Stack Engineering',
    icon: 'globe',
    description: 'Production web applications, backend APIs, and relational database architecture.',
    skills: [
      {
        name: 'PHP',
        focus: 'Server-rendered business platforms & client systems',
        icon: 'code',
      },
      {
        name: 'Python / Flask',
        focus: 'ML model serving & multimodal web pipelines',
        icon: 'server',
      },
      {
        name: 'MySQL',
        focus: 'Normalized schemas & indexed query design',
        icon: 'database',
      },
      {
        name: 'Modern Frontend',
        focus: 'Responsive, accessible HTML, CSS & JS UI',
        icon: 'layers',
      },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile & IoT Skills',
    eyebrow: 'Device & Edge Systems',
    icon: 'smartphone',
    description: 'Native Android workflows and connected IoT hardware deployments.',
    skills: [
      {
        name: 'Java',
        focus: 'Object-oriented Android & application logic',
        icon: 'terminal',
      },
      {
        name: 'Android Studio',
        focus: 'Offline-capable mobile interfaces & local storage',
        icon: 'smartphone',
      },
      {
        name: 'Edge / IoT Integration',
        focus: 'Standalone camera & sensor-driven hardware systems',
        icon: 'radio',
      },
    ],
  },
];

export const CV_SOFT_SKILLS: string[] = [
  'Technical Leadership & Venture Strategy',
  'Research & Analytical Problem-Solving',
  'Client Delivery & Stakeholder Communication',
  'Team Collaboration & Hackathon Execution',
  'Student Mentorship & Knowledge Sharing',
  'Adaptability & Edge-Constraint Engineering',
];

export const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/Adithyan10010', handle: 'Adithyan10010' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/a-adithyan-07a6b5288',
    handle: 'A. Adithyan',
  },
  { label: 'IEEE Xplore', href: 'https://ieeexplore.ieee.org/document/11478240', handle: 'Paper #11478240' },
  { label: '12codes', href: 'https://twelvecodes.in/', handle: 'twelvecodes.in' },
];
