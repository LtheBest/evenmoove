import { AuthForm } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft } from "lucide-react";

export default function Auth() {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="w-full border-b bg-background">
        <div className="container flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild data-testid="button-back-home">
              <a href="/">
                <ArrowLeft className="h-5 w-5" />
              </a>
            </Button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
                TM
              </div>
              <span className="text-xl font-bold">TEAMMOVE</span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex items-center justify-center py-12 px-6">
        <AuthForm />
      </main>
    </div>
  );
}
