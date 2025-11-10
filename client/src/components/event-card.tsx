import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Car, MoreVertical, QrCode } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type EventCardProps = {
  title: string;
  type: "ponctuel" | "récurrent";
  date: string;
  time: string;
  location: string;
  participants: number;
  drivers: number;
  availableSeats: number;
};

export function EventCard({
  title,
  type,
  date,
  time,
  location,
  participants,
  drivers,
  availableSeats,
}: EventCardProps) {
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex-1">
          <CardTitle className="text-xl font-semibold mb-2">{title}</CardTitle>
          <Badge variant={type === "récurrent" ? "default" : "secondary"}>
            {type === "récurrent" ? "Récurrent" : "Ponctuel"}
          </Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-event-menu">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem data-testid="menu-edit-event">Modifier</DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-qr-event">
              <QrCode className="mr-2 h-4 w-4" />
              Afficher le QR code
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-delete-event" className="text-destructive">
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>{date} à {time}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span>{location}</span>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-3 border-t">
          <div className="flex flex-col items-center">
            <Users className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-lg font-semibold" data-testid="text-participants">{participants}</span>
            <span className="text-xs text-muted-foreground">Participants</span>
          </div>
          <div className="flex flex-col items-center">
            <Car className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-lg font-semibold" data-testid="text-drivers">{drivers}</span>
            <span className="text-xs text-muted-foreground">Conducteurs</span>
          </div>
          <div className="flex flex-col items-center">
            <MapPin className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-lg font-semibold text-green-600" data-testid="text-seats">{availableSeats}</span>
            <span className="text-xs text-muted-foreground">Places dispo</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="outline" className="flex-1" data-testid="button-view-details">
          Détails
        </Button>
        <Button className="flex-1" data-testid="button-manage-event">
          Gérer
        </Button>
      </CardFooter>
    </Card>
  );
}
