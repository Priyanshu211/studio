'use server';

import { generateTimetable } from '../../services/timetable-generator';

export async function generateTimetableAction(input) {
  try {
    const timetable = generateTimetable(input);
    return { success: true, data: timetable };
  } catch (error) {
    console.error('Error generating timetable:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return { success: false, error: errorMessage };
  }
}
