import type { RequestPreset } from '../types/brief';

export const REQUEST_PRESETS: RequestPreset[] = [
  {
    id: 'modern-website-quickly',
    label: 'Short Chat Ping',
    badge: 'Vague',
    description: 'Classic ambiguous one-liner missing pages, features, content, and deadline.',
    text: 'Build a modern website quickly',
  },
  {
    id: 'saas-dashboard-chat',
    label: 'SaaS Dashboard DM',
    badge: 'Mixed',
    description: 'Mentions a few features, but leaves timeline, design scope, and data sources unclear.',
    text: 'Hey! Can you build us a simple customer dashboard ASAP? It needs user login, analytics charts, and CSV export. Something clean like Linear. Let me know what you need from us!',
  },
  {
    id: 'agency-email-request',
    label: 'Client Email Brief',
    badge: 'Detailed',
    description: 'Includes page count, stack, and a target date, but still leaves content & revisions open.',
    text: 'Hi team, we need a 5-page marketing website built in Next.js with a contact form and Stripe checkout for our workshop tickets. We will provide the logo and copy by Friday, and we want to launch by May 15. Budget is around $4,500. Please keep the design sleek and mobile-friendly.',
  },
  {
    id: 'well-scoped-handoff',
    label: 'Well-Scoped Request',
    badge: 'Clear',
    description: 'A mostly complete request with explicit deliverables, timeline, budget, and ownership.',
    text: 'Build a 3-page portfolio website in React and Tailwind CSS (Home, Projects, Contact with email form). Our designer has Figma mockups ready and we will supply all copy and photography. Launch deadline is June 30, fixed budget of $3,000. Acceptance criteria: passes Lighthouse accessibility >= 90 and includes two rounds of revisions.',
  },
];
