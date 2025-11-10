import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Découverte",
    price: "0",
    period: "Gratuit",
    description: "Parfait pour tester la plateforme",
    features: [
      "2 événements par an",
      "Jusqu'à 20 participants",
      "Reporting basique",
      "Support communautaire",
    ],
    cta: "Commencer",
    highlighted: false,
  },
  {
    name: "Essentiel",
    price: "25,99",
    period: "par mois",
    description: "Idéal pour les PME",
    features: [
      "10 événements par an",
      "Jusqu'à 500 participants",
      "Notifications temps réel",
      "Support standard",
      "Emails automatiques",
    ],
    cta: "Démarrer l'essai",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "Sur devis",
    period: "",
    description: "Pour les grandes entreprises",
    features: [
      "Événements illimités",
      "Jusqu'à 5 000 participants",
      "Gestion des véhicules",
      "Logo personnalisé",
      "CRM intégré",
      "Statistiques avancées",
    ],
    cta: "Nous contacter",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "Sur devis",
    period: "",
    description: "Solution sur-mesure",
    features: [
      "Événements illimités",
      "10 000+ participants",
      "Marque blanche",
      "Intégrations API",
      "Support dédié 24/7",
      "Formation personnalisée",
    ],
    cta: "Nous contacter",
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <div className="py-24 px-6 lg:px-8 bg-muted/30">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tarifs adaptés à vos besoins
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Choisissez le plan qui correspond à la taille de votre entreprise
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`p-6 flex flex-col ${
                plan.highlighted ? "border-primary border-2" : ""
              }`}
            >
              {plan.highlighted && (
                <Badge className="w-fit mb-4">Recommandé</Badge>
              )}
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  {plan.price !== "Sur devis" ? (
                    <>
                      <span className="text-4xl font-bold">{plan.price}€</span>
                      {plan.period && (
                        <span className="text-muted-foreground">/{plan.period}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-2xl font-bold">{plan.price}</span>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-6 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={plan.highlighted ? "default" : "outline"}
                data-testid={`button-plan-${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
