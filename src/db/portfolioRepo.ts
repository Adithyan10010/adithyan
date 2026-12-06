import { asc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  certificates,
  experiences,
  projects,
} from './schema.ts';

const INITIAL_PROJECTS = [
  {
    slug: 'swasthscribe',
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
    githubUrl: '',
    paperUrl: null,
    visualType: 'swasthscribe',
    sortOrder: 1,
  },
  {
    slug: 'noteflow',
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
    paperUrl: null,
    visualType: 'noteflow',
    sortOrder: 2,
  },
  {
    slug: 'marketing-campaign-responder',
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
    paperUrl: null,
    visualType: 'marketing-ml',
    sortOrder: 3,
  },
  {
    slug: 'landslide-detection',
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
    githubUrl: '',
    paperUrl: 'https://ieeexplore.ieee.org/document/11478240',
    visualType: 'landslide',
    sortOrder: 4,
  },
  {
    slug: 'plant-leaf-disease',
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
    paperUrl: null,
    visualType: 'plant-leaf',
    sortOrder: 5,
  },
];

const INITIAL_CERTIFICATES = [
  {
    slug: 'amrita-ml-internship',
    title: 'Machine Learning Model Development for Disaster Impact Assessment',
    category: 'Research Internship',
    issuer: 'Amrita Center for Wireless Networks & Applications',
    dateLabel: 'Feb 2024 – Oct 2024',
    credentialId: null,
    description:
      'Awarded by Amrita Vishwa Vidyapeetham (Amritapuri campus) for completing the internship program developing machine learning models for disaster impact assessment.',
    fileUrl: '/assets/aistudio/amrita_internship_fbb21fc6.jpeg',
    fileType: 'image',
    sortOrder: 1,
  },
  {
    slug: 'tcs-ion-ai-hackathon',
    title: 'TCS iON AI Hackathon — Certificate of Merit',
    category: 'Hackathon Merit',
    issuer: 'TCS iON · Tata Consultancy Services',
    dateLabel: '30 Oct 2026 (Issued 05 Nov 2026)',
    credentialId: '26051117156',
    description:
      'Awarded for securing a Merit position in the AI Hackathon held on 30 October 2026 at LEAD College Autonomous, Palakkad, demonstrating applied problem-solving with SwasthScribe.',
    fileUrl: '/assets/aistudio/certificate_page-0001_25d5ac1c.jpg',
    fileType: 'image',
    sortOrder: 2,
  },
  {
    slug: 'mathworks-image-processing',
    title: 'Image Processing Onramp',
    category: 'Computer Vision Training',
    issuer: 'MathWorks Training Services',
    dateLabel: '19 Nov 2026',
    credentialId: null,
    description:
      'Successfully completed 100% of the self-paced Image Processing Onramp course covering image segmentation, filtering, and practical computer vision workflows.',
    fileUrl: '/assets/aistudio/imageprocessing_certificate_1aa4f296.pdf',
    fileType: 'pdf',
    sortOrder: 3,
  },
  {
    slug: 'extech-cyber-internship',
    title: 'Industrial Internship in Cyber Security',
    category: 'Industrial Internship',
    issuer: 'Extech Digital · Edu-versity',
    dateLabel: '01 Sep 2024 – 30 Oct 2024',
    credentialId: 'Verified via Wipro DICE ID',
    description:
      'Completed an industrial internship in Cyber Security (issued 25 January 2025), applying system hardening and vulnerability assessment techniques.',
    fileUrl: '/assets/aistudio/0_1738394706170_1017d274.pdf',
    fileType: 'pdf',
    sortOrder: 4,
  },
  {
    slug: 'extech-industrial-training',
    title: 'Industrial Training in Cyber Security',
    category: 'Industrial Training',
    issuer: 'Extech Digital · Edu-versity',
    dateLabel: '01 Sep 2024 – 30 Oct 2024',
    credentialId: 'Verified via Wipro DICE ID',
    description:
      'Completed intensive industrial training in Cyber Security fundamentals, defensive workflows, and web application security practices (issued 25 January 2025).',
    fileUrl: '/assets/aistudio/0_1737859087952_f6a631ed.pdf',
    fileType: 'pdf',
    sortOrder: 5,
  },
  {
    slug: 'traboda-web-security',
    title: 'Web Security Workshop (2 Days)',
    category: 'Security Workshop',
    issuer: 'Traboda Academy · Amrita Center for Cybersecurity',
    dateLabel: 'Sep 2023',
    credentialId: null,
    description:
      'Certificate of Participation for completing the 2-day hands-on Web Security workshop conducted by Traboda Academy in association with Amrita Center for Cybersecurity Systems and Networks.',
    fileUrl: '/assets/aistudio/A_ADITHYAN__eedc0992.pdf',
    fileType: 'pdf',
    sortOrder: 6,
  },
];

