import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, Car, MapPin } from "lucide-react";

const stats = [
  {
    title: "Événements",
    value: "12",
    subtitle: "3 à venir",
    icon: Calendar,
    color: "text-blue-600",
  },
  {
    title: "Participants",
    value: "248",
    subtitle: "Conducteurs: 45",
    icon: Users,
    color: "text-green-600",
  },
  {
    title: "Trajets actifs",
    value: "38",
    subtitle: "Places dispo: 92",
    icon: Car,
    color: "text-purple-600",
  },
  {
    title: "Demandes",
    value: "15",
    subtitle: "En attente",
    icon: MapPin,
    color: "text-orange-600",
  },
];

export function DashboardStats() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase()}`}>
              {stat.value}
            </div>
            <p className="text-xs text-muted-foreground">
              {stat.subtitle}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
