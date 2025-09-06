'use server';

import {suggestTimetableRearrangements, type SuggestTimetableRearrangementsInput} from '@/ai/flows/suggest-timetable-rearrangements';

export async function getSuggestions(input: SuggestTimetableRearrangementsInput) {
  try {
    const result = await suggestTimetableRearrangements(input);
    return {success: true, data: result};
  } catch (error) {
    console.error('Error generating suggestions:', error);
    // It's better to return a generic error message to the client
    return {success: false, error: 'An unexpected error occurred while generating suggestions. Please try again later.'};
  }
}
