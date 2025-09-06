'use client';

import {useState} from 'react';
import type {SuggestTimetableRearrangementsOutput} from '@/ai/flows/suggest-timetable-rearrangements';
import {SidebarInset} from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/app-header';
import TimetableForm from './timetable-form';
import TimetableView from './timetable-view';

export default function DashboardClient() {
  const [suggestions, setSuggestions] = useState<SuggestTimetableRearrangementsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <SidebarInset className="flex-1">
      <AppHeader />
      <main className="p-4 lg:p-6 flex-1 overflow-auto">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-1">
              <TimetableForm
                setSuggestions={setSuggestions}
                setIsLoading={setIsLoading}
                setError={setError}
                isLoading={isLoading}
              />
            </div>
            <div className="xl:col-span-2">
              <TimetableView suggestions={suggestions} isLoading={isLoading} error={error} />
            </div>
          </div>
        </div>
      </main>
    </SidebarInset>
  );
}
