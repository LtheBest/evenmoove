import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

export function CreateEventDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-event">
          <Plus className="mr-2 h-4 w-4" />
          Créer un événement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Nouvel événement</DialogTitle>
          <DialogDescription>
            Créez un événement et invitez vos participants
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="event-name">Nom de l'événement</Label>
            <Input
              id="event-name"
              placeholder="Séminaire annuel 2025"
              data-testid="input-event-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-type">Type</Label>
            <Select>
              <SelectTrigger id="event-type" data-testid="select-event-type">
                <SelectValue placeholder="Sélectionnez" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ponctuel">Ponctuel</SelectItem>
                <SelectItem value="recurrent">Récurrent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event-date">Date</Label>
              <Input
                id="event-date"
                type="date"
                data-testid="input-event-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-time">Heure</Label>
              <Input
                id="event-time"
                type="time"
                data-testid="input-event-time"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-location">Adresse</Label>
            <Input
              id="event-location"
              placeholder="123 Rue de la République, Paris"
              data-testid="input-event-location"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="participant-emails">Emails des participants</Label>
            <Textarea
              id="participant-emails"
              placeholder="participant1@example.com, participant2@example.com"
              className="min-h-[80px]"
              data-testid="input-participant-emails"
            />
            <p className="text-xs text-muted-foreground">
              Séparez les emails par des virgules
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} data-testid="button-cancel-event">
            Annuler
          </Button>
          <Button onClick={() => {
            console.log("Event created");
            setOpen(false);
          }} data-testid="button-save-event">
            Créer et envoyer les invitations
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
