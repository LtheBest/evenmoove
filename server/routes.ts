import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import Stripe from "stripe";
import QRCode from "qrcode";
import { storage } from "./storage";
import { hashPassword, verifyPassword, generateToken, requireAuth, checkPlanLimit } from "./auth";
import { findMatchingRides, notifyMatchingPassengers, formatAddressWithCoordinates } from "./matching";
import { insertCompanySchema, insertEventSchema, insertParticipantSchema, insertRideSchema, insertBookingSchema, insertPassengerRequestSchema, insertVehicleSchema, insertEventVehicleSchema, PLAN_LIMITS } from "@shared/schema";
import { nanoid } from "nanoid";
import sgMail from "@sendgrid/mail";
import emailTemplates from "./email-templates";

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

      // Envoyer email de bienvenue
      if (process.env.SENDGRID_API_KEY) {
        try {
          await sgMail.send({
            to: company.email,
            from: process.env.SENDGRID_FROM_EMAIL || 'noreply@teammove.com',
            subject: `Bienvenue sur TEAMMOVE, ${company.name} !`,
            html: emailTemplates.welcomeCompanyEmail(company.name),
          });
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
        }
      }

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

  // ===== STRIPE SUBSCRIPTIONS & BILLING =====
  
  // Créer une subscription avec Stripe Billing (Checkout)
  app.post("/api/stripe/create-subscription", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;
      const { plan, interval = 'month' } = req.body; // month ou year

      if (plan === "decouverte") {
        return res.status(400).json({ error: "Plan découverte gratuit" });
      }

      // Prix Stripe pour chaque plan (price_id à créer dans Stripe Dashboard)
      const priceIds: Record<string, Record<string, string>> = {
        essentiel: {
          month: 'price_essentiel_monthly',
          year: 'price_essentiel_yearly',
        },
        pro: {
          month: 'price_pro_monthly',
          year: 'price_pro_yearly',
        },
        premium: {
          month: 'price_premium_monthly',
          year: 'price_premium_yearly',
        },
      };

      if (!company.stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: company.email,
          name: company.name,
          metadata: {
            companyId: company.id,
          },
        });
        
        await storage.updateCompany(company.id, {
          stripeCustomerId: customer.id,
        });
        company.stripeCustomerId = customer.id;
      }

      // Créer une session Stripe Checkout pour l'abonnement
      const session = await stripe.checkout.sessions.create({
        customer: company.stripeCustomerId,
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [
          {
            price: priceIds[plan][interval],
            quantity: 1,
          },
        ],
        success_url: `${process.env.BASE_URL || 'http://localhost:5000'}/dashboard?subscription=success`,
        cancel_url: `${process.env.BASE_URL || 'http://localhost:5000'}/dashboard?subscription=cancelled`,
        metadata: {
          companyId: company.id,
          plan: plan,
        },
      });

      res.json({ sessionId: session.id, url: session.url });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Webhook Stripe pour gérer les événements (paiements, annulations, etc.)
  app.post("/api/stripe/webhook", async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      return res.status(400).send('Webhook signature missing');
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Gérer les différents types d'événements
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        // Mettre à jour l'abonnement de l'entreprise
        if (session.metadata?.companyId) {
          await storage.updateCompany(session.metadata.companyId, {
            plan: session.metadata.plan,
            stripeSubscriptionId: session.subscription as string,
          });
        }
        break;

      case 'customer.subscription.deleted':
        // Passer au plan gratuit en cas d'annulation
        const subscription = event.data.object;
        // TODO: Trouver l'entreprise par subscription ID et passer en plan découverte
        break;

      case 'invoice.payment_succeeded':
        // Paiement réussi - générer et envoyer la facture PDF
        const invoice = event.data.object;
        // TODO: Générer facture PDF et envoyer par email
        break;

      case 'invoice.payment_failed':
        // Paiement échoué - notifier l'entreprise
        const failedInvoice = event.data.object;
        // TODO: Envoyer notification
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  });

  // Obtenir le portail client Stripe (pour gérer l'abonnement)
  app.post("/api/stripe/customer-portal", requireAuth, async (req, res) => {
    try {
      const company = (req as any).company;

      if (!company.stripeCustomerId) {
        return res.status(400).json({ error: "Aucun abonnement actif" });
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: company.stripeCustomerId,
        return_url: `${process.env.BASE_URL || 'http://localhost:5000'}/dashboard`,
      });

      res.json({ url: session.url });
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
        
        try {
          const msg = {
            to: data.participantEmails,
            from: process.env.SENDGRID_FROM_EMAIL || 'noreply@teammove.com',
            subject: `Invitation : ${event.name}`,
            html: emailTemplates.eventInvitationEmail(
              event.name,
              new Date(event.date).toLocaleDateString('fr-FR'),
              event.time,
              event.location,
              signupLink,
              company.name
            ),
          };

          await sgMail.sendMultiple(msg);
        } catch (emailError) {
          console.error('Failed to send invitation emails:', emailError);
        }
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

      // Notifier automatiquement les passagers en attente dans la même zone (matching intelligent)
      await notifyMatchingPassengers(ride.id, data.eventId);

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

  // ===== VÉHICULES D'ÉVÉNEMENTS =====
  
  // Obtenir les véhicules d'un événement
  app.get("/api/events/:eventId/vehicles", async (req, res) => {
    try {
      const eventVehicles = await storage.getEventVehiclesByEvent(req.params.eventId);
      res.json(eventVehicles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Ajouter un véhicule à un événement
  app.post("/api/event-vehicles", requireAuth, checkPlanLimit("vehicles"), async (req, res) => {
    try {
      const data = insertEventVehicleSchema.parse(req.body);
      
      // Vérifier que le véhicule appartient à l'entreprise
      const vehicle = await storage.getVehiclesByCompany((req as any).company.id);
      const vehicleExists = vehicle.find(v => v.id === data.vehicleId);
      
      if (!vehicleExists) {
        return res.status(404).json({ error: "Véhicule non trouvé" });
      }

      const eventVehicle = await storage.createEventVehicle(data);
      res.json(eventVehicle);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Mettre à jour un véhicule d'événement
  app.patch("/api/event-vehicles/:id", requireAuth, async (req, res) => {
    try {
      const eventVehicle = await storage.updateEventVehicle(req.params.id, req.body);
      res.json(eventVehicle);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Supprimer un véhicule d'événement
  app.delete("/api/event-vehicles/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteEventVehicle(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ===== API ADRESSES =====
  
  // Recherche d'adresses françaises
  app.get("/api/addresses/search", async (req, res) => {
    try {
      const { q } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Paramètre 'q' requis" });
      }

      const response = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=5`);
      const data = await response.json();
      
      const addresses = data.features.map((feature: any) => ({
        label: feature.properties.label,
        name: feature.properties.name,
        city: feature.properties.city,
        postcode: feature.properties.postcode,
        coordinates: feature.geometry.coordinates,
      }));

      res.json(addresses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== MATCHING AUTOMATIQUE =====
  
  // Trouver des trajets correspondants pour un passager
  app.get("/api/events/:eventId/matching-rides", async (req, res) => {
    try {
      const { address, maxDistance } = req.query;
      
      if (!address || typeof address !== 'string') {
        return res.status(400).json({ error: "Adresse requise" });
      }

      const matches = await findMatchingRides(
        address,
        req.params.eventId,
        maxDistance ? parseInt(maxDistance as string) : 5
      );

      res.json(matches);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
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

  // Marquer une notification comme lue
  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ===== GESTION DES RÉSERVATIONS PAR CONDUCTEURS =====
  
  // Accepter une réservation
  app.patch("/api/bookings/:id/accept", async (req, res) => {
    try {
      const booking = await storage.updateBooking(req.params.id, { status: "confirmed" });
      
      // Notifier le passager
      await storage.createNotification({
        recipientId: booking.passengerId,
        recipientType: "participant",
        type: "booking_accepted",
        message: "Votre réservation a été acceptée !",
        metadata: { bookingId: booking.id },
      });

      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Refuser une réservation
  app.patch("/api/bookings/:id/reject", async (req, res) => {
    try {
      const booking = await storage.updateBooking(req.params.id, { status: "cancelled" });
      
      // Notifier le passager
      await storage.createNotification({
        recipientId: booking.passengerId,
        recipientType: "participant",
        type: "booking_rejected",
        message: "Votre réservation a été refusée",
        metadata: { bookingId: booking.id },
      });

      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Obtenir les réservations d'un conducteur
  app.get("/api/participants/:participantId/bookings", async (req, res) => {
    try {
      // Récupérer les trajets du conducteur
      const participant = await storage.getParticipant(req.params.participantId);
      if (!participant) {
        return res.status(404).json({ error: "Participant non trouvé" });
      }

      // Récupérer tous les trajets du conducteur
      const rides = await storage.getRidesByEvent(participant.eventId);
      const participantRides = rides.filter(r => r.participantId === req.params.participantId);

      // Récupérer toutes les réservations de ces trajets
      const allBookings = [];
      for (const ride of participantRides) {
        const bookings = await storage.getBookingsByRide(ride.id);
        allBookings.push(...bookings);
      }

      res.json(allBookings);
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
