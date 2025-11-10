import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import Stripe from "stripe";
import QRCode from "qrcode";
import { storage } from "./storage";
import { hashPassword, verifyPassword, generateToken, requireAuth, checkPlanLimit } from "./auth";
import { insertCompanySchema, insertEventSchema, insertParticipantSchema, insertRideSchema, insertBookingSchema, insertPassengerRequestSchema, insertVehicleSchema, PLAN_LIMITS } from "@shared/schema";
import { nanoid } from "nanoid";
import sgMail from "@sendgrid/mail";

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
});

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Map pour stocker les connexions WebSocket par companyId
const wsConnections = new Map<string, Set<WebSocket>>();

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ===== AUTHENTIFICATION =====
  
  // Inscription entreprise
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertCompanySchema.parse(req.body);
      
      // Vérifier si l'email existe déjà
      const existingCompany = await storage.getCompanyByEmail(data.email);
      if (existingCompany) {
        return res.status(400).json({ error: "Cet email est déjà utilisé" });
      }

      // Hasher le mot de passe
      const hashedPassword = await hashPassword(data.password);
      
      // Créer l'entreprise
      const company = await storage.createCompany({
        ...data,
        password: hashedPassword,
      });

      // Créer un customer Stripe si plan payant
      if (data.plan !== "decouverte") {
        const customer = await stripe.customers.create({
          email: company.email,
          name: company.name,
        });
        
        await storage.updateCompany(company.id, {
          stripeCustomerId: customer.id,
        });
      }

      // Générer un token JWT
      const token = generateToken({
        companyId: company.id,
        email: company.email,
      });

      const { password: _, ...companyWithoutPassword } = company;
      res.json({ company: companyWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Connexion entreprise
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const company = await storage.getCompanyByEmail(email);
      if (!company) {
        return res.status(401).json({ error: "Email ou mot de passe incorrect" });
      }

      const validPassword = await verifyPassword(password, company.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Email ou mot de passe incorrect" });
      }

      const token = generateToken({
        companyId: company.id,
        email: company.email,
      });

      const { password: _, ...companyWithoutPassword } = company;
      res.json({ company: companyWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Obtenir l'entreprise connectée
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    const company = (req as any).company;
    const { password: _, ...companyWithoutPassword } = company;
    res.json(companyWithoutPassword);
  });

  // ===== STRIPE SUBSCRIPTIONS =====
  
  // Créer ou obtenir une subscription
  app.post("/api/stripe/create-subscription", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;
      const { plan } = req.body;

      if (plan === "decouverte") {
        return res.status(400).json({ error: "Plan découverte gratuit" });
      }

      // Prix Stripe pour chaque plan
      const prices: Record<string, number> = {
        essentiel: 25.99,
        pro: 99.99, // À adapter
        premium: 199.99, // À adapter
      };

      if (!company.stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: company.email,
          name: company.name,
        });
        
        await storage.updateCompany(company.id, {
          stripeCustomerId: customer.id,
        });
        company.stripeCustomerId = customer.id;
      }

      // Créer un PaymentIntent pour l'abonnement
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(prices[plan] * 100),
        currency: "eur",
        customer: company.stripeCustomerId,
        metadata: {
          companyId: company.id,
          plan: plan,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== ÉVÉNEMENTS =====
  
  // Obtenir les événements de l'entreprise
  app.get("/api/events", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;
      const events = await storage.getEventsByCompany(company.id);
      res.json(events);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Créer un événement
  app.post("/api/events", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;
      const data = insertEventSchema.parse(req.body);

      // Vérifier les limites du plan
      const limits = PLAN_LIMITS[company.plan as keyof typeof PLAN_LIMITS];
      const currentEvents = await storage.getEventsByCompany(company.id);
      
      if (currentEvents.length >= limits.eventsPerYear) {
        return res.status(403).json({ 
          error: `Limite d'événements atteinte pour le plan ${company.plan}` 
        });
      }

      // Générer lien public et QR code
      const publicLink = nanoid(10);
      const qrCodeDataUrl = await QRCode.toDataURL(`${process.env.BASE_URL || 'http://localhost:5000'}/event/${publicLink}/signup`);

      const event = await storage.createEvent({
        ...data,
        companyId: company.id,
        publicLink,
        qrCode: qrCodeDataUrl,
      });

      // Incrémenter le compteur d'événements
      await storage.updateCompany(company.id, {
        eventsCreated: (company.eventsCreated || 0) + 1,
      });

      // Envoyer les invitations par email si SendGrid est configuré
      if (data.participantEmails && data.participantEmails.length > 0 && process.env.SENDGRID_API_KEY) {
        const signupLink = `${process.env.BASE_URL || 'http://localhost:5000'}/event/${publicLink}/signup`;
        
        const msg = {
          to: data.participantEmails,
          from: process.env.SENDGRID_FROM_EMAIL || 'noreply@teammove.com',
          subject: `Invitation : ${event.name}`,
          html: `
            <h2>Vous êtes invité à ${event.name}</h2>
            <p>Date : ${new Date(event.date).toLocaleDateString('fr-FR')} à ${event.time}</p>
            <p>Lieu : ${event.location}</p>
            <p><a href="${signupLink}">Inscrivez-vous ici</a></p>
          `,
        };

        await sgMail.sendMultiple(msg);
      }

      res.json(event);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Obtenir un événement par lien public
  app.get("/api/events/public/:link", async (req, res) => {
    try {
      const event = await storage.getEventByPublicLink(req.params.link);
      if (!event) {
        return res.status(404).json({ error: "Événement non trouvé" });
      }
      
      const company = await storage.getCompany(event.companyId);
      res.json({ event, company: { name: company?.name, logo: company?.logo } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== PARTICIPANTS =====
  
  // Inscription participant publique
  app.post("/api/participants", async (req, res) => {
    try {
      const data = insertParticipantSchema.parse(req.body);
      
      const event = await storage.getEvent(data.eventId);
      if (!event) {
        return res.status(404).json({ error: "Événement non trouvé" });
      }

      // Vérifier la limite de participants
      const company = await storage.getCompany(event.companyId);
      if (!company) {
        return res.status(404).json({ error: "Entreprise non trouvée" });
      }

      const limits = PLAN_LIMITS[company.plan as keyof typeof PLAN_LIMITS];
      const participants = await storage.getParticipantsByEvent(data.eventId);
      
      if (participants.length >= limits.maxParticipants) {
        return res.status(403).json({ 
          error: "Nombre maximum de participants atteint" 
        });
      }

      const participant = await storage.createParticipant(data);

      // Si c'est un passager sans conducteur disponible, créer une demande
      if (data.role === "passenger" && data.departureAddress) {
        const rides = await storage.getRidesByEvent(data.eventId);
        
        if (rides.length === 0) {
          await storage.createPassengerRequest({
            eventId: data.eventId,
            participantId: participant.id,
            departureAddress: data.departureAddress,
          });
        }
      }

      // Notifier l'entreprise via WebSocket
      broadcastToCompany(event.companyId, {
        type: "new_participant",
        data: participant,
      });

      res.json(participant);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ===== TRAJETS (CONDUCTEURS) =====
  
  // Créer un trajet
  app.post("/api/rides", async (req, res) => {
    try {
      const data = insertRideSchema.parse(req.body);
      
      const ride = await storage.createRide(data);

      // Notifier les passagers en attente dans la même zone
      const passengerRequests = await storage.getPassengerRequestsByEvent(data.eventId);
      
      for (const request of passengerRequests) {
        if (!request.notified) {
          // Créer une notification
          await storage.createNotification({
            recipientId: request.participantId,
            recipientType: "participant",
            type: "new_driver",
            message: "Un nouveau conducteur est disponible pour votre trajet !",
            metadata: { rideId: ride.id },
          });
          
          await storage.updatePassengerRequest(request.id, { notified: true });
        }
      }

      // Notifier via WebSocket
      const event = await storage.getEvent(data.eventId);
      if (event) {
        broadcastToCompany(event.companyId, {
          type: "new_ride",
          data: ride,
        });
      }

      res.json(ride);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Obtenir les trajets d'un événement
  app.get("/api/events/:eventId/rides", async (req, res) => {
    try {
      const rides = await storage.getRidesByEvent(req.params.eventId);
      res.json(rides);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== RÉSERVATIONS =====
  
  // Réserver une place
  app.post("/api/bookings", async (req, res) => {
    try {
      const data = insertBookingSchema.parse(req.body);
      
      const ride = await storage.getRide(data.rideId);
      if (!ride) {
        return res.status(404).json({ error: "Trajet non trouvé" });
      }

      const bookings = await storage.getBookingsByRide(data.rideId);
      if (bookings.length >= ride.availableSeats) {
        return res.status(400).json({ error: "Plus de places disponibles" });
      }

      const booking = await storage.createBooking(data);

      // Notifier le conducteur
      const driverParticipant = await storage.getParticipant(ride.participantId);
      if (driverParticipant) {
        await storage.createNotification({
          recipientId: ride.participantId,
          recipientType: "participant",
          type: "booking",
          message: "Un passager a réservé une place dans votre trajet",
          metadata: { bookingId: booking.id },
        });
      }

      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ===== VÉHICULES =====
  
  // Obtenir les véhicules de l'entreprise
  app.get("/api/vehicles", requireAuth, checkPlanLimit("vehicles"), async (req, res) => {
    try {
      const company = (req as any).company;
      const vehicles = await storage.getVehiclesByCompany(company.id);
      res.json(vehicles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Créer un véhicule
  app.post("/api/vehicles", requireAuth, checkPlanLimit("vehicles"), async (req, res) => {
    try {
      const company = (req as any).company;
      const data = insertVehicleSchema.parse(req.body);
      
      const vehicle = await storage.createVehicle({
        ...data,
        companyId: company.id,
      });

      res.json(vehicle);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ===== NOTIFICATIONS =====
  
  // Obtenir les notifications
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;
      const notifications = await storage.getNotificationsByRecipient(company.id, "company");
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== WEBSOCKET SETUP =====
  
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let companyId: string | null = null;

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'auth' && data.companyId) {
          companyId = data.companyId;
          
          if (!wsConnections.has(companyId)) {
            wsConnections.set(companyId, new Set());
          }
          wsConnections.get(companyId)!.add(ws);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (companyId && wsConnections.has(companyId)) {
        wsConnections.get(companyId)!.delete(ws);
        if (wsConnections.get(companyId)!.size === 0) {
          wsConnections.delete(companyId);
        }
      }
    });
  });

  function broadcastToCompany(companyId: string, message: any) {
    const connections = wsConnections.get(companyId);
    if (connections) {
      const messageStr = JSON.stringify(message);
      connections.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(messageStr);
        }
      });
    }
  }

  return httpServer;
}
