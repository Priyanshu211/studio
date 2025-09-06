'use client';

import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Skeleton} from '@/components/ui/skeleton';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {AlertCircle, CalendarDays, ThumbsDown, ThumbsUp} from 'lucide-react';
import type { Timetable } from '@/services/timetable-generator';

interface TimetableViewProps {
  timetable: Timetable | null;
  isLoading: boolean;
  error: string | null;
}

function LoadingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-2/5" />
        <Skeleton className="h-4 w-4/5" />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex gap-2">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function InitialState() {
  return (
    <Card className="flex flex-col items-center justify-center text-center p-8 h-full min-h-[500px]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
        <CalendarDays className="h-8 w-8 text-primary" />
      </div>
      <CardTitle className="font-headline text-xl">Ready to Generate</CardTitle>
      <CardDescription className="mt-2 max-w-sm">
        Fill out the form on the left to generate a timetable. The results will be displayed here.
      </CardDescription>
    </Card>
  );
}

export default function TimetableView({timetable, isLoading, error}: TimetableViewProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error Generating Timetable</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!timetable) {
    return <InitialState />;
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = Array.from({ length: 8 }, (_, i) => `${9 + i}:00 - ${10 + i}:00`);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Generated Timetable</CardTitle>
          <CardDescription>
            Here is the generated timetable based on your parameters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Time</TableHead>
                {days.map(day => (
                  <TableHead key={day}>{day}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeSlots.map((slot, timeIndex) => (
                <TableRow key={slot}>
                  <TableCell className="font-medium">{slot}</TableCell>
                  {days.map((day, dayIndex) => {
                    const cellKey = `${dayIndex}-${timeIndex}`;
                    const entry = timetable[cellKey];
                    return (
                      <TableCell key={day}>
                        {entry ? (
                          <div>
                            <p className="font-semibold">{entry.subject}</p>
                            <p className="text-xs text-muted-foreground">
                              Batch {entry.batch} | {entry.faculty}
                            </p>
                          </div>
                        ) : (
                          '--'
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="justify-end gap-2">
           <Button variant="outline">
            <ThumbsDown className="mr-2 h-4 w-4" />
            Reject
          </Button>
          <Button>
            <ThumbsUp className="mr-2 h-4 w-4" />
            Approve
          </Button>
        </CardFooter>
      </Card>
       {Object.keys(timetable.errors).length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unresolved Conflicts</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5">
              {Object.entries(timetable.errors).map(([classId, errorMsg]) => (
                <li key={classId}>{errorMsg}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
