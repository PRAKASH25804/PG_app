import { DailyQuote } from '../types/models';

interface RawQuote {
  text: string;
  author: string;
  category: string;
}

const BUILTIN_QUOTES: RawQuote[] = [
  {
    text: 'Every great career starts from a focused desk, a quiet night, and the courage to begin.',
    author: 'PGI Daily Spark',
    category: 'Ambition',
  },
  {
    text: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
    category: 'Consistency',
  },
  {
    text: 'Your environment shapes your habits. Choose spaces that fuel your growth.',
    author: 'James Clear',
    category: 'Growth',
  },
  {
    text: 'The future belongs to those who believe in the beauty of their dreams.',
    author: 'Eleanor Roosevelt',
    category: 'Vision',
  },
  {
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
    category: 'Focus',
  },
  {
    text: 'Do not wait for opportunity. Create it with consistency and craft.',
    author: 'George Bernard Shaw',
    category: 'Action',
  },
  {
    text: 'New cities feel smaller the moment you find a place that feels like home.',
    author: 'PGI Community',
    category: 'Belonging',
  },
  {
    text: 'Dream big, start small, act now — momentum builds confidence.',
    author: 'Robin Sharma',
    category: 'Momentum',
  },
  {
    text: 'Hard work beats talent when talent does not work hard.',
    author: 'Tim Notke',
    category: 'Dedication',
  },
  {
    text: 'Believe you can and you are halfway there.',
    author: 'Theodore Roosevelt',
    category: 'Confidence',
  },
  {
    text: 'Great things never come from comfort zones — embrace your next chapter.',
    author: 'Neil Strauss',
    category: 'Courage',
  },
  {
    text: 'Learn continuously, build deliberately, and stay humble on the climb.',
    author: 'PGI Mentorship',
    category: 'Learning',
  },
  {
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
    category: 'Resilience',
  },
  {
    text: 'Quality is never an accident; it is always the result of intelligent effort.',
    author: 'John Ruskin',
    category: 'Excellence',
  },
  {
    text: 'The secret of getting ahead is getting started today.',
    author: 'Mark Twain',
    category: 'Initiative',
  },
  {
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
    category: 'Progress',
  },
  {
    text: 'Stay patient and trust your journey — every milestone compounds.',
    author: 'PGI Daily Spark',
    category: 'Patience',
  },
  {
    text: 'Focus on being productive instead of busy.',
    author: 'Tim Ferriss',
    category: 'Clarity',
  },
  {
    text: 'Strength grows in the moments when you think you cannot go on but keep going anyway.',
    author: 'PGI Daily Spark',
    category: 'Grit',
  },
  {
    text: 'Opportunities do not happen. You create them.',
    author: 'Chris Grosser',
    category: 'Creation',
  },
  {
    text: 'Work hard in silence; let your success make the noise.',
    author: 'Frank Ocean',
    category: 'Humility',
  },
  {
    text: 'What you do today can improve all your tomorrows.',
    author: 'Ralph Marston',
    category: 'Today',
  },
  {
    text: 'Your only limit is your mindset — stay curious and keep shipping.',
    author: 'PGI Engineering',
    category: 'Mindset',
  },
  {
    text: 'Push yourself, because no one else is going to do it for you.',
    author: 'PGI Daily Spark',
    category: 'Drive',
  },
  {
    text: 'Act as if what you do makes a difference. It does.',
    author: 'William James',
    category: 'Purpose',
  },
  {
    text: 'Excellence is not a skill, it is an attitude.',
    author: 'Ralph Marston',
    category: 'Attitude',
  },
  {
    text: 'Make each day your masterpiece.',
    author: 'John Wooden',
    category: 'Craft',
  },
  {
    text: 'Turn obstacles into stepping stones — growth happens outside routine.',
    author: 'PGI Community',
    category: 'Growth',
  },
  {
    text: 'The harder you work for something, the greater you will feel when you achieve it.',
    author: 'PGI Daily Spark',
    category: 'Achievement',
  },
  {
    text: 'Stay hungry, stay foolish, and keep building things that matter.',
    author: 'Steve Jobs',
    category: 'Innovation',
  },
];

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyQuoteForDate(date: Date = new Date()): DailyQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const index = Math.abs(dayOfYear) % BUILTIN_QUOTES.length;
  const raw = BUILTIN_QUOTES[index];
  return {
    id: `quote-${getTodayDateKey(date)}`,
    dateKey: getTodayDateKey(date),
    text: raw.text,
    author: raw.author,
    category: raw.category,
  };
}
