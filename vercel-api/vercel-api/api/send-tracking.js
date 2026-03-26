// ═══════════════════════════════════════════════════════════
// TAPIS ATLAS — Envoyer email de suivi au client
// Appelé depuis le tableau de bord admin
// ═══════════════════════════════════════════════════════════
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://www.tapisatlas.fr');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  // Vérification admin simple
  const auth = req.headers['authorization'];
  if (auth !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return res.status(401).json({ error: 'Non autorisé' });
  }

  const { orderRef, customerEmail, customerName, trackingNumber, carrier, estimatedDelivery } = req.body;

  if (!customerEmail || !orderRef) {
    return res.status(400).json({ error: 'Email et référence requis' });
  }

  try {
    await resend.emails.send({
      from:    'Tapis Atlas <contact@tapisatlas.fr>',
      to:      customerEmail,
      subject: `🚚 Votre tapis est en chemin — Commande #${orderRef}`,
      html: `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#F7F2EA;font-family:'Helvetica Neue',Arial,sans-serif">
<div style="max-width:600px;margin:0 auto;background:#FDFAF5">
  <div style="background:#1A1208;padding:36px 40px;text-align:center">
    <div style="font-family:'Georgia',serif;font-size:22px;letter-spacing:7px;text-transform:uppercase;color:#FDFAF5;margin-bottom:4px">TAPIS ATLAS</div>
    <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:#D4A84A">Maison de Tapis · Maroc</div>
  </div>
  <div style="padding:40px;text-align:center;border-bottom:1px solid #EDE5D8">
    <div style="font-size:48px;margin-bottom:16px">🚚</div>
    <h1 style="font-family:'Georgia',serif;font-size:26px;font-weight:400;color:#1A1208;margin:0 0 10px">Votre tapis est expédié !</h1>
    <p style="font-size:14px;color:#7A6A52;font-weight:300;margin:0">Bonjour ${customerName || ''}, votre commande <strong style="color:#9A6E28">#${orderRef}</strong> est en route.</p>
  </div>
  <div style="padding:32px 40px">
    <div style="background:#EDE5D8;padding:24px;margin-bottom:24px">
      <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#9A6E28;margin-bottom:12px">Informations de suivi</div>
      <div style="font-size:14px;color:#1A1208;line-height:2;font-weight:300">
        <strong>Transporteur :</strong> ${carrier || 'DHL / FedEx'}<br>
        <strong>N° de suivi :</strong> <span style="font-family:monospace;color:#9A6E28;font-size:15px">${trackingNumber || '—'}</span><br>
        <strong>Livraison estimée :</strong> ${estimatedDelivery || '5 à 10 jours ouvrés'}
      </div>
    </div>
    <p style="font-size:13px;color:#7A6A52;font-weight:300;line-height:1.8">Votre tapis est soigneusement emballé avec son <strong style="color:#1A1208">certificat d'authenticité nominatif</strong>. Vous pouvez suivre votre colis directement sur le site du transporteur avec le numéro ci-dessus.</p>
  </div>
  <div style="padding:24px 40px;background:#EDE5D8;text-align:center">
    <p style="font-size:11px;color:#7A6A52;font-weight:300;margin:0 0 8px">Des questions ?</p>
    <a href="mailto:contact@tapisatlas.fr" style="color:#9A6E28;font-size:12px">contact@tapisatlas.fr</a>
    <span style="color:#A8947A;margin:0 8px">·</span>
    <a href="https://wa.me/33781155123" style="color:#25D366;font-size:12px">WhatsApp +33 7 81 15 51 23</a>
  </div>
</div>
</body></html>`,
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Send tracking error:', err);
    return res.status(500).json({ error: err.message });
  }
};
