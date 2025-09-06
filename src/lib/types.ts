import {z} from 'zod';

export const timetableFormSchema = z.object({
  classrooms: z.coerce.number().min(1, 'At least one classroom is required.'),
  batches: z.coerce.number().min(1, 'At least one batch is required.'),
  subjects: z.string().min(1, 'Please enter subject names.'),
  maxClassesPerDay: z.coerce.number().min(1, 'Please set max classes per day.'),
  classesPerSubjectPerWeek: z.string().min(1, 'Please define classes per subject.'),
  faculties: z.string().min(1, 'Please list available faculties.'),
  constraints: z.string().optional(),
  timetableData: z.string().optional(),
});

export type TimetableFormSchema = z.infer<typeof timetableFormSchema>;
