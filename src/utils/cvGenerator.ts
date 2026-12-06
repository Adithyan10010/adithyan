import { jsPDF } from 'jspdf';
import {
  CV_SOFT_SKILLS,
  EDUCATION_RECORDS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  type AchievementItem,
  type CertificateItem,
  type ProjectItem,
  type TimelineItem,
} from '../data/portfolioData';

export interface ModelCvPayload {
  projects: ProjectItem[];
  experiences: TimelineItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
}

export function downloadModelCvPdf(payload: ModelCvPayload): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 46;
  const maxWidth = pageWidth - marginX * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 44) {
      doc.addPage();
      y = 46;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(158, 120, 14);
    doc.text(title.toUpperCase(), marginX, y);
    y += 5;
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.75);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
    doc.setTextColor(15, 23, 42);
  };

  const writeWrapped = (
    text: string,
    opts: {
      font?: 'normal' | 'bold' | 'italic';
      size?: number;
      color?: [number, number, number];
      indent?: number;
      lineHeight?: number;
      gapAfter?: number;
    } = {}
  ) => {
    const font = opts.font ?? 'normal';
    const size = opts.size ?? 9.5;
    const color = opts.color ?? [45, 52, 66];
    const indent = opts.indent ?? 0;
    const lineHeight = opts.lineHeight ?? size * 1.4;
    const gapAfter = opts.gapAfter ?? 4;

    doc.setFont('helvetica', font);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);

    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
    y += gapAfter;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(10, 10, 15);
  doc.text('A. Adithyan', marginX, y);
  y += 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(158, 120, 14);
  doc.text(
    'AI / ML Developer  |  IEEE Xplore Researcher  |  Co-founder & Technical Head, 12codes',
    marginX,
    y
  );
  y += 14;

  const contactLine = [
    'Kerala, India',
    'aadithyan758@gmail.com',
    'github.com/Adithyan10010',
    'linkedin.com/in/a-adithyan-07a6b5288',
  ].join('  |  ');
  writeWrapped(contactLine, { size: 8.5, color: [82, 82, 91], gapAfter: 2 });

  const extraLinks = SOCIAL_LINKS.filter((s) => s.label === 'IEEE Xplore' || s.label === '12codes')
    .map((s) => `${s.label}: ${s.href.replace(/^https?:\/\//, '')}`)
    .join('  |  ');
  writeWrapped(extraLinks, { size: 8.5, color: [82, 82, 91], gapAfter: 6 });

  // Executive Summary
  drawSectionHeading('Executive Profile');
  writeWrapped(
    'Computer Science graduate (BCA, 8.72 CGPA, Amrita School of Computing) currently pursuing an MCA at LEAD College Autonomous. Completed a 9-month Machine Learning internship at Amrita Center for Wireless Networks & Applications culminating in a peer-reviewed IEEE Xplore publication on web-based disaster detection and SVM-driven impact prediction (validated on the 2024 Wayanad landslide). Co-founder and Technical Head at 12codes, leading end-to-end delivery of applied ML pipelines, offline TinyML tools, and full-stack software.',
    { size: 9.5, gapAfter: 4 }
  );

  // Education
  drawSectionHeading('Education');
  for (const edu of EDUCATION_RECORDS) {
    ensureSpace(38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 10, 15);
    doc.text(`${edu.degree} — ${edu.institution}`, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(158, 120, 14);
    doc.text(edu.period, pageWidth - marginX, y, { align: 'right' });
    y += 13;

    writeWrapped(`${edu.location}  |  ${edu.detail}`, {
      size: 9,
      color: [71, 85, 105],
      gapAfter: 6,
    });
  }

  // Experience
  drawSectionHeading('Experience');
  for (const exp of payload.experiences) {
    ensureSpace(48);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 10, 15);
    doc.text(`${exp.role} — ${exp.organization}`, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(158, 120, 14);
    doc.text(exp.period, pageWidth - marginX, y, { align: 'right' });
    y += 13;

    writeWrapped(exp.location, { size: 8.5, color: [100, 116, 139], gapAfter: 2 });
    writeWrapped(exp.description, { size: 9.2, color: [45, 52, 66], gapAfter: exp.highlight ? 2 : 6 });
    if (exp.highlight) {
      writeWrapped(`Key Outcome: ${exp.highlight}`, {
        font: 'bold',
        size: 8.8,
        color: [158, 120, 14],
        gapAfter: 6,
      });
    }
  }

  // Technical & Soft Skills
  drawSectionHeading('Technical & Soft Skills');
  for (const group of SKILL_GROUPS) {
    const names = group.skills.map((s) => s.name).join(', ');
    writeWrapped(`${group.label}: ${names}`, { size: 9.2, color: [30, 41, 59], gapAfter: 3 });
  }
  writeWrapped(`Soft Skills: ${CV_SOFT_SKILLS.join(', ')}`, {
    size: 9.2,
    color: [30, 41, 59],
    gapAfter: 4,
  });

  // Selected Projects
  drawSectionHeading('Selected Projects');
  for (const proj of payload.projects) {
    ensureSpace(52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 10, 15);
    doc.text(`${proj.title} — ${proj.subtitle}`, marginX, y);
    y += 13;

    writeWrapped(`${proj.summary} ${proj.outcome}`, { size: 9.1, color: [45, 52, 66], gapAfter: 2 });
    writeWrapped(`Stack: ${proj.techStack.join(', ')}`, {
      font: 'italic',
      size: 8.5,
      color: [100, 116, 139],
      gapAfter: 6,
    });
  }

  // Publications & Achievements
  drawSectionHeading('Publications & Recognition');
  for (const ach of payload.achievements) {
    ensureSpace(34);
    const suffix = ach.documentId ? ` (${ach.documentId})` : '';
    writeWrapped(`• ${ach.title} — ${ach.issuer}, ${ach.date}${suffix}`, {
      font: 'bold',
      size: 9.3,
      color: [15, 23, 42],
      gapAfter: 2,
    });
    writeWrapped(ach.description, {
      size: 8.8,
      color: [71, 85, 105],
      indent: 10,
      gapAfter: 5,
    });
  }

  // Certifications
  drawSectionHeading('Certifications');
  for (const cert of payload.certificates) {
    const cred = cert.credentialId ? ` [ID: ${cert.credentialId}]` : '';
    writeWrapped(`• ${cert.title} — ${cert.issuer} (${cert.date})${cred}`, {
      size: 9,
      color: [45, 52, 66],
      gapAfter: 3,
    });
  }

  doc.save('A_Adithyan_CV.pdf');
}
