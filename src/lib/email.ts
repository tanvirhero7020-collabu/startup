import nodemailer from 'nodemailer';
import type {OrderRecord, OrderStatus} from '../types/store.ts';

export interface EmailDispatchResult {
  adminSent: boolean;
  customerSent: boolean;
  mode: 'live' | 'preview';
}

interface StoreEmailContext {
  shopName: string;
  supportPhone: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(raw: unknown): raw is string {
  return typeof raw === 'string' && EMAIL_RE.test(raw.trim());
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hasEmailProviderConfigured(): boolean {
  return Boolean(
    process.env['RESEND_API_KEY']?.trim() ||
      process.env['BREVO_API_KEY']?.trim() ||
      (process.env['SMTP_USER']?.trim() && process.env['SMTP_PASS']?.trim()) ||
      process.env['EMAIL_WEBHOOK_URL']?.trim(),
  );
}

async function sendRawEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<'live' | 'unconfigured' | 'failed'> {
  if (!isValidEmail(params.to)) return 'failed';
  if (!hasEmailProviderConfigured()) return 'unconfigured';

  const resendKey = process.env['RESEND_API_KEY']?.trim();
  const brevoKey = process.env['BREVO_API_KEY']?.trim();
  const smtpUser = process.env['SMTP_USER']?.trim();
  const smtpPass = process.env['SMTP_PASS']?.trim();
  const smtpHost = process.env['SMTP_HOST']?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env['SMTP_PORT'] || 465);
  const smtpSecure =
    process.env['SMTP_SECURE'] !== undefined
      ? process.env['SMTP_SECURE'] !== 'false'
      : smtpPort === 465;
  const webhookUrl = process.env['EMAIL_WEBHOOK_URL']?.trim();
  const webhookAuth = process.env['EMAIL_WEBHOOK_AUTH']?.trim();
  const fromAddress =
    process.env['EMAIL_FROM']?.trim() ||
    smtpUser ||
    'no-reply@example.com';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    // 1. Resend API
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [params.to.trim()],
          subject: params.subject,
          text: params.text,
          html: params.html,
          ...(params.replyTo && isValidEmail(params.replyTo)
            ? {reply_to: params.replyTo.trim()}
            : {}),
        }),
        signal: controller.signal,
      });
      if (res.ok) return 'live';
      console.warn('Resend email failed with HTTP', res.status);
      return 'failed';
    }

    // 2. Brevo API
    if (brevoKey) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: {email: fromAddress},
          to: [{email: params.to.trim()}],
          subject: params.subject,
          textContent: params.text,
          htmlContent: params.html,
          ...(params.replyTo && isValidEmail(params.replyTo)
            ? {replyTo: {email: params.replyTo.trim()}}
            : {}),
        }),
        signal: controller.signal,
      });
      if (res.ok) return 'live';
      console.warn('Brevo email failed with HTTP', res.status);
      return 'failed';
    }

    // 3. SMTP (Gmail App Password, Hostinger, cPanel, Zoho, etc.)
    if (smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        connectionTimeout: 4000,
        greetingTimeout: 4000,
        socketTimeout: 4500,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: fromAddress,
        to: params.to.trim(),
        subject: params.subject,
        text: params.text,
        html: params.html,
        ...(params.replyTo && isValidEmail(params.replyTo)
          ? {replyTo: params.replyTo.trim()}
          : {}),
      });
      return 'live';
    }

    // 4. Generic Webhook Email Gateway
    if (webhookUrl) {
      const headers: Record<string, string> = {'Content-Type': 'application/json'};
      if (webhookAuth) headers['Authorization'] = webhookAuth;
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          from: fromAddress,
          to: params.to.trim(),
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
        signal: controller.signal,
      });
      if (res.ok) return 'live';
      console.warn('Email webhook failed with HTTP', res.status);
      return 'failed';
    }

    return 'unconfigured';
  } catch (err) {
    console.warn('Email dispatch error:', err);
    return 'failed';
  } finally {
    clearTimeout(timeout);
  }
}

