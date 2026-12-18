const DUTCH_MONTHS = [
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
] as const;

/** Parses the first Dutch long-form date ("7 oktober 2026") found in a text. */
export function parseDutchDate(text: string): Date {
  const match = text.match(new RegExp(`(\\d{1,2}) (${DUTCH_MONTHS.join('|')}) (\\d{4})`));
  if (!match) throw new Error(`No Dutch date found in: "${text}"`);
  const [, day, month, year] = match;
  return new Date(Number(year), DUTCH_MONTHS.indexOf(month as (typeof DUTCH_MONTHS)[number]), Number(day));
}
