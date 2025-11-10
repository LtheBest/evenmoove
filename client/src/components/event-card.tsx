import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Car, Link as LinkIcon, QrCode } from "lucide-react";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface EventCardProps {
  title: string;
  type: "ponctuel" | "récurrent";
  date: string;
  time: string;
  location: string;
  participants: number;
  drivers: number;
  availableSeats: number;
  eventId: string;
  publicLink: string;
}

export function EventCard({
  title,
  type,
  date,
  time,
  location,
  participants,
  drivers,
  availableSeats,
  eventId,
  publicLink,
}: EventCardProps) {
  const signupUrl = `${window.location.origin}/event/${publicLink}/signup`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(signupUrl);
  };

  return (
    <Card className="hover-elevate transition-all">
      <CardHeader className="space-y-1 pb-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight line-clamp-2" data-testid={`text-event-title-${eventId}`}>
            {title}
          </h3>
          <Badge variant={type === "ponctuel" ? "default" : "secondary"} data-testid={`badge-event-type-${eventId}`}>
            {type === "ponctuel" ? "Ponctuel" : "Récurrent"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span data-testid={`text-event-date-${eventId}`}>{date}</span>
          <Clock className="h-4 w-4 ml-2" />
          <span data-testid={`text-event-time-${eventId}`}>{time}</span>
        </div>
        <div className="flex items-start gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span className="line-clamp-2" data-testid={`text-event-location-${eventId}`}>{location}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
            <Users className="h-4 w-4 mb-1 text-muted-foreground" />
            <span className="text-xs font-medium" data-testid={`text-participants-${eventId}`}>{participants}</span>
            <span className="text-xs text-muted-foreground">Inscrits</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
            <Car className="h-4 w-4 mb-1 text-muted-foreground" />
            <span className="text-xs font-medium" data-testid={`text-drivers-${eventId}`}>{drivers}</span>
            <span className="text-xs text-muted-foreground">Trajets</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
            <Users className="h-4 w-4 mb-1 text-muted-foreground" />
            <span className="text-xs font-medium" data-testid={`text-seats-${eventId}`}>{availableSeats}</span>
            <span className="text-xs text-muted-foreground">Places</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={handleCopyLink}
          data-testid={`button-copy-link-${eventId}`}
        >
          <LinkIcon className="h-3 w-3 mr-1" />
          Copier lien
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" data-testid={`button-show-qr-${eventId}`}>
              <QrCode className="h-3 w-3" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>QR Code - {title}</DialogTitle>
              <DialogDescription>
                Scannez ce code pour accéder au formulaire d'inscription
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center py-4">
              <div className="bg-white p-4 rounded-lg">
                <div className="w-64 h-64 flex items-center justify-center bg-muted/20 rounded">
                  <span className="text-muted-foreground text-sm">QR Code</span>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Button size="sm" asChild data-testid={`button-manage-event-${eventId}`}>
          <Link href={`/event/${eventId}`}>Gérer</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