function buildOrderEmailContent(
  order: OrderRecord,
  context: StoreEmailContext,
  audience: 'admin' | 'customer',
  customerEmail?: string,
) {
  const paymentLabel =
    order.paymentMethod === 'prepay' ? 'Pre-payment (15% Savings)' : 'Cash on Delivery (COD)';
  const zoneLabel = order.deliveryArea === 'inside_dhaka' ? 'Inside Dhaka' : 'Outside Dhaka';
  const etaLabel = order.deliveryArea === 'inside_dhaka' ? '24–48 hours' : '2–4 days';

  const itemsText = order.items
    .map(
      (it) =>
        `- ${it.quantity}x ${it.name}${it.optionLabel ? ` (${it.optionLabel})` : ''} : BDT ${(
          it.unitPrice * it.quantity
        ).toLocaleString()}`,
    )
    .join('\n');

  const itemsRowsHtml = order.items
    .map(
      (it) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;">
          ${escapeHtml(it.name)}${
            it.optionLabel
              ? ` <span style="color:#64748b;font-size:12px;">(${escapeHtml(it.optionLabel)})</span>`
              : ''
          }
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${
          it.quantity
        }</td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;color:#0f172a;">৳${(
          it.unitPrice * it.quantity
        ).toLocaleString()}</td>
      </tr>`,
    )
    .join('');

  const subject =
    audience === 'admin'
      ? `[New Order #${order.id}] ${order.customerName} — ৳${order.total.toLocaleString()} (${context.shopName})`
      : `${context.shopName}: Order #${order.id} Confirmed`;

  const heading =
    audience === 'admin'
      ? `New Order Received: #${order.id}`
      : `Thank you for your order, ${order.customerName}!`;

  const intro =
    audience === 'admin'
      ? `A new order has been placed on ${context.shopName}.`
      : `Your order #${order.id} is confirmed. Estimated delivery: ${etaLabel}.`;

  const text = [
    heading,
    intro,
    '',
    `Order ID: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    ...(customerEmail ? [`Email: ${customerEmail}`] : []),
    `Address: ${order.address}, ${order.city} (${zoneLabel})`,
    `Payment: ${paymentLabel}`,
    '',
    'Items:',
    itemsText,
    '',
    `Subtotal: BDT ${order.subtotal.toLocaleString()}`,
    ...(order.discount > 0 ? [`Pre-pay Discount: -BDT ${order.discount.toLocaleString()}`] : []),
    ...(order.promoCode && (order.promoDiscount ?? 0) > 0
      ? [`Promo (${order.promoCode}): -BDT ${(order.promoDiscount ?? 0).toLocaleString()}`]
      : []),
    `Delivery Fee: ${order.deliveryFee === 0 ? 'Free' : `BDT ${order.deliveryFee}`}`,
    `Total Payable: BDT ${order.total.toLocaleString()}`,
    '',
    `Helpline: ${context.supportPhone}`,
  ].join('\n');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
    <div style="background:#0D2B4E;padding:18px 24px;color:#ffffff;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#f9a8d4;font-weight:700;">${escapeHtml(
        context.shopName,
      )}</div>
      <h2 style="margin:6px 0 0;font-size:20px;line-height:1.3;">${escapeHtml(heading)}</h2>
    </div>
    <div style="padding:20px 24px;font-size:14px;color:#334155;line-height:1.5;">
      <p style="margin:0 0 16px;">${escapeHtml(intro)}</p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;margin-bottom:16px;font-size:13px;">
        <div><strong>Order ID:</strong> ${escapeHtml(order.id)}</div>
        <div><strong>Customer:</strong> ${escapeHtml(order.customerName)}</div>
        <div><strong>Mobile:</strong> ${escapeHtml(order.phone)}</div>
        ${
          customerEmail
            ? `<div><strong>Email:</strong> ${escapeHtml(customerEmail)}</div>`
            : ''
        }
        <div><strong>Delivery:</strong> ${escapeHtml(order.address)}, ${escapeHtml(
          order.city,
        )} (${escapeHtml(zoneLabel)})</div>
        <div><strong>Payment:</strong> ${escapeHtml(paymentLabel)}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px;">
        <thead>
          <tr>
            <th style="text-align:left;padding-bottom:6px;border-bottom:2px solid #cbd5e1;color:#475569;">Item</th>
            <th style="text-align:center;padding-bottom:6px;border-bottom:2px solid #cbd5e1;color:#475569;">Qty</th>
            <th style="text-align:right;padding-bottom:6px;border-bottom:2px solid #cbd5e1;color:#475569;">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsRowsHtml}</tbody>
      </table>
      <div style="font-size:13px;text-align:right;line-height:1.7;">
        <div>Subtotal: <strong>৳${order.subtotal.toLocaleString()}</strong></div>
        ${
          order.discount > 0
            ? `<div style="color:#D90479;">Pre-pay Savings: -৳${order.discount.toLocaleString()}</div>`
            : ''
        }
        ${
          order.promoCode && (order.promoDiscount ?? 0) > 0
            ? `<div style="color:#047857;">Promo (${escapeHtml(
                order.promoCode,
              )}): -৳${(order.promoDiscount ?? 0).toLocaleString()}</div>`
            : ''
        }
        <div>Delivery Charge: <strong>${
          order.deliveryFee === 0 ? 'Free' : `৳${order.deliveryFee}`
        }</strong></div>
        <div style="font-size:16px;color:#0f172a;margin-top:6px;">Total Payable: <strong style="color:#D90479;">৳${order.total.toLocaleString()}</strong></div>
      </div>
      <p style="margin:20px 0 0;font-size:12px;color:#64748b;">Need help? Call or WhatsApp ${escapeHtml(
        context.supportPhone,
      )}.</p>
    </div>
  </div>`;

  return {subject, text, html};
}

export async function sendOrderEmailNotification(
  order: OrderRecord,
  context: StoreEmailContext,
  rawCustomerEmail?: string,
): Promise<EmailDispatchResult> {
  if (!hasEmailProviderConfigured()) {
    return {adminSent: false, customerSent: false, mode: 'preview'};
  }

  const adminEmail =
    process.env['ADMIN_NOTIFY_EMAIL']?.trim() ||
    'tanvirhero7020@gmail.com';
  const customerEmail = isValidEmail(rawCustomerEmail)
    ? rawCustomerEmail.trim()
    : isValidEmail(order.customerEmail)
      ? order.customerEmail.trim()
      : undefined;

  const jobs: Promise<void>[] = [];
  let adminSent = false;
  let customerSent = false;

  if (isValidEmail(adminEmail)) {
    const content = buildOrderEmailContent(order, context, 'admin', customerEmail);
    jobs.push(
      sendRawEmail({
        to: adminEmail,
        replyTo: customerEmail,
        ...content,
      }).then((status) => {
        adminSent = status === 'live';
      }),
    );
  }

  if (customerEmail) {
    const content = buildOrderEmailContent(order, context, 'customer', customerEmail);
    jobs.push(
      sendRawEmail({
        to: customerEmail,
        replyTo: isValidEmail(adminEmail) ? adminEmail : undefined,
        ...content,
      }).then((status) => {
        customerSent = status === 'live';
      }),
    );
  }

  await Promise.allSettled(jobs);

  return {
    adminSent,
    customerSent,
    mode: adminSent || customerSent ? 'live' : 'preview',
  };
}

export async function sendOrderStatusEmailNotification(
  order: OrderRecord,
  newStatus: OrderStatus,
  context: StoreEmailContext,
  rawCustomerEmail?: string,
): Promise<void> {
  if (newStatus !== 'Out for Delivery' && newStatus !== 'Delivered') return;
  const recipient = isValidEmail(rawCustomerEmail) ? rawCustomerEmail.trim() : undefined;
  if (!recipient || !hasEmailProviderConfigured()) return;

  const subject = `${context.shopName}: Order #${order.id} is ${newStatus}`;
  const text =
    newStatus === 'Out for Delivery'
      ? `Hi ${order.customerName}, your order #${order.id} (BDT ${order.total.toLocaleString()}) is out for delivery. Helpline: ${context.supportPhone}`
      : `Hi ${order.customerName}, your order #${order.id} has been delivered. Thank you for shopping with ${context.shopName}!`;
  const html = `<p style="font-family:Arial,sans-serif;font-size:14px;color:#0f172a;">${escapeHtml(
    text,
  )}</p>`;

  await sendRawEmail({to: recipient, subject, text, html}).catch(() => {});
}
