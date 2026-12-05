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

export async function sendOrderEmail(orderId: string): Promise<void> {
  const row = await queryOne<{
    number: string; locale: string; items: OrderItem[]; customer_id: string;
    email: string | null; name: string | null; consent_at: Date | null;
  }>(
    `SELECT o.number, o.locale, o.items, o.customer_id, c.email, c.name,
            (SELECT min(given_at) FROM consents WHERE order_id = o.id) AS consent_at
       FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.id = $1`,
    [orderId],
  );
  if (!row?.email) throw new Error("Order has no deliverable email");
  const locale = toLocale(row.locale);
  const m = getMessages(locale);
  const reports = itemsReports(row.items);
  const plural = reports.length > 1;
  const number = `#${row.number}`;
  const blocks: Block[] = [
    para(fmt(m.email.order.hello, { name: row.name ?? "" })),
    para(fmt(plural ? m.email.order.introPlural : m.email.order.intro, { number })),
    list(reports.map((r) => m.products[r].name)),
    button(m.email.order.open, orderUrl(orderId)),
    para(m.email.order.pdf),
    para(m.email.order.keep),
  ];
  if (row.consent_at) {
    const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
      dateStyle: "long", timeStyle: "short", timeZone: "UTC",
    }).format(row.consent_at) + " UTC";
    blocks.push(para(fmt(m.email.order.consentNote, { date })));
  }
  const { html, text } = layout(locale, blocks, {
    withdraw: withdrawUrl(row.number),
    erase: eraseUrl(row.customer_id),
  });
  await sendEmail({
    to: row.email,
    subject: plural ? m.email.order.subjectPlural : m.email.order.subject,
    html,
    text,
  });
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

export async function customerLocale(customerId: string): Promise<Locale> {
  const rows = await query<{ locale: string }>("SELECT locale FROM customers WHERE id = $1", [customerId]);
  return toLocale(rows[0]?.locale);
}
