import { env } from "./env";
import { escapeHtml, sendEmail } from "./email";
import { query, queryOne } from "./db";
import { signToken } from "./tokens";
import { itemsReports, type OrderItem } from "./products";
import { defaultLocale, fmt, getMessages, localePath, toLocale, type Locale } from "@/i18n";

export function orderUrl(orderId: string, locale: Locale = defaultLocale): string {
  return `${env.appUrl}${localePath(locale, `/order/${orderId}`)}?t=${signToken("order", orderId)}`;
}
export function eraseUrl(customerId: string, locale: Locale = defaultLocale): string {
  return `${env.appUrl}${localePath(locale, "/delete-my-data")}?c=${customerId}&t=${signToken("erase", customerId)}`;
}
export function withdrawUrl(orderNumber?: string, locale: Locale = defaultLocale): string {
  return `${env.appUrl}${localePath(locale, "/withdraw")}${orderNumber ? `?order=${encodeURIComponent(orderNumber)}` : ""}`;
}

type Block = { text: string; html: string };

function para(text: string): Block {
  return { text, html: `<p style="margin:0 0 16px">${escapeHtml(text)}</p>` };
}
function button(label: string, url: string): Block {
  return {
    text: `${label}: ${url}`,
    html: `<p style="margin:24px 0"><a href="${escapeHtml(url)}" style="background:#1b1a3a;color:#ffffff;text-decoration:none;padding:14px 22px;border-radius:8px;display:inline-block;font-weight:600">${escapeHtml(label)}</a></p>`,
  };
}
function list(items: string[]): Block {
  return {
    text: items.map((i) => `- ${i}`).join("\n"),
    html: `<ul style="margin:0 0 16px;padding-left:20px">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`,
  };
}

/** Wraps blocks in the shared layout. Every email carries the withdrawal and delete-my-data links. */
function layout(
  locale: Locale,
  blocks: Block[],
  links: { withdraw: string; erase?: string },
): { html: string; text: string } {
  const m = getMessages(locale);
  const footerLinks = [
    { label: m.email.footer.withdraw, url: links.withdraw },
    ...(links.erase ? [{ label: m.email.footer.deleteData, url: links.erase }] : []),
  ];
  const html = `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f6f4ef;font-family:Georgia,'Times New Roman',serif;color:#1b1a3a;font-size:16px;line-height:1.55">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:20px;font-weight:700;letter-spacing:.04em;margin:0 0 24px">${escapeHtml(m.brand)}</p>
${blocks.map((b) => b.html).join("\n")}
<hr style="border:0;border-top:1px solid #d9d4c7;margin:32px 0 16px">
<p style="font-size:13px;color:#5b5a6e;margin:0 0 8px">${footerLinks
    .map((l) => `<a href="${escapeHtml(l.url)}" style="color:#5b5a6e">${escapeHtml(l.label)}</a>`)
    .join(" &nbsp;·&nbsp; ")}</p>
<p style="font-size:13px;color:#5b5a6e;margin:0 0 8px">${escapeHtml(m.disclaimer)}</p>
<p style="font-size:13px;color:#5b5a6e;margin:0">${escapeHtml(m.email.footer.sentBy)}</p>
</div></body></html>`;
  const text = [
    ...blocks.map((b) => b.text),
    "--",
    ...footerLinks.map((l) => `${l.label}: ${l.url}`),
    m.disclaimer,
    m.email.footer.sentBy,
  ].join("\n\n");
  return { html, text };
}

export function giftOrderUrl(orderId: string, locale: Locale = defaultLocale): string {
  return `${env.appUrl}${localePath(locale, `/order/${orderId}`)}?g=${signToken("gift", orderId)}`;
}
export function redeemUrl(code: string, locale: Locale = defaultLocale): string {
  return `${env.appUrl}${localePath(locale, `/redeem/${code}`)}`;
}

