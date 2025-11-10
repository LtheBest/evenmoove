import { 
  companies, events, participants, rides, bookings, passengerRequests, 
  messages, vehicles, eventVehicles, notifications,
  type Company, type InsertCompany,
  type Event, type InsertEvent,
  type Participant, type InsertParticipant,
  type Ride, type InsertRide,
  type Booking, type InsertBooking,
  type PassengerRequest, type InsertPassengerRequest,
  type Message, type InsertMessage,
  type Vehicle, type InsertVehicle,
  type EventVehicle, type InsertEventVehicle,
  type Notification, type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Companies
  getCompany(id: string): Promise<Company | undefined>;
  getCompanyByEmail(email: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, data: Partial<Company>): Promise<Company>;
  
  // Events
  getEvent(id: string): Promise<Event | undefined>;
  getEventsByCompany(companyId: string): Promise<Event[]>;
  getEventByPublicLink(link: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, data: Partial<Event>): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  
  // Participants
  getParticipant(id: string): Promise<Participant | undefined>;
  getParticipantsByEvent(eventId: string): Promise<Participant[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  
  // Rides
  getRide(id: string): Promise<Ride | undefined>;
  getRidesByEvent(eventId: string): Promise<Ride[]>;
  createRide(ride: InsertRide): Promise<Ride>;
  updateRide(id: string, data: Partial<Ride>): Promise<Ride>;
  
  // Bookings
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByRide(rideId: string): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, data: Partial<Booking>): Promise<Booking>;
  
  // Passenger Requests
  getPassengerRequestsByEvent(eventId: string): Promise<PassengerRequest[]>;
  createPassengerRequest(request: InsertPassengerRequest): Promise<PassengerRequest>;
  updatePassengerRequest(id: string, data: Partial<PassengerRequest>): Promise<PassengerRequest>;
  
  // Messages
  getMessagesByEvent(eventId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Vehicles
  getVehiclesByCompany(companyId: string): Promise<Vehicle[]>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle>;
  deleteVehicle(id: string): Promise<void>;
  
  // Event Vehicles
  getEventVehiclesByEvent(eventId: string): Promise<EventVehicle[]>;
  createEventVehicle(eventVehicle: InsertEventVehicle): Promise<EventVehicle>;
  updateEventVehicle(id: string, data: Partial<EventVehicle>): Promise<EventVehicle>;
  deleteEventVehicle(id: string): Promise<void>;
  
  // Notifications
  getNotificationsByRecipient(recipientId: string, recipientType: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Companies
  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company || undefined;
  }

  async getCompanyByEmail(email: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.email, email));
    return company || undefined;
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const [company] = await db.insert(companies).values(insertCompany).returning();
    return company;
  }

  async updateCompany(id: string, data: Partial<Company>): Promise<Company> {
    const [company] = await db.update(companies).set(data).where(eq(companies.id, id)).returning();
    return company;
  }

  // Events
  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async getEventsByCompany(companyId: string): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.companyId, companyId)).orderBy(desc(events.date));
  }

  async getEventByPublicLink(link: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.publicLink, link));
    return event || undefined;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
    const [event] = await db.update(events).set(data).where(eq(events.id, id)).returning();
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  // Participants
  async getParticipant(id: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(eq(participants.id, id));
    return participant || undefined;
  }

  async getParticipantsByEvent(eventId: string): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.eventId, eventId));
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const [participant] = await db.insert(participants).values(insertParticipant).returning();
    return participant;
  }

  // Rides
  async getRide(id: string): Promise<Ride | undefined> {
    const [ride] = await db.select().from(rides).where(eq(rides.id, id));
    return ride || undefined;
  }

  async getRidesByEvent(eventId: string): Promise<Ride[]> {
    return await db.select().from(rides).where(eq(rides.eventId, eventId));
  }

  async createRide(insertRide: InsertRide): Promise<Ride> {
    const [ride] = await db.insert(rides).values(insertRide).returning();
    return ride;
  }

  async updateRide(id: string, data: Partial<Ride>): Promise<Ride> {
    const [ride] = await db.update(rides).set(data).where(eq(rides.id, id)).returning();
    return ride;
  }

  // Bookings
  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookingsByRide(rideId: string): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.rideId, rideId));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db.insert(bookings).values(insertBooking).returning();
    return booking;
  }

  async updateBooking(id: string, data: Partial<Booking>): Promise<Booking> {
    const [booking] = await db.update(bookings).set(data).where(eq(bookings.id, id)).returning();
    return booking;
  }

  // Passenger Requests
  async getPassengerRequestsByEvent(eventId: string): Promise<PassengerRequest[]> {
    return await db.select().from(passengerRequests).where(eq(passengerRequests.eventId, eventId));
  }

  async createPassengerRequest(insertRequest: InsertPassengerRequest): Promise<PassengerRequest> {
    const [request] = await db.insert(passengerRequests).values(insertRequest).returning();
    return request;
  }

  async updatePassengerRequest(id: string, data: Partial<PassengerRequest>): Promise<PassengerRequest> {
    const [request] = await db.update(passengerRequests).set(data).where(eq(passengerRequests.id, id)).returning();
    return request;
  }

  // Messages
  async getMessagesByEvent(eventId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.eventId, eventId)).orderBy(desc(messages.createdAt));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  // Vehicles
  async getVehiclesByCompany(companyId: string): Promise<Vehicle[]> {
    return await db.select().from(vehicles).where(eq(vehicles.companyId, companyId));
  }

  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const [vehicle] = await db.insert(vehicles).values(insertVehicle).returning();
    return vehicle;
  }

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    const [vehicle] = await db.update(vehicles).set(data).where(eq(vehicles.id, id)).returning();
    return vehicle;
  }

  async deleteVehicle(id: string): Promise<void> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  // Event Vehicles
  async getEventVehiclesByEvent(eventId: string): Promise<EventVehicle[]> {
    return await db.select().from(eventVehicles).where(eq(eventVehicles.eventId, eventId));
  }

  async createEventVehicle(insertEventVehicle: InsertEventVehicle): Promise<EventVehicle> {
    const [eventVehicle] = await db.insert(eventVehicles).values(insertEventVehicle).returning();
    return eventVehicle;
  }

  async updateEventVehicle(id: string, data: Partial<EventVehicle>): Promise<EventVehicle> {
    const [eventVehicle] = await db.update(eventVehicles).set(data).where(eq(eventVehicles.id, id)).returning();
    return eventVehicle;
  }

  async deleteEventVehicle(id: string): Promise<void> {
    await db.delete(eventVehicles).where(eq(eventVehicles.id, id));
  }

  // Notifications
  async getNotificationsByRecipient(recipientId: string, recipientType: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(and(
        eq(notifications.recipientId, recipientId),
        eq(notifications.recipientType, recipientType)
      ))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }
}

export const storage = new DatabaseStorage();
