/**
 * Single source of truth for application URLs (relative to `baseURL`).
 * Page objects and tests must reference these constants instead of hard-coding paths.
 */
export const Routes = {
  home: '/',
  board: '/organisatie/bestuur-en-commissies',
  privacy: '/organisatie/privacyverklaring',
  events: '/evenementen',
  eventsArchive: '/evenementen/archief',
  eventDetail: (id: string) => `/evenementen/${id}`,
  members: '/leden',
  membershipApplication: '/leden/lid-worden',
  login: '/leden/login',
  forgotPassword: '/leden/wachtwoord-vergeten',
  profile: '/leden/profiel',
  admin: '/admin',
  contact: '/contact',
} as const;

/** Backend endpoints called by the front-end forms (used for network mocking & assertions). */
export const ApiEndpoints = {
  contact: '**/api/contact',
  membershipApplication: '**/api/members/apply',
  passwordReset: '**/api/members/password-reset',
  credentialsLogin: '**/api/auth/callback/credentials',
} as const;

export const ExternalLinks = {
  facebook: 'https://www.facebook.com/UVON-Noord-Brabant-257162547696748/',
  linkedIn: 'https://www.linkedin.com/groups/2526552/',
  instagram: 'https://www.instagram.com/uvon_noordbrabant/',
  email: 'mailto:info@uvonnoordbrabant.nl',
} as const;
