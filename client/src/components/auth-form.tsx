import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const companyTypes = [
  { value: "club", label: "Club sportif" },
  { value: "pme", label: "PME" },
  { value: "grande", label: "Grande entreprise" },
];

const plans = [
  { value: "decouverte", label: "Découverte (Gratuit)" },
  { value: "essentiel", label: "Essentiel (25,99€/mois)" },
  { value: "pro", label: "Pro (Sur devis)" },
  { value: "premium", label: "Premium (Sur devis)" },
];

export function AuthForm() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <Tabs defaultValue="login" className="w-full">
        <CardHeader>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" data-testid="tab-login">Connexion</TabsTrigger>
            <TabsTrigger value="register" data-testid="tab-register">Inscription</TabsTrigger>
          </TabsList>
        </CardHeader>

        <TabsContent value="login">
          <CardContent className="space-y-4">
            <CardTitle>Bienvenue sur TEAMMOVE</CardTitle>
            <CardDescription>
              Connectez-vous à votre compte entreprise
            </CardDescription>
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                placeholder="entreprise@example.com"
                data-testid="input-login-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Mot de passe</Label>
              <Input
                id="login-password"
                type="password"
                data-testid="input-login-password"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" data-testid="button-login-submit">
              Se connecter
            </Button>
            <Button variant="ghost" className="w-full text-sm">
              Mot de passe oublié ?
            </Button>
          </CardFooter>
        </TabsContent>

        <TabsContent value="register">
          <CardContent className="space-y-4">
            <CardTitle>Créer un compte</CardTitle>
            <CardDescription>
              Commencez à organiser vos événements
            </CardDescription>
            
            <div className="space-y-2">
              <Label htmlFor="company-type">Type d'entreprise</Label>
              <Select>
                <SelectTrigger id="company-type" data-testid="select-company-type">
                  <SelectValue placeholder="Sélectionnez" />
                </SelectTrigger>
                <SelectContent>
                  {companyTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan">Plan d'abonnement</Label>
              <Select>
                <SelectTrigger id="plan" data-testid="select-plan">
                  <SelectValue placeholder="Choisissez un plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.value} value={plan.value}>
                      {plan.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="company-name">Nom de l'entreprise</Label>
              <Input
                id="company-name"
                placeholder="Mon Entreprise"
                data-testid="input-company-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                type="email"
                placeholder="contact@entreprise.com"
                data-testid="input-register-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+33 6 12 34 56 78"
                data-testid="input-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-password">Mot de passe</Label>
              <Input
                id="register-password"
                type="password"
                data-testid="input-register-password"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="terms"
                checked={acceptedTerms}
                onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                data-testid="checkbox-terms"
              />
              <Label htmlFor="terms" className="text-sm">
                J'accepte les conditions générales d'utilisation
              </Label>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              disabled={!acceptedTerms}
              data-testid="button-register-submit"
            >
              Créer mon compte
            </Button>
          </CardFooter>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