/** "Your report is ready". For a redeemed gift it goes to the recipient, with the recipient's own link. */
export async function sendOrderEmail(orderId: string): Promise<void> {
  const row = await queryOne<{
    number: string; locale: string; items: OrderItem[]; customer_id: string;
    email: string | null; name: string | null; consent_at: Date | null;
    gift_customer_id: string | null; gift_email: string | null; gift_name: string | null;
  }>(
    `SELECT o.number, o.locale, o.items, o.customer_id, c.email, c.name,
            (SELECT min(given_at) FROM consents WHERE order_id = o.id) AS consent_at,
            rc.id AS gift_customer_id, rc.email AS gift_email, rc.name AS gift_name
       FROM orders o JOIN customers c ON c.id = o.customer_id
       LEFT JOIN vouchers v ON v.order_id = o.id AND v.redeemed_at IS NOT NULL
       LEFT JOIN customers rc ON rc.id = v.recipient_customer_id
      WHERE o.id = $1`,
    [orderId],
  );
  const gift = !!row?.gift_customer_id;
  const to = gift ? row!.gift_email : row?.email;
  if (!row || !to) throw new Error("Order has no deliverable email");
  const locale = toLocale(row.locale);
  const m = getMessages(locale);
  const reports = itemsReports(row.items);
  const plural = reports.length > 1;
  const number = `#${row.number}`;
  const blocks: Block[] = [
    para(fmt(m.email.order.hello, { name: (gift ? row.gift_name : row.name) ?? "" })),
    para(fmt(plural ? m.email.order.introPlural : m.email.order.intro, { number })),
    list(reports.map((r) => m.products[r].name)),
    button(m.email.order.open, gift ? giftOrderUrl(orderId, locale) : orderUrl(orderId, locale)),
    para(m.email.order.pdf),
    para(m.email.order.keep),
  ];
  if (row.consent_at && !gift) {
    const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
      dateStyle: "long", timeStyle: "short", timeZone: "UTC",
    }).format(row.consent_at) + " UTC";
    blocks.push(para(fmt(m.email.order.consentNote, { date })));
  }
  const { html, text } = layout(locale, blocks, {
    withdraw: withdrawUrl(row.number, locale),
    erase: eraseUrl(gift ? row.gift_customer_id! : row.customer_id, locale),
  });
  await sendEmail({ to, subject: plural ? m.email.order.subjectPlural : m.email.order.subject, html, text });
}

export async function sendWithdrawalEmails(request: {
  id: string; name: string; email: string; orderRef: string | null; message: string | null;
  locale: Locale; customerId: string | null; createdAt: Date;
}): Promise<void> {
  const m = getMessages(request.locale);
  const l = m.email.labels;
  const details = list([
    `${l.name}: ${request.name}`,
    `${l.email}: ${request.email}`,
    `${l.order}: ${request.orderRef ?? "-"}`,
    `${l.message}: ${request.message ?? "-"}`,
    `${l.received}: ${request.createdAt.toISOString()}`,
  ]);
  const links = {
    withdraw: withdrawUrl(),
    erase: request.customerId ? eraseUrl(request.customerId) : undefined,
  };
  const owner = layout(request.locale, [para(m.email.withdrawalOwner.intro), details], links);
  await sendEmail({
    to: env.ownerEmail,
    subject: fmt(m.email.withdrawalOwner.subject, { name: request.name }),
    replyTo: request.email,
    ...owner,
  });
  const customer = layout(
    request.locale,
    [para(fmt(m.email.withdrawalCustomer.body, { name: request.name })), details],
    links,
  );
  await sendEmail({ to: request.email, subject: m.email.withdrawalCustomer.subject, ...customer });
}

/** Sent just before the address itself is deleted. */
export async function sendErasedEmail(email: string, locale: Locale): Promise<void> {
  const m = getMessages(locale);
  const mail = layout(locale, [para(m.email.erased.body)], { withdraw: withdrawUrl() });
  await sendEmail({ to: email, subject: m.email.erased.subject, ...mail });
}

