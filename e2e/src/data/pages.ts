import { Routes } from './routes';

export interface PublicPage {
  name: string;
  path: string;
  title: string;
  /** Accessible name of the primary heading. */
  heading: string;
  /** False when the page currently re-uses the generic site title (known issue). */
  hasUniqueTitle: boolean;
}

/** Site-wide default title; only the home page should use it. */
export const GENERIC_TITLE = 'UVON Noord-Brabant | Netwerk voor Ondernemende Vrouwen';

/** Every publicly reachable page – drives the data-driven smoke, SEO and accessibility specs. */
export const PublicPages: PublicPage[] = [
  {
    name: 'Home',
    path: Routes.home,
    title: GENERIC_TITLE,
    heading: 'Een inspirerend netwerk voor ondernemende vrouwen',
    hasUniqueTitle: true,
  },
  {
    name: 'Bestuur & Commissies',
    path: Routes.board,
    title: 'Bestuur & Commissies | UVON Noord-Brabant',
    heading: 'Bestuur & Commissies',
    hasUniqueTitle: true,
  },
  {
    name: 'Privacyverklaring',
    path: Routes.privacy,
    title: 'Privacyverklaring | UVON Noord-Brabant',
    heading: 'Privacyverklaring',
    hasUniqueTitle: true,
  },
  {
    name: 'Agenda',
    path: Routes.events,
    title: 'Bijeenkomsten Agenda | UVON Noord-Brabant',
    heading: 'Bijeenkomsten & Agenda',
    hasUniqueTitle: true,
  },
  {
    name: 'Archief',
    path: Routes.eventsArchive,
    title: 'Bijeenkomsten Archief | UVON Noord-Brabant',
    heading: 'Archief Bijeenkomsten',
    hasUniqueTitle: true,
  },
  {
    name: 'Ledenoverzicht',
    path: Routes.members,
    title: 'Ledenoverzicht | UVON Noord-Brabant',
    heading: 'Ledenoverzicht',
    hasUniqueTitle: true,
  },
  {
    name: 'Lid worden',
    path: Routes.membershipApplication,
    title: GENERIC_TITLE,
    heading: 'Lid worden van UVON',
    hasUniqueTitle: false,
  },
  {
    name: 'Inloggen',
    path: Routes.login,
    title: GENERIC_TITLE,
    heading: 'Log in om uw profiel en verenigingsdocumenten te beheren',
    hasUniqueTitle: false,
  },
  {
    name: 'Wachtwoord vergeten',
    path: Routes.forgotPassword,
    title: GENERIC_TITLE,
    heading: 'Wachtwoord vergeten',
    hasUniqueTitle: false,
  },
  {
    name: 'Contact',
    path: Routes.contact,
    title: GENERIC_TITLE,
    heading: 'Neem contact met ons op',
    hasUniqueTitle: false,
  },
];
