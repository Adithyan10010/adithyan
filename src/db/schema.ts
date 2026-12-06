import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// Linked Firebase Auth user table (required by Cloud SQL auth integration)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Server-side salted scrypt credential store for Admin Panel User ID & Password
export const adminCredentials = pgTable('admin_credentials', {
  key: text('key').primaryKey(), // singleton: 'primary'
  userId: text('user_id').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  salt: text('salt').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Portfolio Projects
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  category: text('category').notNull(), // 'ml' | 'web' | 'edge'
  categoryLabel: text('category_label').notNull(),
  summary: text('summary').notNull(),
  problem: text('problem').notNull(),
  approach: text('approach').notNull(),
  outcome: text('outcome').notNull(),
  techStack: jsonb('tech_stack').$type<string[]>().notNull(),
  githubUrl: text('github_url').notNull(),
  paperUrl: text('paper_url'),
  visualType: text('visual_type').notNull().default('marketing-ml'),
  sortOrder: integer('sort_order').notNull().default(100),
  createdAt: timestamp('created_at').defaultNow(),
});

// Portfolio Certificates
export const certificates = pgTable('certificates', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  issuer: text('issuer').notNull(),
  dateLabel: text('date_label').notNull(),
  credentialId: text('credential_id'),
  description: text('description').notNull(),
  fileUrl: text('file_url').notNull(),
  fileType: text('file_type').notNull().default('pdf'), // 'image' | 'pdf'
  sortOrder: integer('sort_order').notNull().default(100),
  createdAt: timestamp('created_at').defaultNow(),
});

// Internships & Leadership Timeline
export const experiences = pgTable('experiences', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  period: text('period').notNull(),
  role: text('role').notNull(),
  organization: text('organization').notNull(),
  location: text('location').notNull(),
  description: text('description').notNull(),
  highlight: text('highlight'),
  isFeatured: boolean('is_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(100),
  createdAt: timestamp('created_at').defaultNow(),
});

// Achievements, Publications & Competitive Recognition
export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(), // e.g., 'Published Research Paper', 'Hackathon Merit', 'Award'
  issuer: text('issuer').notNull(),
  dateLabel: text('date_label').notNull(),
  description: text('description').notNull(),
  linkUrl: text('link_url'),
  documentId: text('document_id'),
  isPublication: boolean('is_publication').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(100),
  createdAt: timestamp('created_at').defaultNow(),
});
