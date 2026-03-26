// ═══════════════════════════════════════════════════════════
// TAPIS ATLAS — API Stripe : Créer un Payment Intent
// Vercel Serverless Function
// ═══════════════════════════════════════════════════════════
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', 'https://www.tapisatlas.fr');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { amount, currency, orderRef, customerEmail, customerName, items } = req.body;

    if (!amount || amount < 100) {
      return res.status(400).json({ error: 'Montant invalide' });
    }

    // Créer le Payment Intent Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount:   Math.round(amount), // en centimes
      currency: currency || 'eur',
      metadata: {
        orderRef:     orderRef || '',
        customerName: customerName || '',
        customerEmail:customerEmail || '',
        items:        JSON.stringify(items || []).slice(0, 500),
        source:       'tapisatlas.fr',
      },
      receipt_email: customerEmail || undefined,
      description:   `Tapis Atlas — Commande ${orderRef}`,
    });

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });

  } catch (err) {
    console.error('Stripe error:', err);
    return res.status(500).json({ error: err.message });
  }
};
