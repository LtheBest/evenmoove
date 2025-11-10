import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CreateEventDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    type: "ponctuel",
    date: "",
    time: "",
    location: "",
    participantEmails: "",
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const emails = data.participantEmails
        .split(",")
        .map((e) => e.trim())
        .filter((e) => e);

      const res = await apiRequest("POST", "/api/events", {
        name: data.name,
        type: data.type,
        date: new Date(data.date).toISOString(),
        time: data.time,
        location: data.location,
        participantEmails: emails.length > 0 ? emails : null,
      });

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Événement créé",
        description: "Les invitations ont été envoyées aux participants",
      });
      setOpen(false);
      setFormData({
        name: "",
        type: "ponctuel",
        date: "",
        time: "",
        location: "",
        participantEmails: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEventMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-event">
          <Plus className="mr-2 h-4 w-4" />
          Créer un événement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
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
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="input-event-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="event-type">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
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
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  data-testid="input-event-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-time">Heure</Label>
                <Input
                  id="event-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                  data-testid="input-event-time"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="event-location">Adresse</Label>
              <Input
                id="event-location"
                placeholder="123 Rue de la République, Paris"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
                data-testid="input-event-location"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="participant-emails">Emails des participants</Label>
              <Textarea
                id="participant-emails"
                placeholder="participant1@example.com, participant2@example.com"
                className="min-h-[80px]"
                value={formData.participantEmails}
                onChange={(e) => setFormData({ ...formData, participantEmails: e.target.value })}
                data-testid="input-participant-emails"
              />
              <p className="text-xs text-muted-foreground">
                Séparez les emails par des virgules
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              data-testid="button-cancel-event"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={createEventMutation.isPending}
              data-testid="button-save-event"
            >
              {createEventMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Créer et envoyer les invitations
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