const INITIAL_EXPERIENCES = [
  {
    slug: 'twelve-codes',
    period: 'Current',
    role: 'Co-founder & Technical Head',
    organization: '12codes',
    location: 'Kerala, India',
    description:
      'Leading product strategy, full-stack architecture, and engineering delivery—building production websites, web platforms, mobile applications, and student innovation builds.',
    highlight: 'End-to-end engineering leadership & client delivery',
    isFeatured: false,
    sortOrder: 1,
  },
  {
    slug: 'amrita-ml-intern',
    period: 'Feb 2024 – Oct 2024',
    role: 'Machine Learning Intern (9 Months)',
    organization: 'Amrita Center for Wireless Networks & Applications',
    location: 'Digital Resilience Lab · Amritapuri',
    description:
      'Completed a 9-month research and model development internship focused on web-based disaster detection, SVM-driven impact prediction, and gender-inclusive resilience mapping.',
    highlight: 'Resulted in 1 peer-reviewed IEEE Xplore publication',
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: 'extech-security',
    period: 'Sep 2024 – Oct 2024',
    role: 'Cyber Security Industrial Intern',
    organization: 'Extech Digital · Edu-versity',
    location: 'Remote',
    description:
      'Completed industrial training and applied cyber security workflows covering web vulnerability assessment and defensive engineering practices.',
    highlight: null,
    isFeatured: false,
    sortOrder: 3,
  },
];

const INITIAL_ACHIEVEMENTS = [
  {
    slug: 'ieee-disaster-impact-paper',
    title:
      'Web-Based Disaster Detection and Impact Prediction: Integrating Gender Perspectives for Inclusive Disaster Resilience',
    category: 'Published Research Paper · 2025 IEEE GTC',
    issuer: 'Amrita School of Computing & Amrita WNA',
    dateLabel: 'Jan 2025',
    description:
      'Co-authored IEEE Xplore paper (DOI: 10.1109/GTC64325.2025.11478240) combining a near real-time online news crawler/scraper, Support Vector Machine (SVM) disaster classification, manual gender-vulnerability analysis, and an interactive first-responder dashboard—validated on the 2024 Wayanad landslide with 70–80% accuracy.',
    linkUrl: 'https://ieeexplore.ieee.org/document/11478240',
    documentId: 'IEEE Xplore Document #11478240',
    isPublication: true,
    sortOrder: 1,
  },
  {
    slug: 'tcs-ion-merit',
    title: 'TCS iON AI Hackathon — Certificate of Merit',
    category: 'Recognition & Credentials',
    issuer: 'Tata Consultancy Services',
    dateLabel: 'Oct 2026',
    description: 'SwasthScribe offline PHC clinical speech scribe recognized with Merit distinction.',
    linkUrl: null,
    documentId: '26051117156',
    isPublication: false,
    sortOrder: 2,
  },
  {
    slug: 'cyber-security-industrial-training',
    title: 'Cyber Security Industrial Training',
    category: 'Recognition & Credentials',
    issuer: 'Extech Digital · Offenso & Traboda Academy',
    dateLabel: '2024',
    description: 'Defensive engineering workflows, web vulnerability analysis, and security hardening.',
    linkUrl: null,
    documentId: null,
    isPublication: false,
    sortOrder: 3,
  },
];

let seededInMemory = false;

