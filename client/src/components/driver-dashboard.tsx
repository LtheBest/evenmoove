import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Car, 
  Users, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Navigation,
  Euro
} from "lucide-react";

interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  departureAddress: string;
}

interface Booking {
  id: string;
  passengerId: string;
  passenger?: Passenger;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}

interface Ride {
  id: string;
  departureAddress: string;
  destinationAddress: string;
  departureDate: string;
  departureTime: string;
  availableSeats: number;
  wantsCompensation: boolean;
  paymentMethod?: string;
  estimatedCost?: string;
  status: string;
  bookings?: Booking[];
}

interface DriverDashboardProps {
  participantId: string;
  rides: Ride[];
  onAcceptBooking: (bookingId: string) => void;
  onRejectBooking: (bookingId: string) => void;
  onUpdateRide: (rideId: string, data: any) => void;
}

export function DriverDashboard({
  participantId,
  rides,
  onAcceptBooking,
  onRejectBooking,
  onUpdateRide,
}: DriverDashboardProps) {
  const [activeTab, setActiveTab] = useState("rides");

  const activeRides = rides.filter(r => r.status === "active");
  const completedRides = rides.filter(r => r.status === "completed");

  // Aggregate all bookings from all rides
  const allBookings = rides.flatMap(ride => 
    (ride.bookings || []).map(booking => ({ ...booking, ride }))
  );
  const pendingBookings = allBookings.filter(b => b.status === "pending");
  const confirmedBookings = allBookings.filter(b => b.status === "confirmed");

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      pending: { variant: "outline", icon: AlertCircle },
      confirmed: { variant: "default", icon: CheckCircle },
      cancelled: { variant: "destructive", icon: XCircle },
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trajets actifs</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeRides.length}</div>
            <p className="text-xs text-muted-foreground">
              {completedRides.length} terminé(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réservations en attente</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingBookings.length}</div>
            <p className="text-xs text-muted-foreground">
              Nécessitent votre attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passagers confirmés</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{confirmedBookings.length}</div>
            <p className="text-xs text-muted-foreground">
              Sur tous vos trajets
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rides">
            Mes trajets ({activeRides.length})
          </TabsTrigger>
          <TabsTrigger value="bookings">
            Réservations ({pendingBookings.length})
          </TabsTrigger>
          <TabsTrigger value="confirmed">
            Passagers ({confirmedBookings.length})
          </TabsTrigger>
        </TabsList>

        {/* My Rides Tab */}
        <TabsContent value="rides" className="space-y-4">
          {activeRides.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <Car className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>Vous n'avez aucun trajet actif</p>
              </CardContent>
            </Card>
          ) : (
            activeRides.map((ride) => {
              const confirmedCount = (ride.bookings || []).filter(b => b.status === "confirmed").length;
              const pendingCount = (ride.bookings || []).filter(b => b.status === "pending").length;

              return (
                <Card key={ride.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <Navigation className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{ride.departureAddress}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{ride.destinationAddress}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{ride.departureDate} à {ride.departureTime}</span>
                          </div>
                          <Badge variant="outline">
                            <Users className="h-3 w-3 mr-1" />
                            {confirmedCount}/{ride.availableSeats} places
                          </Badge>
                        </div>
                      </div>
                      {pendingCount > 0 && (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                          {pendingCount} en attente
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  {ride.wantsCompensation && (
                    <CardContent>
                      <div className="flex items-center gap-2 text-sm bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md p-3">
                        <Euro className="h-4 w-4 text-amber-600" />
                        <span className="font-medium">Participation demandée:</span>
                        <span>{ride.estimatedCost || "À convenir"}</span>
                        <span className="text-muted-foreground">({ride.paymentMethod})</span>
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* Pending Bookings Tab */}
        <TabsContent value="bookings" className="space-y-4">
          {pendingBookings.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>Aucune réservation en attente</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Demandes de réservation</CardTitle>
                <CardDescription>
                  Acceptez ou refusez les passagers pour vos trajets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Passager</TableHead>
                      <TableHead>Trajet</TableHead>
                      <TableHead>Départ passager</TableHead>
                      <TableHead>Date demande</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingBookings.map((booking) => {
                      const passenger = booking.passenger;
                      if (!passenger) return null;

                      return (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarFallback>
                                  {getInitials(passenger.firstName, passenger.lastName)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">
                                  {passenger.firstName} {passenger.lastName}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {passenger.email}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="max-w-xs truncate">
                              {booking.ride.departureAddress}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            <div className="max-w-xs truncate">
                              {passenger.departureAddress}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(booking.createdAt).toLocaleDateString('fr-FR')}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => onAcceptBooking(booking.id)}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Accepter
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => onRejectBooking(booking.id)}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Refuser
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Confirmed Passengers Tab */}
        <TabsContent value="confirmed" className="space-y-4">
          {confirmedBookings.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>Aucun passager confirmé</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Passagers confirmés</CardTitle>
                <CardDescription>
                  Liste de tous vos passagers pour vos trajets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Passager</TableHead>
                      <TableHead>Trajet</TableHead>
                      <TableHead>Départ passager</TableHead>
                      <TableHead>Date & heure</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {confirmedBookings.map((booking) => {
                      const passenger = booking.passenger;
                      if (!passenger) return null;

                      return (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarFallback>
                                  {getInitials(passenger.firstName, passenger.lastName)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">
                                  {passenger.firstName} {passenger.lastName}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {passenger.email}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="max-w-xs truncate">
                              {booking.ride.departureAddress}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            <div className="max-w-xs truncate">
                              {passenger.departureAddress}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {booking.ride.departureDate} {booking.ride.departureTime}
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(booking.status)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
