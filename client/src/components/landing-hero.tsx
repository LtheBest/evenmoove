import { Button } from "@/components/ui/button";
import { Calendar, Users, Car } from "lucide-react";
import heroImage from "@assets/generated_images/Hero_carpooling_professionals_image_a862c4d5.png";

export function LandingHero() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Professionnels en covoiturage"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50" />
      </div>

      <div className="relative px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Simplifiez vos événements et le covoiturage
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-200">
            TEAMMOVE facilite l'organisation d'événements d'entreprise et connecte conducteurs et passagers en temps réel. Une solution complète pour vos déplacements professionnels.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Button size="lg" data-testid="button-start-free">
              Démarrer gratuitement
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="backdrop-blur-sm bg-white/10 border-white/20 text-white hover:bg-white/20"
              data-testid="button-demo"
            >
              Voir la démo
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center text-white">
              <Calendar className="h-8 w-8 mb-3" />
              <div className="text-2xl font-bold">Événements</div>
              <div className="text-sm text-gray-300">Gestion simplifiée</div>
            </div>
            <div className="flex flex-col items-center text-white">
              <Users className="h-8 w-8 mb-3" />
              <div className="text-2xl font-bold">Participants</div>
              <div className="text-sm text-gray-300">Collaboration fluide</div>
            </div>
            <div className="flex flex-col items-center text-white">
              <Car className="h-8 w-8 mb-3" />
              <div className="text-2xl font-bold">Covoiturage</div>
              <div className="text-sm text-gray-300">Matching automatique</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
