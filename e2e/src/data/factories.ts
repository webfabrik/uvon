import { randomUUID } from 'node:crypto';

/**
 * Test-data builders. Every call returns unique, valid data; override only what a test cares about.
 * This keeps tests independent (no shared mutable data) and makes intent explicit.
 */
const uniqueSuffix = (): string => randomUUID().slice(0, 8);

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface MembershipApplication {
  name: string;
  email: string;
  phone: string;
  companyName: string;
  businessSector: string;
  website?: string;
  linkedin?: string;
  description: string;
}

export const buildContactMessage = (overrides: Partial<ContactMessage> = {}): ContactMessage => {
  const id = uniqueSuffix();
  return {
    name: `Playwright Tester ${id}`,
    email: `e2e+${id}@example.com`,
    subject: `Automated test ${id}`,
    message: `Dit is een geautomatiseerd testbericht (${id}). Graag negeren.`,
    ...overrides,
  };
};

export const buildMembershipApplication = (
  overrides: Partial<MembershipApplication> = {},
): MembershipApplication => {
  const id = uniqueSuffix();
  return {
    name: `Test Ondernemer ${id}`,
    email: `e2e+${id}@example.com`,
    phone: '0612345678',
    companyName: `Test BV ${id}`,
    businessSector: 'Zakelijke dienstverlening',
    website: 'https://www.example.com',
    linkedin: 'https://www.linkedin.com/in/example',
    description: `Geautomatiseerde testaanvraag (${id}). Graag negeren.`,
    ...overrides,
  };
};
