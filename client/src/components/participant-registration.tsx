import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Building2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export function ParticipantRegistration() {
  const [role, setRole] = useState<"driver" | "passenger">("passenger");
  const [wantsCompensation, setWantsCompensation] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-6">
      <div className="mx-auto max-w-2xl">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">TechCorp France</span>
            </div>
            <CardTitle className="text-2xl">Séminaire annuel 2025</CardTitle>
            <CardDescription className="space-y-2 mt-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Vendredi 15 mars 2025 à 09:00</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>Centre de Conférences, 123 Rue de la République, Paris</span>
              </div>
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inscription à l'événement</CardTitle>
            <CardDescription>
              Remplissez vos informations pour participer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-name">Prénom</Label>
                <Input id="first-name" placeholder="Jean" data-testid="input-first-name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Nom</Label>
                <Input id="last-name" placeholder="Dupont" data-testid="input-last-name" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="participant-email">Email</Label>
              <Input
                id="participant-email"
                type="email"
                placeholder="jean.dupont@example.com"
                data-testid="input-participant-email"
              />
            </div>

            <div className="space-y-3">
              <Label>Vous êtes</Label>
              <RadioGroup value={role} onValueChange={(v) => setRole(v as "driver" | "passenger")}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="passenger" id="passenger" data-testid="radio-passenger" />
                  <Label htmlFor="passenger" className="font-normal cursor-pointer">
                    Passager - Je cherche un covoiturage
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="driver" id="driver" data-testid="radio-driver" />
                  <Label htmlFor="driver" className="font-normal cursor-pointer">
                    Conducteur - Je propose un trajet
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {role === "passenger" && (
              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-lg">Informations passager</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <AddressAutocomplete
                    label="Adresse de départ"
                    value={departureAddress}
                    onChange={setDepartureAddress}
                    placeholder="Commencez à taper votre adresse..."
                    required
                  />
                  <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      Nous vous mettrons en relation avec les conducteurs disponibles dans votre zone
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {role === "driver" && (
              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-lg">Informations du trajet</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <AddressAutocomplete
                    label="Adresse de départ"
                    value={departureAddress}
                    onChange={setDepartureAddress}
                    placeholder="Votre adresse de départ..."
                    required
                  />

                  <AddressAutocomplete
                    label="Adresse de destination"
                    value={destinationAddress}
                    onChange={setDestinationAddress}
                    placeholder="Par défaut : lieu de l'événement"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="departure-date">Date de départ</Label>
                      <Input
                        id="departure-date"
                        type="date"
                        data-testid="input-departure-date"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="departure-time">Heure de départ</Label>
                      <Input
                        id="departure-time"
                        type="time"
                        data-testid="input-departure-time"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="available-seats">Places disponibles</Label>
                    <Input
                      id="available-seats"
                      type="number"
                      min="1"
                      max="8"
                      placeholder="3"
                      data-testid="input-available-seats"
                      required
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="compensation"
                      checked={wantsCompensation}
                      onCheckedChange={(checked) => setWantsCompensation(checked as boolean)}
                      data-testid="checkbox-compensation"
                    />
                    <Label htmlFor="compensation" className="font-normal cursor-pointer">
                      Je souhaite une participation aux frais (paiement direct entre participants)
                    </Label>
                  </div>

                  {wantsCompensation && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="payment-method">Moyen de paiement préféré</Label>
                        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                          <SelectTrigger id="payment-method">
                            <SelectValue placeholder="Sélectionnez un moyen de paiement" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lydia">Lydia</SelectItem>
                            <SelectItem value="paylib">Paylib</SelectItem>
                            <SelectItem value="especes">Espèces</SelectItem>
                            <SelectItem value="virement">Virement bancaire</SelectItem>
                            <SelectItem value="autre">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="estimated-cost">Coût estimé (optionnel)</Label>
                        <Input
                          id="estimated-cost"
                          type="text"
                          placeholder="Ex: 10€ par personne"
                          value={estimatedCost}
                          onChange={(e) => setEstimatedCost(e.target.value)}
                        />
                      </div>

                      <div className="p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md">
                        <p className="text-sm text-amber-900 dark:text-amber-100">
                          Vous pourrez vous arranger directement avec vos passagers selon le moyen de paiement choisi
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Button className="w-full" data-testid="button-register-participant">
              Confirmer mon inscription
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
