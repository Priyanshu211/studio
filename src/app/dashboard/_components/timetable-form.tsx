'use client';

import {zodResolver} from '@hookform/resolvers/zod';
import {useForm} from 'react-hook-form';
import {Button} from '@/components/ui/button';
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Textarea} from '@/components/ui/textarea';
import {generateTimetableAction} from '../actions';
import {timetableFormSchema, type TimetableFormSchema} from '@/lib/types';
import {Loader2} from 'lucide-react';
import {useToast} from '@/hooks/use-toast';
import type { Timetable } from '@/services/timetable-generator';

interface TimetableFormProps {
  setTimetable: (timetable: Timetable | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  isLoading: boolean;
}

export default function TimetableForm({setTimetable, setIsLoading, setError, isLoading}: TimetableFormProps) {
  const {toast} = useToast();
  const form = useForm<TimetableFormSchema>({
    resolver: zodResolver(timetableFormSchema),
    defaultValues: {
      classrooms: 3,
      batches: 2,
      subjects: 'Mathematics, Physics, Chemistry, Computer Science',
      maxClassesPerDay: 4,
      classesPerSubjectPerWeek: 'Mathematics: 4, Physics: 4, Chemistry: 3, Computer Science: 2',
      faculties: 'Dr. A (Mathematics), Dr. B (Physics), Dr. C (Chemistry), Dr. D (Computer Science)',
      constraints: 'No classes on Friday afternoon. Physics lab requires a double slot.',
      timetableData: '',
    },
  });

  async function onSubmit(values: TimetableFormSchema) {
    setIsLoading(true);
    setError(null);
    setTimetable(null);

    const result = await generateTimetableAction(values);

    if (result.success && result.data) {
      setTimetable(result.data);
      toast({title: 'Timetable Generated', description: 'A new timetable has been generated.'});
    } else {
      setError(result.error || 'An unknown error occurred.');
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to generate timetable.',
      });
    }
    setIsLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Timetable Parameters</CardTitle>
        <CardDescription>Enter the details below to generate a timetable.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="classrooms"
                render={({field}) => (
                  <FormItem>
                    <FormLabel>Classrooms Available</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="batches"
                render={({field}) => (
                  <FormItem>
                    <FormLabel>Number of Batches</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 2" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="subjects"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Subjects</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Math, Science, History" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxClassesPerDay"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Max Classes Per Day</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 4" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="classesPerSubjectPerWeek"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Classes per Subject per Week</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Math: 5, Science: 4" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="faculties"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Faculties</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Dr. Smith (Math), Ms. Jones (Science)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="constraints"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Constraints</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., No classes after 4 PM, Dr. Smith is unavailable on Fridays" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isLoading ? 'Generating...' : 'Generate Timetable'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
