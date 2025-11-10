# TEAMMOVE v2.0 - Guide d'Implémentation

## 📚 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Configuration de l'environnement](#configuration-de-lenvironnement)
3. [Base de données](#base-de-données)
4. [API Backend](#api-backend)
5. [Frontend à implémenter](#frontend-à-implémenter)
6. [Intégrations externes](#intégrations-externes)
7. [Sécurité](#sécurité)
8. [Tests](#tests)
9. [Déploiement](#déploiement)

---

## 🎯 Vue d'ensemble

TEAMMOVE v2.0 est une plateforme de covoiturage pour événements d'entreprise avec :
- Gestion d'événements et participants
- Système de matching conducteurs/passagers
- Véhicules d'entreprise
- Abonnements Stripe
- Notifications temps réel (WebSocket)

### Architecture
```
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│   React.js      │────▶│   Express.js │────▶│   PostgreSQL    │
│   TypeScript    │◀────│   Node.js    │◀────│   (NeonTech)    │
└─────────────────┘     └──────────────┘     └─────────────────┘
                              │
                   ┌──────────┼──────────┐
                   │          │          │
              ┌────▼───┐  ┌───▼───┐  ┌──▼─────┐
              │ Stripe │  │SendGrid│ │ API    │
              │        │  │        │  │Adresse │
              └────────┘  └────────┘  └────────┘
```

---

## ⚙️ Configuration de l'environnement

### 1. Prérequis
```bash
Node.js >= 18.x
npm >= 9.x
PostgreSQL (ou compte NeonTech)
```

### 2. Installation
```bash
# Cloner le projet
git clone https://github.com/LtheBest/evenmoove.git
cd evenmoove

# Installer les dépendances
npm install

# Copier et configurer .env
cp .env.example .env
# Éditer .env avec vos clés
```

### 3. Variables d'environnement (.env)
```env
# Database
DATABASE_URL=postgresql://user:pass@host/db

# Stripe (https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_TEST_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# SendGrid (https://app.sendgrid.com/settings/api_keys)
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@teammove.com

# App
BASE_URL=http://localhost:5000
JWT_SECRET=your_secret_here_min_32_chars
SESSION_SECRET=your_session_secret_here
PORT=5000
NODE_ENV=development
```

### 4. Initialiser la base de données
```bash
# Appliquer les migrations
npm run db:push

# Vérifier la connexion
npm run check
```

---

## 🗄️ Base de données

### Schéma principal

#### Table `rides` (Trajets conducteurs)
```typescript
{
  id: string (UUID)
  participantId: string (FK → participants)
  eventId: string (FK → events)
  departureAddress: string
  destinationAddress: string      // ✨ Nouveau
  departureDate: timestamp         // ✨ Nouveau
  departureTime: string
  availableSeats: integer
  wantsCompensation: boolean
  paymentMethod: string            // ✨ Nouveau (lydia, paylib, especes)
  status: string (active, completed, cancelled)
}
```

#### Table `vehicles` (Véhicules d'entreprise)
```typescript
{
  id: string (UUID)
  companyId: string (FK → companies)
  name: string                     // ✨ Nouveau
  registration: string             // ✨ Nouveau
  type: string (voiture, minibus, bus)
  capacity: integer
  status: string (available, in_use, maintenance)
}
```

#### Table `event_vehicles` (✨ Nouvelle)
```typescript
{
  id: string (UUID)
  eventId: string (FK → events)
  vehicleId: string (FK → vehicles)
  assignedDriverId: string (FK → participants, nullable)
  departureAddress: string
  availableSeats: integer
  isFree: boolean
  cost: string
  status: string (available, full, departed)
}
```

### Relations
```
companies 1───N events
events 1───N participants
participants 1───N rides
rides 1───N bookings
companies 1───N vehicles
events M───N vehicles (via event_vehicles)
```

---

## 🔌 API Backend

### Nouvelles routes ajoutées

#### Véhicules
```http
GET    /api/vehicles                    # Liste véhicules entreprise
POST   /api/vehicles                    # Créer véhicule
PUT    /api/vehicles/:id                # ✨ Nouveau - Modifier véhicule
DELETE /api/vehicles/:id                # ✨ Nouveau - Supprimer véhicule
```

#### Véhicules d'événements
```http
GET    /api/events/:eventId/vehicles    # ✨ Nouveau - Liste véhicules événement
POST   /api/events/:eventId/vehicles    # ✨ Nouveau - Assigner véhicule
DELETE /api/events/vehicles/:id         # ✨ Nouveau - Retirer véhicule
```

#### Adresses
```http
GET    /api/address/search?q=rue...     # ✨ Nouveau - Autocomplétion adresses
```

#### Stripe
```http
POST   /api/stripe/create-subscription  # ✨ Amélioré - Checkout session
POST   /api/stripe/customer-portal      # ✨ Nouveau - Portail client
POST   /api/stripe/webhook               # ✨ Nouveau - Webhooks Stripe
```

### Exemple d'utilisation

#### 1. Créer un véhicule
```typescript
POST /api/vehicles
Authorization: Bearer <jwt_token>

{
  "name": "Renault Espace",
  "registration": "AB-123-CD",
  "type": "minibus",
  "capacity": 7
}
```

#### 2. Assigner véhicule à événement
```typescript
POST /api/events/abc123/vehicles
Authorization: Bearer <jwt_token>

{
  "vehicleId": "vehicle_xyz",
  "departureAddress": "123 Rue de Paris, 75001 Paris",
  "availableSeats": 7,
  "isFree": true
}
```

#### 3. Rechercher adresse
```typescript
GET /api/address/search?q=rue de rivoli paris

Response:
{
  "features": [
    {
      "properties": {
        "label": "Rue de Rivoli 75001 Paris",
        "score": 0.98,
        "city": "Paris",
        "postcode": "75001"
      },
      "geometry": {
        "coordinates": [2.3522, 48.8566]
      }
    }
  ]
}
```

#### 4. Créer abonnement Stripe
```typescript
POST /api/stripe/create-subscription
Authorization: Bearer <jwt_token>

{
  "plan": "pro",
  "interval": "month"  // ou "year"
}

Response:
{
  "sessionId": "cs_test_...",
  "url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

---

## 🎨 Frontend à implémenter

### 1. Composant Inscription Conducteur

**Fichier** : `client/src/components/DriverSignupForm.tsx`

```typescript
import { useState } from 'react';
import { AddressAutocomplete } from './AddressAutocomplete';

export function DriverSignupForm({ eventId }: { eventId: string }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    departureAddress: '',
    destinationAddress: '', // Par défaut adresse événement
    departureDate: '',
    departureTime: '',
    availableSeats: 1,
    wantsCompensation: false,
    paymentMethod: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Créer le participant
    const participant = await fetch('/api/participants', {
      method: 'POST',
      body: JSON.stringify({
        eventId,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: 'driver'
      })
    });

    // 2. Créer le trajet
    const ride = await fetch('/api/rides', {
      method: 'POST',
      body: JSON.stringify({
        participantId: participant.id,
        eventId,
        ...formData
      })
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Champs standard */}
      <input name="firstName" placeholder="Prénom" />
      <input name="lastName" placeholder="Nom" />
      <input name="email" type="email" placeholder="Email" />
      
      {/* Adresse départ avec autocomplétion */}
      <AddressAutocomplete 
        value={formData.departureAddress}
        onChange={(addr) => setFormData({...formData, departureAddress: addr})}
        label="Adresse de départ"
      />
      
      {/* Adresse destination */}
      <AddressAutocomplete 
        value={formData.destinationAddress}
        onChange={(addr) => setFormData({...formData, destinationAddress: addr})}
        label="Adresse de destination"
      />
      
      {/* Date et heure */}
      <input type="date" name="departureDate" />
      <input type="time" name="departureTime" />
      
      {/* Places disponibles */}
      <input type="number" min="1" max="8" name="availableSeats" />
      
      {/* Rémunération */}
      <label>
        <input 
          type="checkbox" 
          checked={formData.wantsCompensation}
          onChange={(e) => setFormData({...formData, wantsCompensation: e.target.checked})}
        />
        Je souhaite être rémunéré
      </label>
      
      {/* Moyen de paiement (si rémunération) */}
      {formData.wantsCompensation && (
        <select name="paymentMethod">
          <option value="lydia">Lydia</option>
          <option value="paylib">Paylib</option>
          <option value="especes">Espèces</option>
          <option value="autre">Autre</option>
        </select>
      )}
      
      <button type="submit">S'inscrire comme conducteur</button>
    </form>
  );
}
```

### 2. Composant Autocomplétion Adresses

**Fichier** : `client/src/components/AddressAutocomplete.tsx`

```typescript
import { useState, useEffect } from 'react';
import { debounce } from 'lodash';

interface AddressAutocompleteProps {
  value: string;
  onChange: (address: string) => void;
  label: string;
}

export function AddressAutocomplete({ value, onChange, label }: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const searchAddresses = debounce(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    const response = await fetch(`/api/address/search?q=${encodeURIComponent(query)}`);
    const data = await response.json();
    setSuggestions(data.features || []);
    setIsOpen(true);
  }, 300);

  useEffect(() => {
    searchAddresses(value);
  }, [value]);

  return (
    <div className="relative">
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-md px-4 py-2"
        placeholder="Commencez à taper une adresse..."
      />
      
      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-60 overflow-auto">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              onClick={() => {
                onChange(suggestion.properties.label);
                setIsOpen(false);
              }}
              className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
            >
              <div className="font-medium">{suggestion.properties.label}</div>
              <div className="text-sm text-gray-500">
                {suggestion.properties.city} - {suggestion.properties.postcode}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 3. Composant Gestion Véhicules

**Fichier** : `client/src/components/VehicleManagement.tsx`

```typescript
import { useState, useEffect } from 'react';

export function VehicleManagement() {
  const [vehicles, setVehicles] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    registration: '',
    type: 'voiture',
    capacity: 4
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    const response = await fetch('/api/vehicles', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    setVehicles(data);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify(formData)
    });
    
    fetchVehicles();
    setFormData({ name: '', registration: '', type: 'voiture', capacity: 4 });
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/vehicles/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    
    fetchVehicles();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Gestion des véhicules</h2>
      
      {/* Formulaire d'ajout */}
      <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Ajouter un véhicule</h3>
        
        <input
          type="text"
          placeholder="Nom (ex: Renault Espace)"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="w-full mb-3 px-4 py-2 border rounded"
          required
        />
        
        <input
          type="text"
          placeholder="Immatriculation (ex: AB-123-CD)"
          value={formData.registration}
          onChange={(e) => setFormData({...formData, registration: e.target.value})}
          className="w-full mb-3 px-4 py-2 border rounded"
        />
        
        <select
          value={formData.type}
          onChange={(e) => setFormData({...formData, type: e.target.value})}
          className="w-full mb-3 px-4 py-2 border rounded"
        >
          <option value="voiture">Voiture</option>
          <option value="minibus">Minibus</option>
          <option value="bus">Bus</option>
        </select>
        
        <input
          type="number"
          min="1"
          max="50"
          value={formData.capacity}
          onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
          className="w-full mb-3 px-4 py-2 border rounded"
          placeholder="Capacité"
          required
        />
        
        <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded">
          Ajouter
        </button>
      </form>
      
      {/* Liste des véhicules */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">Nom</th>
              <th className="px-6 py-3 text-left">Immatriculation</th>
              <th className="px-6 py-3 text-left">Type</th>
              <th className="px-6 py-3 text-left">Capacité</th>
              <th className="px-6 py-3 text-left">Statut</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((vehicle: any) => (
              <tr key={vehicle.id} className="border-t">
                <td className="px-6 py-4">{vehicle.name}</td>
                <td className="px-6 py-4">{vehicle.registration}</td>
                <td className="px-6 py-4">{vehicle.type}</td>
                <td className="px-6 py-4">{vehicle.capacity} places</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    vehicle.status === 'available' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {vehicle.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handleDelete(vehicle.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### 4. Intégration Stripe Checkout

**Fichier** : `client/src/components/SubscriptionCheckout.tsx`

```typescript
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

export function SubscriptionCheckout({ plan }: { plan: string }) {
  const handleSubscribe = async (interval: 'month' | 'year') => {
    const response = await fetch('/api/stripe/create-subscription', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ plan, interval })
    });
    
    const { url } = await response.json();
    
    // Rediriger vers Stripe Checkout
    window.location.href = url;
  };

  return (
    <div className="space-y-4">
      <button 
        onClick={() => handleSubscribe('month')}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg w-full"
      >
        S'abonner mensuellement
      </button>
      
      <button 
        onClick={() => handleSubscribe('year')}
        className="bg-green-600 text-white px-6 py-3 rounded-lg w-full"
      >
        S'abonner annuellement (2 mois gratuits)
      </button>
    </div>
  );
}
```

---

## 🔗 Intégrations externes

### 1. Stripe

#### Configuration Dashboard
1. Aller sur https://dashboard.stripe.com
2. Créer les produits et prix :
   ```
   Essentiel Monthly : price_essentiel_monthly
   Essentiel Yearly  : price_essentiel_yearly
   Pro Monthly       : price_pro_monthly
   Pro Yearly        : price_pro_yearly
   Premium Monthly   : price_premium_monthly
   Premium Yearly    : price_premium_yearly
   ```
3. Configurer webhook :
   - URL : `https://votre-domaine.com/api/stripe/webhook`
   - Events : 
     - `checkout.session.completed`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`

#### Test Webhook local
```bash
# Installer Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks
stripe listen --forward-to localhost:5000/api/stripe/webhook
```

### 2. SendGrid

#### Configuration
1. Créer compte sur https://sendgrid.com
2. Générer API Key (Settings > API Keys)
3. Vérifier sender email (Settings > Sender Authentication)
4. Configurer templates (optional)

#### Optimisation quota
- Réserver pour emails critiques uniquement
- Utiliser transactionnels pas marketing
- Monitorer usage sur dashboard

### 3. API Adresse Française

- **URL** : https://api-adresse.data.gouv.fr
- **Gratuit** et illimité
- **Documentation** : https://adresse.data.gouv.fr/api-doc/adresse
- Pas de clé API requise

---

## 🔒 Sécurité

### Checklist

- [x] JWT avec secret fort (min 32 caractères)
- [x] Hachage bcrypt des mots de passe
- [x] Validation Zod sur toutes les entrées
- [x] HTTPS en production
- [x] Stripe webhook signature verification
- [x] Rate limiting sur API (à implémenter)
- [ ] CORS configuré correctement
- [ ] Helmet.js pour headers sécurité
- [ ] CSP (Content Security Policy)

### .env sécurité
```bash
# NE JAMAIS committer .env
echo ".env" >> .gitignore

# Utiliser .env.example comme template
cp .env .env.example
# Remplacer valeurs réelles par des placeholders
```

---

## 🧪 Tests

### Tests unitaires (à implémenter)
```bash
npm install --save-dev jest @types/jest
```

```typescript
// server/__tests__/rides.test.ts
describe('Rides API', () => {
  test('should create ride with all fields', async () => {
    const ride = await createRide({
      participantId: 'test',
      eventId: 'test',
      departureAddress: '123 Rue',
      destinationAddress: '456 Ave',
      departureDate: new Date(),
      departureTime: '14:00',
      availableSeats: 4,
      wantsCompensation: true,
      paymentMethod: 'lydia'
    });
    
    expect(ride.paymentMethod).toBe('lydia');
  });
});
```

### Tests E2E (à implémenter)
```bash
npm install --save-dev playwright
```

---

## 🚀 Déploiement

### Production Checklist

1. **Base de données**
   ```bash
   # Production migration
   NODE_ENV=production npm run db:push
   ```

2. **Environnement**
   - Mettre à jour .env avec clés production
   - STRIPE_SECRET_KEY → clé production
   - SENDGRID_API_KEY → vérifié
   - DATABASE_URL → production
   - BASE_URL → domaine production

3. **Build**
   ```bash
   npm run build
   ```

4. **Démarrer**
   ```bash
   npm start
   ```

### Déploiement recommandé

**Option 1 : Vercel (Frontend) + Railway (Backend)**
```bash
# Frontend
vercel --prod

# Backend
railway up
```

**Option 2 : Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

---

## 📊 Monitoring (à implémenter)

### Métriques à suivre
- Nombre d'inscriptions (conducteurs/passagers)
- Taux de matching
- Revenus Stripe
- Utilisation SendGrid
- Erreurs API
- Performance base de données

### Outils recommandés
- **Sentry** : Error tracking
- **LogRocket** : Session replay
- **Stripe Dashboard** : Paiements
- **SendGrid Analytics** : Emails
- **Grafana** : Métriques custom

---

## 🆘 Support

### Problèmes courants

#### Erreur connexion base de données
```bash
# Vérifier DATABASE_URL
echo $DATABASE_URL

# Tester connexion
npm run db:push
```

#### Webhook Stripe non reçu
```bash
# Vérifier endpoint accessible
curl https://votre-domaine.com/api/stripe/webhook

# Vérifier logs Stripe Dashboard
```

#### Emails SendGrid non envoyés
```bash
# Vérifier quota
# https://app.sendgrid.com/statistics

# Vérifier sender vérifié
# Settings > Sender Authentication
```

---

## 📝 Changelog

Voir [CHANGELOG.md](./CHANGELOG.md) pour l'historique complet des versions.

---

**Dernière mise à jour** : 2025-11-10  
**Version** : 2.0.0  
**Auteur** : GenSpark AI Developer
