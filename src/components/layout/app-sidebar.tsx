'use client';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {CalendarCheck, LayoutDashboard, CalendarDays, Users, Settings} from 'lucide-react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';

export default function AppSidebar() {
  const pathname = usePathname();
  const {open} = useSidebar();

  const menuItems = [
    {href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard},
    {href: '#', label: 'Timetables', icon: CalendarDays},
    {href: '#', label: 'Faculty', icon: Users},
    {href: '#', label: 'Settings', icon: Settings},
  ];
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <CalendarCheck className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold font-headline whitespace-nowrap">TimeTableGenius</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map(item => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={open ? '' : item.label}
                className="justify-start"
              >
                <Link href={item.href}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://picsum.photos/36/36" alt="Admin" data-ai-hint="person avatar"/>
            <AvatarFallback>A</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">Admin User</span>
            <span className="text-xs text-muted-foreground">admin@example.com</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