export async function ensureInitialPortfolioSeed() {
  if (seededInMemory) return;
  try {
    const existingProjects = await db.select({ id: projects.id }).from(projects).limit(1);
    if (existingProjects.length === 0) {
      await db.insert(projects).values(INITIAL_PROJECTS).onConflictDoNothing();
    }

    const existingCerts = await db.select({ id: certificates.id }).from(certificates).limit(1);
    if (existingCerts.length === 0) {
      await db.insert(certificates).values(INITIAL_CERTIFICATES).onConflictDoNothing();
    }

    const existingExps = await db.select({ id: experiences.id }).from(experiences).limit(1);
    if (existingExps.length === 0) {
      await db.insert(experiences).values(INITIAL_EXPERIENCES).onConflictDoNothing();
    }

    const existingAch = await db.select({ id: achievements.id }).from(achievements).limit(1);
    if (existingAch.length === 0) {
      await db.insert(achievements).values(INITIAL_ACHIEVEMENTS).onConflictDoNothing();
    }
    seededInMemory = true;
  } catch (error) {
    console.error('Database seed failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function getFullPortfolio() {
  await ensureInitialPortfolioSeed();
  try {
    const [projRows, certRows, expRows, achRows] = await Promise.all([
      db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
      db.select().from(certificates).orderBy(asc(certificates.sortOrder), asc(certificates.id)),
      db.select().from(experiences).orderBy(asc(experiences.sortOrder), asc(experiences.id)),
      db.select().from(achievements).orderBy(asc(achievements.sortOrder), asc(achievements.id)),
    ]);

    return {
      projects: projRows.map((p) => ({
        id: p.slug,
        dbId: p.id,
        title: p.title,
        subtitle: p.subtitle,
        category: p.category as 'ml' | 'web' | 'edge',
        categoryLabel: p.categoryLabel,
        summary: p.summary,
        problem: p.problem,
        approach: p.approach,
        outcome: p.outcome,
        techStack: p.techStack,
        githubUrl: p.githubUrl || undefined,
        paperUrl: p.paperUrl ?? undefined,
        visualType: p.visualType as
          | 'swasthscribe'
          | 'noteflow'
          | 'marketing-ml'
          | 'landslide'
          | 'plant-leaf',
      })),
      certificates: certRows.map((c) => ({
        id: c.slug,
        dbId: c.id,
        title: c.title,
        category: c.category,
        issuer: c.issuer,
        date: c.dateLabel,
        credentialId: c.credentialId ?? undefined,
        description: c.description,
        fileUrl: c.fileUrl,
        fileType: c.fileType as 'image' | 'pdf',
      })),
      experiences: expRows.map((e) => ({
        id: e.slug,
        dbId: e.id,
        period: e.period,
        role: e.role,
        organization: e.organization,
        location: e.location,
        description: e.description,
        highlight: e.highlight ?? undefined,
        isFeatured: e.isFeatured,
      })),
      achievements: achRows.map((a) => ({
        id: a.slug,
        dbId: a.id,
        title: a.title,
        category: a.category,
        issuer: a.issuer,
        date: a.dateLabel,
        description: a.description,
        linkUrl: a.linkUrl ?? undefined,
        documentId: a.documentId ?? undefined,
        isPublication: a.isPublication,
      })),
    };
  } catch (error) {
    console.error('Database portfolio query failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function createProjectRecord(input: typeof projects.$inferInsert) {
  try {
    const [created] = await db.insert(projects).values(input).returning();
    return created;
  } catch (error) {
    console.error('Insert project failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function deleteProjectRecord(dbId: number) {
  try {
    const [deleted] = await db.delete(projects).where(eq(projects.id, dbId)).returning();
    return deleted;
  } catch (error) {
    console.error('Delete project failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function createCertificateRecord(input: typeof certificates.$inferInsert) {
  try {
    const [created] = await db.insert(certificates).values(input).returning();
    return created;
  } catch (error) {
    console.error('Insert certificate failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function deleteCertificateRecord(dbId: number) {
  try {
    const [deleted] = await db.delete(certificates).where(eq(certificates.id, dbId)).returning();
    return deleted;
  } catch (error) {
    console.error('Delete certificate failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function createExperienceRecord(input: typeof experiences.$inferInsert) {
  try {
    const [created] = await db.insert(experiences).values(input).returning();
    return created;
  } catch (error) {
    console.error('Insert experience failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function deleteExperienceRecord(dbId: number) {
  try {
    const [deleted] = await db.delete(experiences).where(eq(experiences.id, dbId)).returning();
    return deleted;
  } catch (error) {
    console.error('Delete experience failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function createAchievementRecord(input: typeof achievements.$inferInsert) {
  try {
    const [created] = await db.insert(achievements).values(input).returning();
    return created;
  } catch (error) {
    console.error('Insert achievement failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function deleteAchievementRecord(dbId: number) {
  try {
    const [deleted] = await db.delete(achievements).where(eq(achievements.id, dbId)).returning();
    return deleted;
  } catch (error) {
    console.error('Delete achievement failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}
