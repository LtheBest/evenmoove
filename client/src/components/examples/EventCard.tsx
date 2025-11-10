import { EventCard } from '../event-card'

export default function EventCardExample() {
  return (
    <div className="p-6 max-w-md">
      <EventCard
        title="Séminaire annuel 2025"
        type="ponctuel"
        date="15 mars 2025"
        time="09:00"
        location="Centre de Conférences, Paris"
        participants={45}
        drivers={8}
        availableSeats={12}
      />
    </div>
  )
}
