import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit, Car, Bus, Users } from "lucide-react";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { Checkbox } from "@/components/ui/checkbox";

interface Vehicle {
  id: string;
  name: string;
  type: string;
  registration?: string;
  capacity: number;
}

interface EventVehicle {
  id: string;
  vehicleId: string;
  vehicle?: Vehicle;
  assignedDriverId?: string;
  departureAddress?: string;
  availableSeats: number;
  isFree: boolean;
  cost?: string;
  status: string;
}

interface EventVehicleManagerProps {
  eventId: string;
  companyVehicles: Vehicle[];
  eventVehicles: EventVehicle[];
  onAddVehicle: (vehicle: any) => void;
  onRemoveVehicle: (id: string) => void;
}

export function EventVehicleManager({
  eventId,
  companyVehicles,
  eventVehicles,
  onAddVehicle,
  onRemoveVehicle,
}: EventVehicleManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [departureAddress, setDepartureAddress] = useState("");
  const [availableSeats, setAvailableSeats] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [cost, setCost] = useState("");

  const handleAddVehicle = () => {
    if (!selectedVehicle) return;

    const vehicle = companyVehicles.find(v => v.id === selectedVehicle);
    if (!vehicle) return;

    onAddVehicle({
      eventId,
      vehicleId: selectedVehicle,
      departureAddress: departureAddress || undefined,
      availableSeats: parseInt(availableSeats) || vehicle.capacity,
      isFree,
      cost: isFree ? undefined : cost,
      status: "available",
    });

    // Reset form
    setSelectedVehicle("");
    setDepartureAddress("");
    setAvailableSeats("");
    setIsFree(true);
    setCost("");
    setIsDialogOpen(false);
  };

  const availableVehicles = companyVehicles.filter(
    v => !eventVehicles.some(ev => ev.vehicleId === v.id)
  );

  const getVehicleIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'bus':
      case 'minibus':
        return <Bus className="h-4 w-4" />;
      default:
        return <Car className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      available: "default",
      full: "secondary",
      departed: "destructive",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Véhicules mis à disposition</CardTitle>
            <CardDescription>
              Gérez les véhicules de l'entreprise pour cet événement
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={availableVehicles.length === 0}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un véhicule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Ajouter un véhicule à l'événement</DialogTitle>
                <DialogDescription>
                  Configurez les paramètres du véhicule pour cet événement
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle-select">Véhicule</Label>
                  <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                    <SelectTrigger id="vehicle-select">
                      <SelectValue placeholder="Sélectionnez un véhicule" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableVehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          <div className="flex items-center gap-2">
                            {getVehicleIcon(vehicle.type)}
                            <span>{vehicle.name}</span>
                            <span className="text-muted-foreground">
                              ({vehicle.capacity} places)
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <AddressAutocomplete
                  label="Adresse de départ (optionnelle)"
                  value={departureAddress}
                  onChange={setDepartureAddress}
                  placeholder="Si différent du siège de l'entreprise..."
                />

                <div className="space-y-2">
                  <Label htmlFor="available-seats">Places disponibles</Label>
                  <Input
                    id="available-seats"
                    type="number"
                    min="1"
                    value={availableSeats}
                    onChange={(e) => setAvailableSeats(e.target.value)}
                    placeholder={
                      selectedVehicle
                        ? `Par défaut: ${companyVehicles.find(v => v.id === selectedVehicle)?.capacity || 0}`
                        : "Nombre de places"
                    }
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is-free"
                    checked={isFree}
                    onCheckedChange={(checked) => setIsFree(checked as boolean)}
                  />
                  <Label htmlFor="is-free" className="font-normal cursor-pointer">
                    Trajet gratuit pour les participants
                  </Label>
                </div>

                {!isFree && (
                  <div className="space-y-2">
                    <Label htmlFor="cost">Coût par participant</Label>
                    <Input
                      id="cost"
                      type="text"
                      placeholder="Ex: 15€"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                    />
                  </div>
                )}

                <Button onClick={handleAddVehicle} className="w-full">
                  Ajouter le véhicule
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {eventVehicles.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Car className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>Aucun véhicule ajouté à cet événement</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Véhicule</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Places</TableHead>
                <TableHead>Départ</TableHead>
                <TableHead>Coût</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eventVehicles.map((eventVehicle) => {
                const vehicle = companyVehicles.find(v => v.id === eventVehicle.vehicleId);
                if (!vehicle) return null;

                return (
                  <TableRow key={eventVehicle.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getVehicleIcon(vehicle.type)}
                        {vehicle.name}
                      </div>
                    </TableCell>
                    <TableCell>{vehicle.type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {eventVehicle.availableSeats}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {eventVehicle.departureAddress || "Siège de l'entreprise"}
                    </TableCell>
                    <TableCell>
                      {eventVehicle.isFree ? (
                        <Badge variant="outline">Gratuit</Badge>
                      ) : (
                        <span>{eventVehicle.cost}</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(eventVehicle.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemoveVehicle(eventVehicle.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
