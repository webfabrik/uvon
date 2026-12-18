/**
 * User-facing copy that tests assert on. Centralised so a copy change is a one-line fix.
 */
export const Messages = {
  genericError: 'Er is iets misgegaan. Probeer het later opnieuw.',
  connectionLost: 'Verbinding verbroken. Probeer het opnieuw.',
  contactSuccess: 'Bedankt! Je bericht is succesvol verzonden. We nemen zo snel mogelijk contact met je op.',
  membershipSuccess:
    'Je aanmelding is succesvol ontvangen! Het bestuur neemt zo snel mogelijk contact met je op voor een kennismaking.',
  invalidCredentials: 'Ongeldig e-mailadres of wachtwoord.',
  loginRateLimited: 'Te veel inlogpogingen. Probeer het over 15 minuten opnieuw.',
  noMembersFound: 'Geen leden gevonden die voldoen aan de zoekcriteria.',
  contactSending: 'Verzenden...',
} as const;

export const SiteInfo = {
  name: 'UVON Noord-Brabant',
  email: 'info@uvonnoordbrabant.nl',
  iban: 'NL13 ING B 0688 706 673',
  kvk: '171 41 161',
  annualFee: '€ 150',
  language: 'nl',
} as const;
