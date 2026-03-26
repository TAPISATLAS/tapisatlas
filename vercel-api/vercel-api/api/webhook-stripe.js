// ═══════════════════════════════════════════════════════════
// TAPIS ATLAS — Webhook Stripe + Email Resend + Facture PDF
// ═══════════════════════════════════════════════════════════
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

// ── Formatter prix ────────────────────────────────────────
function fmt(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n / 100);
}
function fmtDate(d) {
  return new Date(d * 1000).toLocaleDateString('fr-FR', { year:'numeric', month:'long', day:'numeric' });
}

// ── Générer facture HTML (sera convertie en email riche) ──
function generateInvoiceHTML(order) {
  const { ref, date, customer, items, subtotal, shipping, discount, total, method } = order;
  const itemsRows = (items || []).map(item => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #F0EBE0;font-family:'Georgia',serif;font-size:14px;color:#1A1208">${item.name || 'Tapis'}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #F0EBE0;font-size:13px;color:#7A6A52">${item.tribe || ''}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #F0EBE0;font-size:13px;color:#7A6A52">${item.size || '—'}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #F0EBE0;font-size:14px;color:#9A6E28;font-family:'Georgia',serif;text-align:right">${fmt((item.price || 0) * 100)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Facture ${ref}</title></head>
<body style="margin:0;padding:0;background:#F7F2EA;font-family:'Helvetica Neue',Arial,sans-serif">
<div style="max-width:680px;margin:0 auto;background:#FDFAF5">

  <!-- EN-TÊTE -->
  <div style="background:#1A1208;padding:40px 48px;text-align:center">
    <div style="font-family:'Georgia',serif;font-size:24px;letter-spacing:8px;text-transform:uppercase;color:#FDFAF5;margin-bottom:4px">TAPIS ATLAS</div>
    <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:#D4A84A;font-weight:300">Maison de Tapis · Maroc</div>
  </div>

  <!-- BANDE DORÉE -->
  <div style="background:#9A6E28;padding:12px 48px;display:flex;justify-content:space-between;align-items:center">
    <span style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#FDFAF5;font-weight:300">FACTURE</span>
    <span style="font-size:10px;letter-spacing:2px;color:#FDFAF5;font-weight:300">${ref}</span>
  </div>

  <!-- INFOS FACTURE + CLIENT -->
  <div style="padding:40px 48px;display:flex;justify-content:space-between;gap:32px;border-bottom:1px solid #EDE5D8">
    <div>
      <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:#9A6E28;margin-bottom:10px">Émetteur</div>
      <div style="font-size:13px;color:#1A1208;line-height:1.8;font-weight:300">
        <strong style="font-weight:500">Tapis Atlas SARL</strong><br>
        12 Rue des Artisans<br>
        40000 Guéliz, Marrakech<br>
        Maroc<br>
        contact@tapisatlas.fr<br>
        tapisatlas.fr
      </div>
    </div>
    <div>
      <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:#9A6E28;margin-bottom:10px">Facturé à</div>
      <div style="font-size:13px;color:#1A1208;line-height:1.8;font-weight:300">
        <strong style="font-weight:500">${customer.name || ''}</strong><br>
        ${customer.address || ''}<br>
        ${customer.cp || ''} ${customer.city || ''}<br>
        ${customer.country || ''}<br>
        ${customer.email || ''}
      </div>
    </div>
    <div>
      <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:#9A6E28;margin-bottom:10px">Détails</div>
      <div style="font-size:13px;color:#1A1208;line-height:1.8;font-weight:300">
        <strong style="font-weight:500">N° ${ref}</strong><br>
        Date : ${fmtDate(date)}<br>
        Paiement : ${method || 'Carte bancaire'}<br>
        Statut : <span style="color:#27AE60">✓ Payé</span>
      </div>
    </div>
  </div>

  <!-- TABLEAU ARTICLES -->
  <div style="padding:32px 48px">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="background:#EDE5D8">
          <th style="padding:10px 16px;text-align:left;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7A6A52;font-weight:400">Produit</th>
          <th style="padding:10px 16px;text-align:left;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7A6A52;font-weight:400">Tribu</th>
          <th style="padding:10px 16px;text-align:left;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7A6A52;font-weight:400">Taille</th>
          <th style="padding:10px 16px;text-align:right;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7A6A52;font-weight:400">Prix</th>
        </tr>
      </thead>
      <tbody>${itemsRows}</tbody>
    </table>

    <!-- TOTAUX -->
    <div style="margin-top:24px;border-top:1px solid #EDE5D8;padding-top:20px">
      <div style="display:flex;justify-content:flex-end">
        <div style="width:280px">
          <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;color:#7A6A52;font-weight:300">
            <span>Sous-total</span><span>${fmt(subtotal * 100)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;color:#27AE60;font-weight:300">
            <span>Livraison</span><span>${shipping > 0 ? fmt(shipping * 100) : 'Offerte'}</span>
          </div>
          ${discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;color:#27AE60;font-weight:300">
            <span>Code ATLAS10</span><span>-${fmt(discount * 100)}</span>
          </div>` : ''}
          <div style="display:flex;justify-content:space-between;padding:14px 0;border-top:2px solid #9A6E28;margin-top:8px">
            <span style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#1A1208;font-weight:500">Total payé</span>
            <span style="font-family:'Georgia',serif;font-size:22px;color:#9A6E28;font-weight:400">${fmt(total * 100)}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- CERTIF + FOOTER -->
  <div style="background:#EDE5D8;padding:28px 48px;text-align:center">
    <div style="font-size:11px;color:#7A6A52;font-weight:300;line-height:1.8;margin-bottom:16px">
      ✦ Chaque tapis est livré avec son certificat d'authenticité nominatif<br>
      ✦ Retour gratuit sous 14 jours — Satisfait ou remboursé<br>
      ✦ Livraison offerte dans le monde entier
    </div>
    <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#A8947A">
      Tapis Atlas SARL · Marrakech, Maroc · tapisatlas.fr · contact@tapisatlas.fr
    </div>
  </div>

</div>
</body>
</html>`;
}

// ── Email confirmation client ─────────────────────────────
function generateConfirmationEmail(order) {
  const { ref, customer, items, total } = order;
  const itemsList = (items || []).map(i =>
    `<li style="padding:8px 0;border-bottom:1px solid #F0EBE0;font-size:13px;color:#1A1208;font-weight:300">${i.name} — <span style="color:#9A6E28">${new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(i.price)}</span></li>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#F7F2EA;font-family:'Helvetica Neue',Arial,sans-serif">
<div style="max-width:600px;margin:0 auto;background:#FDFAF5">
  <div style="background:#1A1208;padding:36px 40px;text-align:center">
    <div style="font-family:'Georgia',serif;font-size:22px;letter-spacing:7px;text-transform:uppercase;color:#FDFAF5;margin-bottom:4px">TAPIS ATLAS</div>
    <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:#D4A84A">Maison de Tapis · Maroc</div>
  </div>
  <div style="padding:40px 40px 32px;text-align:center;border-bottom:1px solid #EDE5D8">
    <div style="width:60px;height:60px;background:#9A6E28;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:20px">
      <span style="color:white;font-size:24px">✓</span>
    </div>
    <h1 style="font-family:'Georgia',serif;font-size:28px;font-weight:400;color:#1A1208;margin:0 0 10px">Commande confirmée !</h1>
    <p style="font-size:14px;color:#7A6A52;font-weight:300;margin:0">Merci ${customer.name || ''} pour votre confiance.</p>
    <p style="font-size:12px;color:#9A6E28;margin-top:8px;letter-spacing:1px">Référence : <strong>${ref}</strong></p>
  </div>
  <div style="padding:32px 40px">
    <p style="font-size:13px;color:#7A6A52;font-weight:300;line-height:1.8;margin-bottom:24px">Votre commande a été enregistrée et votre paiement validé. Votre tapis sera soigneusement préparé et expédié dans les <strong style="color:#1A1208">2 à 3 jours ouvrés</strong>. Vous recevrez un email avec le numéro de suivi.</p>
    <div style="font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:#9A6E28;margin-bottom:12px">Votre commande</div>
    <ul style="list-style:none;margin:0;padding:0">${itemsList}</ul>
    <div style="margin-top:20px;padding:16px;background:#EDE5D8;display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#1A1208">Total payé</span>
      <span style="font-family:'Georgia',serif;font-size:22px;color:#9A6E28">${new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(total)}</span>
    </div>
  </div>
  <div style="padding:24px 40px;background:#EDE5D8;text-align:center">
    <p style="font-size:11px;color:#7A6A52;font-weight:300;margin:0 0 8px">Des questions ? Contactez-nous :</p>
    <a href="mailto:contact@tapisatlas.fr" style="color:#9A6E28;font-size:12px">contact@tapisatlas.fr</a>
    <span style="color:#A8947A;margin:0 8px">·</span>
    <a href="https://wa.me/33781155123" style="color:#25D366;font-size:12px">WhatsApp</a>
  </div>
</div>
</body></html>`;
}

// ── HANDLER PRINCIPAL ─────────────────────────────────────
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // Vérifier la signature Stripe
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  // Traiter seulement les paiements réussis
  if (event.type !== 'payment_intent.succeeded') {
    return res.status(200).json({ received: true });
  }

  const pi = event.data.object;
  const meta = pi.metadata || {};

  // Reconstruire la commande depuis les metadata Stripe
  let items = [];
  try { items = JSON.parse(meta.items || '[]'); } catch(e) {}

  const order = {
    ref:      meta.orderRef || `TA-${Date.now().toString(36).toUpperCase()}`,
    date:     pi.created,
    customer: {
      name:    meta.customerName || '',
      email:   pi.receipt_email || meta.customerEmail || '',
      address: meta.address || '',
      cp:      meta.cp || '',
      city:    meta.city || '',
      country: meta.country || 'FR',
    },
    items,
    subtotal: (pi.amount / 100) * 1, // approximation
    shipping: 0,
    discount: 0,
    total:    pi.amount / 100,
    method:   'Carte bancaire (Stripe)',
  };

  try {
    const invoiceHTML  = generateInvoiceHTML(order);
    const confirmHTML  = generateConfirmationEmail(order);

    // ── 1. Email au CLIENT ──────────────────────────────
    if (order.customer.email) {
      await resend.emails.send({
        from:    'Tapis Atlas <contact@tapisatlas.fr>',
        to:      order.customer.email,
        subject: `✓ Votre commande Tapis Atlas #${order.ref} est confirmée`,
        html:    confirmHTML,
        attachments: [{
          filename:   `Facture-TapisAtlas-${order.ref}.html`,
          content:    Buffer.from(invoiceHTML).toString('base64'),
          contentType:'text/html',
        }],
      });
    }

    // ── 2. Email à VOUS (notification nouvelle commande) ─
    await resend.emails.send({
      from:    'Tapis Atlas Commandes <contact@tapisatlas.fr>',
      to:      'contact@tapisatlas.fr',
      subject: `🛒 Nouvelle commande #${order.ref} — ${new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(order.total)}`,
      html: `<div style="font-family:Arial,sans-serif;padding:24px;max-width:600px">
        <h2 style="color:#9A6E28">Nouvelle commande reçue !</h2>
        <p><strong>Référence :</strong> ${order.ref}</p>
        <p><strong>Client :</strong> ${order.customer.name} (${order.customer.email})</p>
        <p><strong>Total :</strong> ${new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(order.total)}</p>
        <p><strong>Articles :</strong> ${items.map(i => i.name).join(', ')}</p>
        <p><strong>Adresse :</strong> ${order.customer.address}, ${order.customer.cp} ${order.customer.city}</p>
        <hr>
        <p><a href="https://www.tapisatlas.fr/admin/" style="background:#1A1208;color:white;padding:10px 20px;text-decoration:none;display:inline-block">Voir dans l'admin →</a></p>
      </div>`,
    });

    console.log(`✓ Commande ${order.ref} traitée — emails envoyés`);
    return res.status(200).json({ received: true, ref: order.ref });

  } catch (err) {
    console.error('Email error:', err);
    return res.status(500).json({ error: err.message });
  }
};
