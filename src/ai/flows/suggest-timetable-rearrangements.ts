// src/ai/flows/suggest-timetable-rearrangements.ts
'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting timetable rearrangements.
 *
 * It takes timetable data and constraints as input and returns suggestions for resolving scheduling conflicts.
 * suggestTimetableRearrangements - A function that initiates the timetable rearrangement suggestion flow.
 * SuggestTimetableRearrangementsInput - The input type for the suggestTimetableRearrangements function.
 * SuggestTimetableRearrangementsOutput - The return type for the suggestTimetableRearrangements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTimetableRearrangementsInputSchema = z.object({
  timetableData: z.string().describe('The timetable data in JSON format.'),
  constraints: z.string().describe('The constraints for the timetable in JSON format.'),
  classrooms: z.number().describe('The number of classrooms available.'),
  batches: z.number().describe('The number of batches of students.'),
  subjects: z.string().describe('The names of the subjects.'),
  maxClassesPerDay: z.number().describe('The maximum number of classes per day.'),
  classesPerSubjectPerWeek: z.string().describe('The number of classes to be conducted for a subject per week.'),
  faculties: z.string().describe('The faculties available for different subjects.'),
});

export type SuggestTimetableRearrangementsInput = z.infer<typeof SuggestTimetableRearrangementsInputSchema>;

const SuggestTimetableRearrangementsOutputSchema = z.object({
  suggestions: z.string().describe('Suggestions for rearranging the timetable to resolve conflicts and meet constraints.'),
});

export type SuggestTimetableRearrangementsOutput = z.infer<typeof SuggestTimetableRearrangementsOutputSchema>;

export async function suggestTimetableRearrangements(input: SuggestTimetableRearrangementsInput): Promise<SuggestTimetableRearrangementsOutput> {
  return suggestTimetableRearrangementsFlow(input);
}

const suggestTimetableRearrangementsPrompt = ai.definePrompt({
  name: 'suggestTimetableRearrangementsPrompt',
  input: {schema: SuggestTimetableRearrangementsInputSchema},
  output: {schema: SuggestTimetableRearrangementsOutputSchema},
  prompt: `You are an AI assistant specialized in providing suggestions for rearranging timetables to resolve conflicts and optimize scheduling.

  Given the following timetable data, constraints, and other relevant information, provide a list of suggestions for how to rearrange the timetable to resolve conflicts and better meet the given constraints.

  Timetable Data: {{{timetableData}}}
  Constraints: {{{constraints}}}
  Number of Classrooms: {{{classrooms}}}
  Number of Batches: {{{batches}}}
  Subjects: {{{subjects}}}
  Maximum Classes Per Day: {{{maxClassesPerDay}}}
  Classes per Subject per Week: {{{classesPerSubjectPerWeek}}}
  Faculties: {{{faculties}}}

  Provide your suggestions in a clear and concise manner.
  If a suggestion is not possible, then specify why the suggestion is not possible.
  Suggestions should be comprehensive and solve as many errors as possible.
  `,
});

const suggestTimetableRearrangementsFlow = ai.defineFlow(
  {
    name: 'suggestTimetableRearrangementsFlow',
    inputSchema: SuggestTimetableRearrangementsInputSchema,
    outputSchema: SuggestTimetableRearrangementsOutputSchema,
  },
  async input => {
    const {output} = await suggestTimetableRearrangementsPrompt(input);
    return output!;
  }
);
