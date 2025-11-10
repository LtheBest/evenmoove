import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { DashboardStats } from "@/components/dashboard-stats";
import { EventCard } from "@/components/event-card";
import { CreateEventDialog } from "@/components/create-event-dialog";
import { NotificationCenter } from "@/components/notification-center";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const events = [
  {
    title: "Séminaire annuel 2025",
    type: "ponctuel" as const,
    date: "15 mars 2025",
    time: "09:00",
    location: "Centre de Conférences, Paris",
    participants: 45,
    drivers: 8,
    availableSeats: 12,
  },
  {
    title: "Réunion hebdomadaire",
    type: "récurrent" as const,
    date: "Tous les lundis",
    time: "14:00",
    location: "Siège social, Lyon",
    participants: 12,
    drivers: 3,
    availableSeats: 5,
  },
  {
    title: "Team Building Q1",
    type: "ponctuel" as const,
    date: "20 avril 2025",
    time: "10:00",
    location: "Parc Aventure, Fontainebleau",
    participants: 68,
    drivers: 15,
    availableSeats: 22,
  },
];

export default function Dashboard() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationCenter />
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Tableau de bord</h1>
                <p className="text-muted-foreground">
                  Vue d'ensemble de vos événements et covoiturages
                </p>
              </div>
              <CreateEventDialog />
            </div>

            <DashboardStats />

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Événements à venir</h2>
                <Button variant="ghost" data-testid="button-view-all-events">
                  Voir tout
                </Button>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event.title} {...event} />
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
