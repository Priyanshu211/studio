'use server';

import {Button} from '../components/ui/core-button';
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '../components/ui/core-card';
import {Input} from '../components/ui/input';
import {Label} from '../components/ui/label';
import {CalendarCheck, ShieldCheck} from 'lucide-react';
import {redirect} from 'next/navigation';

export default async function LoginPage() {
  async function login() {
    'use server';
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 font-body">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>
      <Card className="w-full max-w-sm shadow-2xl shadow-primary/10 border-primary/10 backdrop-blur-sm bg-card/80">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
            <CalendarCheck className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl">TimeTableGenius</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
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
            <Button type="submit" className="w-full font-semibold">
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-xs">
          <p className="text-muted-foreground flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-green-500" /> Secure Sign-in</p>
        </CardFooter>
      </Card>
    </div>
  );
}