/** Answer to a delete-my-data request made with only an email address. */
export async function sendEraseLinkEmail(email: string, url: string, locale: Locale): Promise<void> {
  const m = getMessages(locale);
  const mail = layout(locale, [para(m.email.eraseLink.body), button(m.email.eraseLink.button, url)], {
    withdraw: withdrawUrl(),
    erase: url,
  });
  await sendEmail({ to: email, subject: m.email.eraseLink.subject, ...mail });
}

export async function sendLoginEmail(email: string, url: string, customerId: string, locale: Locale): Promise<void> {
  const m = getMessages(locale);
  const mail = layout(locale, [para(m.email.login.body), button(m.email.login.button, url)], {
    withdraw: withdrawUrl(undefined, locale), erase: eraseUrl(customerId, locale),
  });
  await sendEmail({ to: email, subject: m.email.login.subject, ...mail });
}

type VoucherMail = { id: string; code: string; recipient_name: string | null; deliver_on: string };
const giftProduct = (items: OrderItem[], m: ReturnType<typeof getMessages>) =>
  items[0]?.sku === "bundle" ? m.products.bundle.name : m.products[items[0].reports[0]].name;
const longDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** To the buyer of a gift: receipt and a link to the printable card. */
export async function sendGiftBuyerEmail(orderId: string, voucher: VoucherMail, locale: Locale): Promise<void> {
  const row = await queryOne<{ number: string; customer_id: string; email: string | null }>(
    "SELECT o.number, o.customer_id, c.email FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.id = $1",
    [orderId],
  );
  if (!row?.email) throw new Error("Gift order has no buyer email");
  const m = getMessages(locale);
  const vars = { name: voucher.recipient_name ?? "", number: `#${row.number}`, date: longDate(voucher.deliver_on, locale) };
  const mail = layout(locale, [para(fmt(m.email.giftBuyer.body, vars)), button(m.email.giftBuyer.button, orderUrl(orderId, locale))], {
    withdraw: withdrawUrl(row.number, locale), erase: eraseUrl(row.customer_id, locale),
  });
  await sendEmail({ to: row.email, subject: fmt(m.email.giftBuyer.subject, vars), ...mail });
}

/** To the recipient of a gift, on the delivery date: the voucher and how to redeem it. */
export async function sendGiftRecipientEmail(voucherId: string): Promise<void> {
  const row = await queryOne<{
    code: string; recipient_email: string | null; message: string | null; locale: string; items: OrderItem[]; buyer: string | null;
  }>(
    `SELECT v.code, v.recipient_email, v.message, o.locale, o.items, c.name AS buyer
       FROM vouchers v JOIN orders o ON o.id = v.order_id JOIN customers c ON c.id = o.customer_id WHERE v.id = $1`,
    [voucherId],
  );
  if (!row?.recipient_email) throw new Error("Voucher has no recipient email");
  const locale = toLocale(row.locale);
  const m = getMessages(locale);
  const vars = { from: row.buyer ?? m.brand, product: giftProduct(row.items, m) };
  const blocks: Block[] = [para(fmt(m.email.giftRecipient.body, vars))];
  if (row.message) blocks.push(para(fmt(m.email.giftRecipient.message, { message: row.message })));
  blocks.push(button(m.email.giftRecipient.button, redeemUrl(row.code, locale)));
  const mail = layout(locale, blocks, { withdraw: withdrawUrl(undefined, locale) });
  await sendEmail({ to: row.recipient_email, subject: fmt(m.email.giftRecipient.subject, vars), ...mail });
}

export async function customerLocale(customerId: string): Promise<Locale> {
  const rows = await query<{ locale: string }>("SELECT locale FROM customers WHERE id = $1", [customerId]);
  return toLocale(rows[0]?.locale);
}
