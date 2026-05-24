export const MOTIVATIONAL_QUOTES = [
  'Discipline is choosing what you want most over what you want now.',
  'Small daily improvements are the key to staggering long-term results.',
  'You do not rise to the level of your goals. You fall to the level of your systems.',
  'Consistency compounds. Show up again today.',
  'The chain only breaks if you let it.',
  'Future you is built by what you refuse to negotiate today.',
  'Calm focus beats chaotic intensity every time.',
]

export function pickQuote(seed: number): string {
  return MOTIVATIONAL_QUOTES[seed % MOTIVATIONAL_QUOTES.length]
}
