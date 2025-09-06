import AppSidebar from '../../components/layout/app-sidebar';
import {SidebarProvider} from '../../components/ui/sidebar';
import DashboardClient from './_components/dashboard-client';

export default function DashboardPage() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <DashboardClient />
      </div>
    </SidebarProvider>
  );
}
