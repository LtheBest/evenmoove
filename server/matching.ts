import { storage } from "./storage";
import type { Participant, Ride, PassengerRequest } from "@shared/schema";

interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Extract coordinates from address string (stored from API Adresse)
 * Format: "Address Label [lat,lng]"
 */
function extractCoordinates(address: string): Coordinates | null {
  const match = address.match(/\[(-?\d+\.?\d*),(-?\d+\.?\d*)\]$/);
  if (match) {
    return {
      lat: parseFloat(match[1]),
      lng: parseFloat(match[2]),
    };
  }
  return null;
}

/**
 * Store coordinates with address for future matching
 */
export function formatAddressWithCoordinates(
  label: string,
  coordinates: [number, number]
): string {
  return `${label} [${coordinates[1]},${coordinates[0]}]`;
}

export interface MatchResult {
  rideId: string;
  driverName: string;
  departureAddress: string;
  distance: number;
  availableSeats: number;
  wantsCompensation: boolean;
  paymentMethod?: string;
  estimatedCost?: string;
}

/**
 * Find matching rides for a passenger based on proximity
 * @param passengerAddress - Passenger's departure address with coordinates
 * @param eventId - Event ID to search rides for
 * @param maxDistance - Maximum distance in kilometers (default: 5km)
 */
export async function findMatchingRides(
  passengerAddress: string,
  eventId: string,
  maxDistance: number = 5
): Promise<MatchResult[]> {
  const passengerCoords = extractCoordinates(passengerAddress);
  if (!passengerCoords) {
    return [];
  }

  // Get all active rides for this event
  const rides = await storage.getRidesByEvent(eventId);
  const activeRides = rides.filter(r => r.status === "active");

  const matches: MatchResult[] = [];

  for (const ride of activeRides) {
    const rideCoords = extractCoordinates(ride.departureAddress);
    if (!rideCoords) continue;

    const distance = calculateDistance(passengerCoords, rideCoords);
    
    // Only include rides within max distance
    if (distance <= maxDistance) {
      // Get driver information
      const driver = await storage.getParticipant(ride.participantId);
      if (!driver) continue;

      // Check available seats
      const bookings = await storage.getBookingsByRide(ride.id);
      const confirmedBookings = bookings.filter(b => b.status === "confirmed");
      const availableSeats = ride.availableSeats - confirmedBookings.length;

      if (availableSeats > 0) {
        matches.push({
          rideId: ride.id,
          driverName: `${driver.firstName} ${driver.lastName}`,
          departureAddress: ride.departureAddress,
          distance: Math.round(distance * 10) / 10, // Round to 1 decimal
          availableSeats,
          wantsCompensation: ride.wantsCompensation,
          paymentMethod: ride.paymentMethod || undefined,
          estimatedCost: ride.estimatedCost || undefined,
        });
      }
    }
  }

  // Sort by distance (closest first)
  matches.sort((a, b) => a.distance - b.distance);

  return matches;
}

/**
 * Notify passengers when a new driver becomes available in their zone
 */
export async function notifyMatchingPassengers(
  rideId: string,
  eventId: string
): Promise<void> {
  const ride = await storage.getRide(rideId);
  if (!ride) return;

  const rideCoords = extractCoordinates(ride.departureAddress);
  if (!rideCoords) return;

  // Get all unnotified passenger requests for this event
  const passengerRequests = await storage.getPassengerRequestsByEvent(eventId);
  const unnotified = passengerRequests.filter(pr => !pr.notified);

  for (const request of unnotified) {
    const passengerCoords = extractCoordinates(request.departureAddress);
    if (!passengerCoords) continue;

    const distance = calculateDistance(rideCoords, passengerCoords);
    
    // Notify passengers within 5km
    if (distance <= 5) {
      await storage.createNotification({
        recipientId: request.participantId,
        recipientType: "participant",
        type: "new_driver",
        message: `Un conducteur est maintenant disponible à ${Math.round(distance * 10) / 10}km de vous !`,
        metadata: { rideId: ride.id, distance },
      });

      await storage.updatePassengerRequest(request.id, { notified: true });
    }
  }
}

/**
 * Get passenger statistics for a zone
 */
export async function getZoneStatistics(
  eventId: string,
  centerAddress: string,
  radius: number = 10
): Promise<{
  totalPassengers: number;
  waitingPassengers: number;
  availableDrivers: number;
  totalSeatsAvailable: number;
}> {
  const centerCoords = extractCoordinates(centerAddress);
  if (!centerCoords) {
    return {
      totalPassengers: 0,
      waitingPassengers: 0,
      availableDrivers: 0,
      totalSeatsAvailable: 0,
    };
  }

  const participants = await storage.getParticipantsByEvent(eventId);
  const passengers = participants.filter(p => p.role === "passenger");
  
  const passengerRequests = await storage.getPassengerRequestsByEvent(eventId);
  const rides = await storage.getRidesByEvent(eventId);
  const activeRides = rides.filter(r => r.status === "active");

  let totalPassengers = 0;
  let waitingPassengers = 0;
  let availableDrivers = 0;
  let totalSeatsAvailable = 0;

  // Count passengers in zone
  for (const passenger of passengers) {
    if (!passenger.departureAddress) continue;
    const passengerCoords = extractCoordinates(passenger.departureAddress);
    if (!passengerCoords) continue;

    const distance = calculateDistance(centerCoords, passengerCoords);
    if (distance <= radius) {
      totalPassengers++;
      
      // Check if passenger has no confirmed booking
      const hasBooking = await hasConfirmedBooking(passenger.id);
      if (!hasBooking) {
        waitingPassengers++;
      }
    }
  }

  // Count drivers and available seats in zone
  for (const ride of activeRides) {
    const rideCoords = extractCoordinates(ride.departureAddress);
    if (!rideCoords) continue;

    const distance = calculateDistance(centerCoords, rideCoords);
    if (distance <= radius) {
      const bookings = await storage.getBookingsByRide(ride.id);
      const confirmedBookings = bookings.filter(b => b.status === "confirmed");
      const availableSeats = ride.availableSeats - confirmedBookings.length;

      if (availableSeats > 0) {
        availableDrivers++;
        totalSeatsAvailable += availableSeats;
      }
    }
  }

  return {
    totalPassengers,
    waitingPassengers,
    availableDrivers,
    totalSeatsAvailable,
  };
}

async function hasConfirmedBooking(passengerId: string): Promise<boolean> {
  // This would need a more efficient query in production
  const participant = await storage.getParticipant(passengerId);
  if (!participant) return false;

  const rides = await storage.getRidesByEvent(participant.eventId);
  
  for (const ride of rides) {
    const bookings = await storage.getBookingsByRide(ride.id);
    const hasConfirmed = bookings.some(
      b => b.passengerId === passengerId && b.status === "confirmed"
    );
    if (hasConfirmed) return true;
  }

  return false;
}
