import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, Clock, Users } from "lucide-react";

const rides = [
  {
    id: 1,
    driver: "Marie L.",
    initials: "ML",
    departure: "Quartier Latin, Paris",
    time: "08:30",
    seats: 3,
    distance: "2.5 km",
  },
  {
    id: 2,
    driver: "Thomas D.",
    initials: "TD",
    departure: "Montparnasse, Paris",
    time: "08:45",
    seats: 2,
    distance: "3.1 km",
  },
  {
    id: 3,
    driver: "Sophie M.",
    initials: "SM",
    departure: "République, Paris",
    time: "08:15",
    seats: 4,
    distance: "1.8 km",
  },
];

export function RideList() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Trajets disponibles</h3>
        <Badge variant="secondary">{rides.length} trajets</Badge>
      </div>

      <div className="grid gap-4">
        {rides.map((ride) => (
          <Card key={ride.id} className="hover-elevate">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{ride.initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-semibold">{ride.driver}</div>
                  <div className="text-sm text-muted-foreground">{ride.distance} de vous</div>
                </div>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {ride.seats}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 pb-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{ride.departure}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Départ à {ride.time}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" data-testid={`button-book-ride-${ride.id}`}>
                Réserver une place
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
