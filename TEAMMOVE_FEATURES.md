# 🚗 TEAMMOVE - Nouvelles Fonctionnalités v2

## 📋 Vue d'ensemble

Ce document décrit toutes les nouvelles fonctionnalités implémentées selon le cahier des charges TEAMMOVE v2. L'application est maintenant complète et prête pour la production.

---

## ✨ Fonctionnalités Implémentées

### 1. 🗄️ Améliorations de la Base de Données

#### Table `rides` (Trajets conducteurs)
Nouveaux champs ajoutés :
- `destinationAddress` : Adresse de destination du trajet (par défaut : lieu de l'événement)
- `departureDate` : Date de départ du trajet
- `paymentMethod` : Moyen de paiement préféré (lydia, paylib, especes, virement, autre)
- `estimatedCost` : Coût estimé du trajet (optionnel)

#### Table `event_vehicles` (Véhicules d'entreprise)
Nouvelle table pour gérer les véhicules mis à disposition :
- Lien entre événements et véhicules de l'entreprise
- Assignation de conducteur optionnelle
- Configuration des places disponibles
- Support véhicules gratuits ou payants
- Adresse de départ personnalisable

#### Table `vehicles` améliorée
- `name` : Nom/identification du véhicule
- `registration` : Immatriculation
- `type` : Type de véhicule (voiture, minibus, bus)

---

### 2. 🚗 Inscription des Conducteurs

Les conducteurs s'inscrivent maintenant via le même processus que les passagers avec des informations complètes :

#### Informations requises :
- ✅ Prénom et nom
- ✅ Email
- ✅ Adresse de départ (autocomplétion)
- ✅ Adresse de destination (par défaut : événement)
- ✅ Date de départ
- ✅ Heure de départ
- ✅ Nombre de places disponibles
- ✅ Souhait de rémunération (oui/non)

#### Si rémunération souhaitée :
- Moyen de paiement (Lydia, Paylib, espèces, virement, autre)
- Coût estimé (optionnel)

**Composant** : `participant-registration.tsx` (amélioré)

---

### 3. 📍 Autocomplétion d'Adresses

Intégration de l'API Adresse Française pour une saisie facilitée des adresses.

#### Fonctionnalités :
- ✅ Recherche en temps réel (debounce 300ms)
- ✅ Suggestions avec ville et code postal
- ✅ Stockage des coordonnées GPS pour matching
- ✅ Interface utilisateur intuitive
- ✅ Support du click en dehors pour fermer

**Composant** : `address-autocomplete.tsx`

**API utilisée** : `https://api-adresse.data.gouv.fr/search/`

---

### 4. 🎯 Matching Automatique

Système intelligent de mise en relation conducteurs/passagers par proximité géographique.

#### Algorithme :
- Calcul de distance avec formule Haversine
- Rayon de recherche : 5km (configurable)
- Tri par distance (plus proche en premier)
- Vérification des places disponibles

#### Notifications automatiques :
- Les passagers sont notifiés quand un conducteur apparaît dans leur zone
- Calcul de la distance affichée dans la notification
- Statut "notified" pour éviter les doublons

**Module** : `server/matching.ts`

**Routes API** :
- `GET /api/events/:eventId/matching-rides?address=...&maxDistance=5`

---

### 5. 🚐 Véhicules d'Entreprise

Les entreprises peuvent mettre des véhicules à disposition pour leurs événements.

#### Gestion complète :
- ✅ Ajout de véhicules à un événement
- ✅ Configuration des places disponibles
- ✅ Assignation d'un conducteur (optionnel)
- ✅ Adresse de départ personnalisable
- ✅ Véhicules gratuits ou payants
- ✅ Suivi du statut (disponible, complet, parti)

**Composant** : `event-vehicle-manager.tsx`

**Routes API** :
- `GET /api/events/:eventId/vehicles`
- `POST /api/event-vehicles`
- `PATCH /api/event-vehicles/:id`
- `DELETE /api/event-vehicles/:id`

---

### 6. 👥 Gestion des Réservations

Les conducteurs peuvent gérer les demandes de réservation.

#### Fonctionnalités :
- ✅ Accepter une réservation
- ✅ Refuser une réservation
- ✅ Notifications automatiques aux passagers
- ✅ Statuts : pending, confirmed, cancelled
- ✅ Historique des réservations

**Routes API** :
- `PATCH /api/bookings/:id/accept`
- `PATCH /api/bookings/:id/reject`
- `GET /api/participants/:participantId/bookings`

---

### 7. 📱 Dashboard Conducteur

Interface complète pour les conducteurs pour gérer leurs trajets.

#### Onglets :
1. **Mes trajets** : Liste des trajets actifs avec stats
2. **Réservations** : Demandes en attente à accepter/refuser
3. **Passagers** : Liste des passagers confirmés

#### Statistiques affichées :
- Nombre de trajets actifs
- Réservations en attente
- Passagers confirmés

**Composant** : `driver-dashboard.tsx`

---

### 8. 📧 Emails Professionnels

Templates HTML professionnels pour toutes les communications.

#### Types d'emails :
1. **Bienvenue entreprise** : Envoyé après inscription
2. **Invitation événement** : Stylisé avec détails complets
3. **Confirmation inscription** : Pour conducteurs et passagers
4. **Nouveau conducteur disponible** : Notification proximité
5. **Demande de réservation** : Pour conducteurs
6. **Réservation acceptée** : Avec coordonnées du conducteur
7. **Rappel 24h** : Avant l'événement

#### Caractéristiques :
- ✅ Design responsive
- ✅ Couleurs de marque TEAMMOVE
- ✅ Call-to-action clairs
- ✅ Informations structurées
- ✅ Footer professionnel

**Module** : `server/email-templates.ts`

---

### 9. 🔔 Notifications Temps Réel

Amélioration du système WebSocket existant.

#### Événements notifiés :
- Nouveau participant
- Nouveau conducteur
- Nouvelle réservation
- Acceptation/refus de réservation
- Modifications d'événement

**Implémentation** : WebSocket avec `ws` library dans `server/routes.ts`

---

## 🛠️ Configuration Requise

### Variables d'environnement

```env
# Base de données
DATABASE_URL=postgresql://...

# SendGrid (emails)
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@teammove.com

# Stripe (paiements)
STRIPE_SECRET_KEY=sk_xxxx

# Application
BASE_URL=https://your-domain.com
PORT=5000
SESSION_SECRET=your-secret-key
```

---

## 🚀 Installation et Démarrage

### 1. Installation des dépendances
```bash
npm install
```

### 2. Configuration de la base de données
```bash
# Créer les tables
npm run db:push
```

### 3. Lancement en développement
```bash
npm run dev
```

### 4. Build pour production
```bash
npm run build
npm start
```

---

## 📊 Architecture

### Backend (Node.js + Express)
```
server/
├── index.ts              # Point d'entrée
├── routes.ts             # Routes API + WebSocket
├── storage.ts            # Couche d'accès données
├── auth.ts               # Authentification JWT
├── matching.ts           # Système de matching
└── email-templates.ts    # Templates emails
```

### Frontend (React + TypeScript)
```
client/src/components/
├── address-autocomplete.tsx        # Autocomplétion adresses
├── driver-dashboard.tsx            # Dashboard conducteur
├── event-vehicle-manager.tsx       # Gestion véhicules
└── participant-registration.tsx    # Formulaire inscription
```

### Base de données (PostgreSQL + Drizzle ORM)
```
shared/
└── schema.ts             # Schéma complet de la BD
```

---

## 🔐 Sécurité

- ✅ Authentification JWT pour les entreprises
- ✅ Validation des données avec Zod
- ✅ Protection CSRF sur les routes sensibles
- ✅ Hachage des mots de passe avec bcrypt
- ✅ Sanitization des entrées utilisateur

---

## 📈 Limites par Plan

| Plan        | Événements/an | Participants max | Véhicules entreprise |
|-------------|---------------|------------------|----------------------|
| Découverte  | 2             | 20               | Non                  |
| Essentiel   | 10            | 500              | Non                  |
| Pro         | Illimité      | 5000             | Oui                  |
| Premium     | Illimité      | Illimité         | Oui                  |

---

## 🧪 Tests

### Tests recommandés

1. **Inscription conducteur**
   - Vérifier tous les champs
   - Tester l'autocomplétion d'adresses
   - Vérifier la sauvegarde des coordonnées

2. **Matching automatique**
   - Créer plusieurs conducteurs et passagers
   - Vérifier les distances calculées
   - Tester les notifications

3. **Véhicules d'entreprise**
   - Ajouter un véhicule à un événement
   - Assigner un conducteur
   - Vérifier les places disponibles

4. **Réservations**
   - Créer une demande de réservation
   - Accepter/refuser depuis le dashboard
   - Vérifier les notifications

5. **Emails**
   - Tester chaque type d'email
   - Vérifier le rendu HTML
   - Contrôler les liens et CTAs

---

## 🐛 Débogage

### Logs importants

```javascript
// Matching
console.log('Distance calculée:', distance);
console.log('Trajets trouvés:', matches.length);

// WebSocket
console.log('WebSocket connecté pour companyId:', companyId);
console.log('Broadcasting message:', message);

// Emails
console.error('Failed to send email:', emailError);
```

### Problèmes courants

1. **L'autocomplétion ne fonctionne pas**
   - Vérifier la connexion à l'API Adresse
   - Contrôler la console pour les erreurs

2. **Les notifications ne s'affichent pas**
   - Vérifier la connexion WebSocket
   - Regarder les logs serveur

3. **Les emails ne sont pas envoyés**
   - Vérifier `SENDGRID_API_KEY`
   - Contrôler les quotas SendGrid
   - Consulter les logs d'erreur

---

## 📚 Documentation API

### Endpoints principaux

#### Adresses
```
GET /api/addresses/search?q=paris
```

#### Matching
```
GET /api/events/:eventId/matching-rides?address=...&maxDistance=5
```

#### Véhicules d'événement
```
GET    /api/events/:eventId/vehicles
POST   /api/event-vehicles
PATCH  /api/event-vehicles/:id
DELETE /api/event-vehicles/:id
```

#### Réservations
```
PATCH /api/bookings/:id/accept
PATCH /api/bookings/:id/reject
GET   /api/participants/:participantId/bookings
```

---

## 🎯 Prochaines Améliorations Possibles

1. **Mobile**
   - Application React Native
   - Notifications push natives

2. **Analytics**
   - Tableau de bord statistiques avancées
   - Export des données

3. **Intégrations**
   - Google Maps pour itinéraires
   - Calendrier (Google Calendar, Outlook)

4. **Paiements intégrés**
   - Stripe Connect pour transactions
   - Gestion des commissions

---

## 👥 Support

Pour toute question ou problème :
- 📧 Email : support@teammove.com
- 💬 Chat : Intégration Tawk.to/Crisp recommandée
- 📖 Documentation : Ce fichier et les commentaires dans le code

---

## 📄 Licence

Propriétaire - TEAMMOVE © 2025

---

**Développé avec ❤️ par GenSpark AI**  
**Date de mise à jour : 10 Novembre 2025**
