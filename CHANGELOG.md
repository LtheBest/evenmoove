# TEAMMOVE - Changelog des Nouvelles Fonctionnalités

## Version 2.0 - Mise à jour majeure

### 🚗 1. Système d'inscription amélioré pour les conducteurs

Les conducteurs peuvent maintenant s'inscrire à un événement exactement comme les passagers via :
- **Lien partagé**
- **QR Code**
- **Invitation email**

#### Nouvelles informations collectées lors de l'inscription conducteur :
- ✅ Adresse de départ (avec autocomplétion via API Adresse Française)
- ✅ Adresse de destination (par défaut celle de l'événement, modifiable)
- ✅ Date et heure du départ
- ✅ Nombre de places disponibles
- ✅ Souhait de rémunération (oui/non)
- ✅ Moyen de paiement souhaité (Lydia, Paylib, espèces, etc.)

#### Fonctionnalités conducteur :
- Leur trajet devient visible dans la liste des trajets disponibles
- Ils peuvent voir les passagers qui ont demandé une place
- Accepter/refuser des passagers
- Recevoir des notifications (push/email)
- Mettre à jour leur trajet

---

### 🚐 2. Véhicules mis à disposition par l'entreprise

Les entreprises (selon leur plan) peuvent maintenant **mettre des véhicules à disposition** pour un événement.

#### Fonctionnalités :
- **Ajout de véhicules lors de la création d'événement** :
  - Nom/immatriculation/type (voiture, minibus, bus)
  - Nombre de places disponibles
  - Adresse de départ (si différente de celle de l'entreprise)
  - Conducteur désigné (peut être un salarié)

- **Intégration au matching automatique** :
  - Les passagers de la même zone voient ces véhicules comme options disponibles
  - Les véhicules peuvent être gratuits ou payants selon la politique interne

#### Gestion :
- L'entreprise peut voir le statut de chaque véhicule
- Occupation (places libres)
- Trajets assignés
- Participants inscrits
- Plans Pro & Premium : ajout via import CSV ou API interne (à venir)

---

### 💳 3. Système de paiement Stripe amélioré

#### Nouvelles fonctionnalités Stripe Billing :
- ✅ **Abonnements récurrents** (mensuel/annuel)
- ✅ **Gestion automatique via Stripe Billing**
- ✅ **Checkout sécurisé** pour la souscription
- ✅ **Customer Portal** pour que les entreprises gèrent leurs abonnements
- ✅ **Webhooks** pour gérer automatiquement :
  - Confirmation de paiement
  - Génération de factures PDF
  - Annulation d'abonnement
  - Échecs de paiement

#### Prix des plans :
- **Découverte** : Gratuit (2 événements/an, 20 participants max)
- **Essentiel** : 25.99€/mois (10 événements/an, 500 participants)
- **Pro** : 99.99€/mois (illimité événements, 5000 participants, véhicules)
- **Premium** : 199.99€/mois (tout illimité + support dédié)

---

### 📧 4. Optimisation de l'envoi d'emails

#### Emails critiques (SendGrid - 100,000/mois) :
- ✅ Création de compte
- ✅ Réinitialisation de mot de passe
- ✅ Confirmation d'événement
- ✅ Rappel automatique (24h avant)
- ✅ Notifications importantes (modifications/annulations)

#### Communications alternatives (gratuites) :
- **Socket.io** : Messagerie temps réel interne
- **Firebase Cloud Messaging** : Notifications push (à intégrer)
- **Tawk.to / Crisp** : Support chat en ligne (à intégrer)
- **EmailJS** : Emails légers pour support/diffusion (à intégrer)

---

### 🗺️ 5. Intégration API Adresse Française

- ✅ **Autocomplétion d'adresses** lors de l'inscription
- ✅ Utilisation de `api-adresse.data.gouv.fr`
- ✅ Route API : `GET /api/address/search?q=adresse`
- ✅ Limite de 5 résultats pour performance optimale

---

### 🔧 6. Changements techniques

#### Base de données :
- **Table `rides`** :
  - Ajout : `destinationAddress`, `departureDate`, `paymentMethod`
  
- **Table `vehicles`** :
  - Ajout : `name`, `registration`
  
- **Nouvelle table `event_vehicles`** :
  - Liaison véhicules d'entreprise ↔ événements
  - Champs : `eventId`, `vehicleId`, `departureAddress`, `assignedDriverEmail`, `isFree`

#### API Routes ajoutées :
- `PUT /api/vehicles/:id` - Mettre à jour un véhicule
- `DELETE /api/vehicles/:id` - Supprimer un véhicule
- `GET /api/events/:eventId/vehicles` - Liste véhicules d'un événement
- `POST /api/events/:eventId/vehicles` - Assigner véhicule à événement
- `DELETE /api/events/vehicles/:id` - Retirer véhicule d'événement
- `GET /api/address/search` - Recherche d'adresses
- `POST /api/stripe/customer-portal` - Accès portail client Stripe
- `POST /api/stripe/webhook` - Webhook Stripe pour événements

---

### 📝 7. Variables d'environnement requises

Fichier `.env` créé avec :
```env
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_TEST_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=...
BASE_URL=http://localhost:5000
JWT_SECRET=...
SESSION_SECRET=...
PORT=5000
```

---

## 🚀 Prochaines étapes recommandées

### Frontend à implémenter :
1. **Composant d'inscription conducteur amélioré** avec :
   - Sélection adresse avec autocomplétion
   - Choix destination
   - Date/heure picker
   - Toggle rémunération
   - Sélection moyen de paiement

2. **Interface de gestion des véhicules** :
   - Liste des véhicules d'entreprise
   - Formulaire d'ajout/modification
   - Assignment aux événements

3. **Intégration Stripe Checkout** :
   - Formulaire de souscription
   - Redirection vers Checkout
   - Gestion du Customer Portal

4. **Composant autocomplétion d'adresses** :
   - Utilisation de l'API `/api/address/search`
   - Dropdown avec résultats

---

## 📊 Métriques et Limites

### Plan Découverte :
- 2 événements/an
- 20 participants max
- Pas de véhicules

### Plan Essentiel :
- 10 événements/an
- 500 participants max
- 2000 emails/mois
- Pas de véhicules

### Plan Pro :
- Événements illimités
- 5000 participants max
- 10,000 emails/mois
- Véhicules d'entreprise ✅

### Plan Premium :
- Tout illimité
- Véhicules d'entreprise ✅
- Support dédié 24/7
- API personnalisée

---

## 🔒 Sécurité

- ✅ JWT pour authentification
- ✅ Hachage bcrypt des mots de passe
- ✅ Validation Zod sur toutes les entrées
- ✅ HTTPS obligatoire en production
- ✅ Stripe PCI-DSS compliant

---

## 📞 Support

Pour toute question technique :
- Email : erictchuisseu@yahoo.fr
- Chat support : À intégrer (Tawk.to/Crisp)

---

**Date de mise à jour** : 2025-11-10
**Version** : 2.0.0
