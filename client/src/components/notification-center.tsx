import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Bell } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const notifications = [
  {
    id: 1,
    type: "new_driver",
    message: "Nouveau conducteur disponible pour votre événement 'Séminaire 2025'",
    time: "Il y a 5 min",
    unread: true,
  },
  {
    id: 2,
    type: "booking",
    message: "Marie L. a réservé une place dans votre trajet",
    time: "Il y a 15 min",
    unread: true,
  },
  {
    id: 3,
    type: "event",
    message: "Rappel: Séminaire annuel demain à 09:00",
    time: "Il y a 1h",
    unread: false,
  },
];

export function NotificationCenter() {
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          <Button variant="ghost" size="sm" data-testid="button-mark-all-read">
            Tout marquer comme lu
          </Button>
        </div>
        <ScrollArea className="h-[300px]">
          <div className="divide-y">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 hover-elevate ${
                  notification.unread ? "bg-muted/50" : ""
                }`}
                data-testid={`notification-${notification.id}`}
              >
                <p className="text-sm">{notification.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {notification.time}
                </p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
