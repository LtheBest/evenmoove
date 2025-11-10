import { Button } from "@/components/ui/button";
import { LandingHero } from "@/components/landing-hero";
import { FeaturesSection } from "@/components/features-section";
import { PricingSection } from "@/components/pricing-section";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
              TM
            </div>
            <span className="text-xl font-bold">TEAMMOVE</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild data-testid="button-nav-login">
              <Link href="/auth/login">Connexion</Link>
            </Button>
            <Button asChild data-testid="button-nav-signup">
              <Link href="/auth/register">S'inscrire</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        <LandingHero />
        <FeaturesSection />
        <PricingSection />

        <div className="bg-primary text-primary-foreground py-16 px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold mb-4">
              Prêt à simplifier vos événements ?
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Rejoignez les entreprises qui font confiance à TEAMMOVE
            </p>
            <Button size="lg" variant="secondary" asChild data-testid="button-cta-start">
              <Link href="/auth/register">Commencer gratuitement</Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="border-t py-8 px-6">
        <div className="mx-auto max-w-7xl text-center text-sm text-muted-foreground">
          <p>© 2025 TEAMMOVE. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
