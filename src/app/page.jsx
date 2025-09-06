'use server';

import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {CalendarCheck} from 'lucide-react';
import {redirect} from 'next/navigation';

export default async function LoginPage() {
  async function login() {
    'use server';
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-accent p-4">
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CalendarCheck className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-headline text-2xl">TimeTableGenius</CardTitle>
          <CardDescription>Login to access your timetable dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={login} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="admin@example.com" defaultValue="admin@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" defaultValue="password" required />
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-xs">
          <p className="text-muted-foreground">© 2024 TimeTableGenius</p>
        </CardFooter>
      </Card>
    </div>
  );
}
