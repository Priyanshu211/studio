'use client';

import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {Skeleton} from '@/components/ui/skeleton';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import type {SuggestTimetableRearrangementsOutput} from '@/ai/flows/suggest-timetable-rearrangements';
import {AlertCircle, Check, Lightbulb, ThumbsDown, ThumbsUp, X} from 'lucide-react';

interface TimetableViewProps {
  suggestions: SuggestTimetableRearrangementsOutput | null;
  isLoading: boolean;
  error: string | null;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-3/5" />
          <Skeleton className="h-4 w-4/5" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-2/5" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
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
    </div>
  );
}

function InitialState() {
  return (
    <Card className="flex flex-col items-center justify-center text-center p-8 h-full min-h-[500px]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
        <Lightbulb className="h-8 w-8 text-primary" />
      </div>
      <CardTitle className="font-headline text-xl">Ready for Suggestions</CardTitle>
      <CardDescription className="mt-2 max-w-sm">
        Fill out the form on the left to generate AI-powered timetable suggestions and see a preview of the schedule here.
      </CardDescription>
    </Card>
  );
}

const mockTimetable = [
  {time: '09:00 - 10:00', mon: 'Mathematics (B1)', tue: 'Physics (B1)', wed: 'Chemistry (B1)', thu: 'Computer Sci (B1)', fri: 'Mathematics (B1)'},
  {time: '10:00 - 11:00', mon: 'Physics (B1)', tue: 'Mathematics (B1)', wed: 'Physics Lab (B1+B2)', thu: 'Chemistry (B1)', fri: 'Computer Sci (B1)'},
  {time: '11:00 - 12:00', mon: 'Chemistry (B2)', tue: 'Computer Sci (B2)', wed: 'Physics Lab (B1+B2)', thu: 'Mathematics (B2)', fri: 'Physics (B2)'},
  {time: '12:00 - 01:00', mon: 'LUNCH', tue: 'LUNCH', wed: 'LUNCH', thu: 'LUNCH', fri: 'LUNCH'},
  {time: '01:00 - 02:00', mon: 'Computer Sci (B2)', tue: 'Chemistry (B2)', wed: 'Mathematics (B2)', thu: 'Physics (B2)', fri: 'FREE'},
];

export default function TimetableView({suggestions, isLoading, error}: TimetableViewProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!suggestions) {
    return <InitialState />;
  }

  return (
    <div className="space-y-8">
      <Card className="bg-accent/20 border-accent">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Lightbulb className="text-accent" />
            AI-Powered Suggestions
          </CardTitle>
          <CardDescription>Here are some suggestions to optimize the timetable based on your parameters.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="prose prose-sm max-w-none text-foreground prose-p:my-2 prose-ul:my-2 prose-li:my-0"
            dangerouslySetInnerHTML={{__html: suggestions.suggestions.replace(/\n/g, '<br />')}}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Timetable Preview</CardTitle>
          <CardDescription>A sample view of a generated timetable. The AI suggestions can be applied to this structure.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Time</TableHead>
                <TableHead>Monday</TableHead>
                <TableHead>Tuesday</TableHead>
                <TableHead>Wednesday</TableHead>
                <TableHead>Thursday</TableHead>
                <TableHead>Friday</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTimetable.map(row => (
                <TableRow key={row.time}>
                  <TableCell className="font-medium">{row.time}</TableCell>
                  <TableCell>{row.mon}</TableCell>
                  <TableCell>{row.tue}</TableCell>
                  <TableCell>{row.wed}</TableCell>
                  <TableCell>{row.thu}</TableCell>
                  <TableCell>{row.fri}</TableCell>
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
    </div>
  );
}
