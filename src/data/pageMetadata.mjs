export const SITE_URL = 'https://reliancehq.com';
export const DEFAULT_DESCRIPTION = 'Private household planning, trusted preparedness guidance, and practical organization tools. Take one useful step toward being more prepared.';
// Only these pages are intended for search. Never add household, invitation or campaign data.
export const PUBLIC_PAGES = {
  '/': ['More ready. Less overwhelmed.', DEFAULT_DESCRIPTION],
  '/learn': ['Preparedness learning hub', 'Find practical preparedness lessons and trustworthy resources for your household.'],
  '/resources': ['Trusted preparedness resources', 'Explore official emergency preparedness, food storage, and self-reliance resources.'],
  '/methodology': ['How our planning tools work', 'Understand the assumptions, sources, limits, and non-AI rules behind RelianceHQ planning tools.'],
  '/mission': ['Our mission', 'Learn why RelianceHQ helps households prepare gradually and communities coordinate responsibly.'],
  '/food': ['Household food storage calculator', 'Estimate household food storage targets, then adapt them to familiar meals and your family’s needs.'],
  '/water': ['Household water storage planner', 'Plan household drinking water reserves and explore trusted storage and treatment guidance.'],
  '/kit': ['Emergency kit planner', 'Build a practical emergency kit with household-specific targets and clear source guidance.'],
  '/seedbank': ['Seed storage planning', 'Explore seed storage as one part of a practical household preparedness plan.'],
  '/privacy': ['Privacy policy', 'How RelianceHQ handles account information, household plans, survey responses, and retention.'],
  '/terms': ['Terms of use', 'Read the terms, limitations, and responsibilities for using RelianceHQ.'],
};
export const PRIVATE_PAGES = {
  '/today': 'Today', '/guided': 'Household setup', '/workspaces': 'Workspaces & preferences',
  '/join': 'Accept an invitation', '/login': 'Sign in', '/account': 'Account settings',
  '/inventory': 'My supplies', '/shopping': 'Buy next', '/readiness': 'My readiness plan',
  '/family-emergency-plan': 'Family emergency plan', '/report': 'Print household plan',
  '/dashboard': 'Household dashboard', '/pathways': 'Goals & support', '/groups': 'Self-reliance groups',
  '/local-resources': 'My local resources', '/ward-pilot': 'Organization pilot', '/resource-scout': 'Resource discovery',
  '/organization': 'Organization overview', '/organization/activities': 'Organization activities',
  '/organization/communications': 'Organization communications', '/organization/resources': 'Organization resources',
  '/organization/reports': 'Council reports', '/organization/settings': 'People & settings',
  '/surveys': 'Organization surveys', '/surveys/new': 'Create a survey',
  '/specialist': 'Organization tools', '/newsletter': 'Organization communications', '/activity-builder': 'Organization activities',
};
export const DYNAMIC_PAGES = [
  { pattern: /^\/s\/[^/]+$/, route: '/s/:slug', file: 'survey-public', title: 'Community survey' },
  { pattern: /^\/surveys\/[^/]+\/edit$/, route: '/surveys/:id/edit', file: 'survey-edit', title: 'Edit survey' },
  { pattern: /^\/surveys\/[^/]+\/results$/, route: '/surveys/:id/results', file: 'survey-results', title: 'Survey results & follow-up' },
  { pattern: /^\/surveys\/[^/]+\/print$/, route: '/surveys/:id/print', file: 'survey-print', title: 'Print survey' },
  { pattern: /^\/helping\/[^/]+$/, route: '/helping/:id', file: 'household-helper', title: 'Shared household supplies' },
];
export function pageMetadata(pathname) {
  const path = pathname.replace(/\/$/, '') || '/';
  const publicPage = PUBLIC_PAGES[path];
  const privateTitle = PRIVATE_PAGES[path] || DYNAMIC_PAGES.find(page => page.pattern.test(path))?.title;
  return {
    title: `${publicPage?.[0] || privateTitle || 'Page not found'} · RelianceHQ`,
    description: publicPage?.[1] || (privateTitle ? 'Your RelianceHQ workspace. Household and organization information stays out of public search previews.' : 'This page could not be found. Return to RelianceHQ to continue.'),
    index: !!publicPage,
    canonical: publicPage ? `${SITE_URL}${path}` : null,
  };
}
