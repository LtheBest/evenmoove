import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2 } from "lucide-react";

const vehicles = [
  {
    id: 1,
    type: "Renault Espace",
    capacity: 7,
    driver: "Thomas D.",
    status: "available",
  },
  {
    id: 2,
    type: "Peugeot 5008",
    capacity: 5,
    driver: "Marie L.",
    status: "in_use",
  },
  {
    id: 3,
    type: "Mercedes Vito",
    capacity: 8,
    driver: "Non assigné",
    status: "available",
  },
];

export function VehicleManagement() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Gestion des véhicules</CardTitle>
            <CardDescription>
              Véhicules mis à disposition par l'entreprise
            </CardDescription>
          </div>
          <Button data-testid="button-add-vehicle">
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un véhicule
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Modèle</TableHead>
              <TableHead>Capacité</TableHead>
              <TableHead>Conducteur assigné</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell className="font-medium">{vehicle.type}</TableCell>
                <TableCell>{vehicle.capacity} places</TableCell>
                <TableCell>{vehicle.driver}</TableCell>
                <TableCell>
                  <Badge
                    variant={vehicle.status === "available" ? "secondary" : "default"}
                  >
                    {vehicle.status === "available" ? "Disponible" : "En service"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-edit-vehicle-${vehicle.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-delete-vehicle-${vehicle.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
