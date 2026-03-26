# 🚀 TAPIS ATLAS — Guide de déploiement Vercel

## Structure du projet
```
vercel-api/
├── api/
│   ├── create-payment.js    ← Crée un paiement Stripe
│   ├── webhook-stripe.js    ← Reçoit les confirmations Stripe + envoie les emails
│   └── send-tracking.js     ← Envoie le numéro de suivi au client
├── package.json
├── vercel.json
└── GUIDE.md
```

---

## ÉTAPE 1 — Créer le projet sur Vercel

1. Allez sur **vercel.com** → connectez-vous
2. Cliquez **"Add New Project"**
3. Choisissez **"Import Git Repository"** → ou utilisez **Vercel CLI**
4. Ou plus simple : **glissez-déposez** le dossier `vercel-api` directement sur vercel.com/new

---

## ÉTAPE 2 — Configurer les variables d'environnement

Dans Vercel → votre projet → **Settings → Environment Variables**, ajoutez :

| Variable | Valeur |
|----------|--------|
| `STRIPE_SECRET_KEY` | `sk_live_...` (votre clé secrète Stripe) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` (généré à l'étape 4) |
| `RESEND_API_KEY` | `re_...` (votre nouvelle clé Resend) |
| `ADMIN_SECRET` | Un mot de passe secret de votre choix |

---

## ÉTAPE 3 — Déployer

Vercel déploie automatiquement. Vous aurez une URL comme :
```
https://tapisatlas-api.vercel.app
```

---

## ÉTAPE 4 — Configurer le Webhook Stripe

1. Allez sur **dashboard.stripe.com** → Développeurs → Webhooks
2. Cliquez **"Ajouter un endpoint"**
3. URL : `https://tapisatlas-api.vercel.app/api/webhook-stripe`
4. Événements : sélectionnez `payment_intent.succeeded`
5. Copiez le **Webhook Secret** (`whsec_...`) → ajoutez dans Vercel env vars

---

## ÉTAPE 5 — Configurer Resend (domaine)

1. Allez sur **resend.com** → Domains → Add Domain → `tapisatlas.fr`
2. Ajoutez les enregistrements DNS sur Hostinger (MX, TXT, DKIM)
3. Attendez la vérification (quelques minutes)
4. Créez une nouvelle clé API → ajoutez dans Vercel

---

## ÉTAPE 6 — Mettre à jour la page paiement

Dans `panier/paiement/index.html`, remplacez :
```javascript
var VERCEL_API = 'https://tapisatlas-api.vercel.app';
```

---

## URLs de l'API

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/api/create-payment` | POST | Crée un Payment Intent Stripe |
| `/api/webhook-stripe` | POST | Webhook Stripe (auto) |
| `/api/send-tracking` | POST | Envoie le suivi au client |

---

## Test

Une fois déployé, testez avec une carte de test Stripe :
- Carte : `4242 4242 4242 4242`
- Date : n'importe quelle date future
- CVV : `123`
