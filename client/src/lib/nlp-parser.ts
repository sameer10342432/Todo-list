import { addDays, addWeeks, addMonths, setHours, setMinutes, startOfTomorrow, startOfToday, nextMonday, nextSaturday, nextSunday } from 'date-fns';

export interface ParsedTask {
  title: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  dueDate?: Date;
}

export function parseNaturalLanguage(input: string): ParsedTask {
  let cleanedInput = input;
  let priority: 'low' | 'medium' | 'high' | undefined;
  let category: string | undefined;
  let dueDate: Date | undefined;

  const lowerInput = input.toLowerCase();

  // Extract priority
  if (lowerInput.match(/\b(urgent|high priority|asap|critical|important)\b/)) {
    priority = 'high';
    cleanedInput = cleanedInput.replace(/\b(urgent|high priority|asap|critical|important)\b/gi, '').trim();
  } else if (lowerInput.match(/\b(low priority|low|minor|someday)\b/)) {
    priority = 'low';
    cleanedInput = cleanedInput.replace(/\b(low priority|low|minor|someday)\b/gi, '').trim();
  } else if (lowerInput.match(/\b(medium priority|medium|normal)\b/)) {
    priority = 'medium';
    cleanedInput = cleanedInput.replace(/\b(medium priority|medium|normal)\b/gi, '').trim();
  }

  // Extract category
  const categoryMap: { [key: string]: string } = {
    work: 'Work',
    office: 'Work',
    meeting: 'Work',
    personal: 'Personal',
    home: 'Personal',
    shopping: 'Shopping',
    grocery: 'Shopping',
    groceries: 'Shopping',
    health: 'Health',
    fitness: 'Health',
    gym: 'Health',
    exercise: 'Health',
    study: 'Study',
    learning: 'Study',
    read: 'Study',
  };

  for (const [keyword, cat] of Object.entries(categoryMap)) {
    if (lowerInput.includes(keyword)) {
      category = cat;
      break;
    }
  }

  // Extract due date and time
  const now = new Date();
  
  // Time extraction (e.g., "at 3pm", "at 14:00", "at 9:30am")
  const timeMatch = lowerInput.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  let hours: number | undefined;
  let minutes: number | undefined;
  
  if (timeMatch) {
    hours = parseInt(timeMatch[1]);
    minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
    const meridiem = timeMatch[3]?.toLowerCase();
    
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    
    cleanedInput = cleanedInput.replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/gi, '').trim();
  }

  // Date extraction
  if (lowerInput.includes('today')) {
    dueDate = startOfToday();
    cleanedInput = cleanedInput.replace(/\btoday\b/gi, '').trim();
  } else if (lowerInput.includes('tomorrow')) {
    dueDate = startOfTomorrow();
    cleanedInput = cleanedInput.replace(/\btomorrow\b/gi, '').trim();
  } else if (lowerInput.match(/\bin\s+(\d+)\s+days?\b/)) {
    const daysMatch = lowerInput.match(/\bin\s+(\d+)\s+days?\b/);
    if (daysMatch) {
      dueDate = addDays(now, parseInt(daysMatch[1]));
      cleanedInput = cleanedInput.replace(/\bin\s+\d+\s+days?\b/gi, '').trim();
    }
  } else if (lowerInput.match(/\bin\s+(\d+)\s+weeks?\b/)) {
    const weeksMatch = lowerInput.match(/\bin\s+(\d+)\s+weeks?\b/);
    if (weeksMatch) {
      dueDate = addWeeks(now, parseInt(weeksMatch[1]));
      cleanedInput = cleanedInput.replace(/\bin\s+\d+\s+weeks?\b/gi, '').trim();
    }
  } else if (lowerInput.includes('next week')) {
    dueDate = addWeeks(now, 1);
    cleanedInput = cleanedInput.replace(/\bnext week\b/gi, '').trim();
  } else if (lowerInput.includes('next month')) {
    dueDate = addMonths(now, 1);
    cleanedInput = cleanedInput.replace(/\bnext month\b/gi, '').trim();
  } else if (lowerInput.includes('next monday')) {
    dueDate = nextMonday(now);
    cleanedInput = cleanedInput.replace(/\bnext monday\b/gi, '').trim();
  } else if (lowerInput.includes('next saturday')) {
    dueDate = nextSaturday(now);
    cleanedInput = cleanedInput.replace(/\bnext saturday\b/gi, '').trim();
  } else if (lowerInput.includes('next sunday')) {
    dueDate = nextSunday(now);
    cleanedInput = cleanedInput.replace(/\bnext sunday\b/gi, '').trim();
  }

  // Apply time to due date if both were extracted
  if (dueDate && hours !== undefined) {
    dueDate = setHours(dueDate, hours);
    dueDate = setMinutes(dueDate, minutes || 0);
  }

  // Clean up extra spaces
  cleanedInput = cleanedInput.replace(/\s+/g, ' ').trim();

  return {
    title: cleanedInput || input,
    priority,
    category,
    dueDate,
  };
}
