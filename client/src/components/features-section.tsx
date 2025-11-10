import { Card } from "@/components/ui/card";
import { Calendar, Bell, Users, Car, MessageSquare, Zap } from "lucide-react";
import eventImage from "@assets/generated_images/Event_management_illustration_25483c75.png";
import notifImage from "@assets/generated_images/Real-time_notifications_illustration_a8166270.png";
import carpoolImage from "@assets/generated_images/Carpooling_matching_illustration_ac53f447.png";

const features = [
  {
    icon: Calendar,
    title: "Gestion d'événements",
    description: "Créez des événements ponctuels ou récurrents avec génération automatique de liens et QR codes.",
    image: eventImage,
  },
  {
    icon: Bell,
    title: "Notifications temps réel",
    description: "Recevez des alertes instantanées pour les nouveaux trajets, réservations et mises à jour.",
    image: notifImage,
  },
  {
    icon: Car,
    title: "Matching intelligent",
    description: "Connectez automatiquement conducteurs et passagers par zone géographique.",
    image: carpoolImage,
  },
];

const additionalFeatures = [
  {
    icon: Users,
    title: "Gestion des participants",
    description: "Invitez et gérez facilement tous les participants de vos événements.",
  },
  {
    icon: MessageSquare,
    title: "Messagerie intégrée",
    description: "Communiquez directement entre conducteurs, passagers et organisateurs.",
  },
  {
    icon: Zap,
    title: "Abonnements flexibles",
    description: "Choisissez le plan adapté à vos besoins, de gratuit à Premium.",
  },
];

export function FeaturesSection() {
  return (
    <div className="py-24 px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tout ce dont vous avez besoin
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Une plateforme complète pour gérer vos événements et le covoiturage
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 mb-12">
          {features.map((feature) => (
            <Card key={feature.title} className="p-6 hover-elevate">
              <div className="mb-4">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="w-full h-48 object-cover rounded-md"
                />
              </div>
              <feature.icon className="h-8 w-8 text-primary mb-3" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {additionalFeatures.map((feature) => (
            <div key={feature.title} className="flex gap-4">
              <div className="flex-shrink-0">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
