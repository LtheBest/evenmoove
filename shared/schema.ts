import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Entreprises
export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone"),
  companyType: text("company_type").notNull(), // club, pme, grande
  plan: text("plan").notNull().default("decouverte"), // decouverte, essentiel, pro, premium
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  logo: text("logo"),
  theme: text("theme").default("light"),
  eventsCreated: integer("events_created").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
  eventsCreated: true,
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

// Événements
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(), // ponctuel, recurrent
  date: timestamp("date").notNull(),
  time: text("time").notNull(),
  duration: integer("duration"), // en minutes
  location: text("location").notNull(),
  publicLink: text("public_link").notNull().unique(),
  qrCode: text("qr_code"),
  participantEmails: text("participant_emails").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  publicLink: true,
  qrCode: true,
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

// Participants
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(), // driver, passenger
  departureAddress: text("departure_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
  createdAt: true,
});

export type Participant = typeof participants.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;

// Trajets (conducteurs)
export const rides = pgTable("rides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: varchar("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  departureAddress: text("departure_address").notNull(),
  destinationAddress: text("destination_address").notNull(), // Destination du trajet
  departureDate: text("departure_date").notNull(), // Date de départ
  departureTime: text("departure_time").notNull(),
  availableSeats: integer("available_seats").notNull(),
  wantsCompensation: boolean("wants_compensation").default(false),
  paymentMethod: text("payment_method"), // lydia, paylib, especes, autre
  estimatedCost: text("estimated_cost"), // Coût estimé du trajet
  status: text("status").default("active"), // active, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  createdAt: true,
});

export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;

// Réservations
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rideId: varchar("ride_id").notNull().references(() => rides.id, { onDelete: "cascade" }),
  passengerId: varchar("passenger_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  status: text("status").default("pending"), // pending, confirmed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
});

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

// Demandes de passagers sans conducteur
export const passengerRequests = pgTable("passenger_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  participantId: varchar("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  departureAddress: text("departure_address").notNull(),
  notified: boolean("notified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPassengerRequestSchema = createInsertSchema(passengerRequests).omit({
  id: true,
  createdAt: true,
});

export type PassengerRequest = typeof passengerRequests.$inferSelect;
export type InsertPassengerRequest = z.infer<typeof insertPassengerRequestSchema>;

// Messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull(),
  senderType: text("sender_type").notNull(), // company, participant
  receiverId: varchar("receiver_id").notNull(),
  receiverType: text("receiver_type").notNull(),
  content: text("content").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Véhicules d'entreprise
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Nom/identification du véhicule
  type: text("type").notNull(), // voiture, minibus, bus
  registration: text("registration"), // Immatriculation
  capacity: integer("capacity").notNull(),
  status: text("status").default("available"), // available, in_use, maintenance
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  createdAt: true,
});

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

// Véhicules affectés aux événements
export const eventVehicles = pgTable("event_vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  assignedDriverId: varchar("assigned_driver_id").references(() => participants.id, { onDelete: "set null" }),
  departureAddress: text("departure_address"), // Si différent de l'entreprise
  availableSeats: integer("available_seats").notNull(),
  isFree: boolean("is_free").default(true), // Gratuit ou payant
  cost: text("cost"), // Coût si payant
  status: text("status").default("available"), // available, full, departed
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEventVehicleSchema = createInsertSchema(eventVehicles).omit({
  id: true,
  createdAt: true,
});

export type EventVehicle = typeof eventVehicles.$inferSelect;
export type InsertEventVehicle = z.infer<typeof insertEventVehicleSchema>;

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recipientId: varchar("recipient_id").notNull(),
  recipientType: text("recipient_type").notNull(), // company, participant
  type: text("type").notNull(), // new_driver, booking, event_reminder, etc.
  message: text("message").notNull(),
  read: boolean("read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

// Plan limits
export const PLAN_LIMITS = {
  decouverte: { eventsPerYear: 2, maxParticipants: 20, hasVehicles: false },
  essentiel: { eventsPerYear: 10, maxParticipants: 500, hasVehicles: false },
  pro: { eventsPerYear: Infinity, maxParticipants: 5000, hasVehicles: true },
  premium: { eventsPerYear: Infinity, maxParticipants: Infinity, hasVehicles: true },
} as const;
