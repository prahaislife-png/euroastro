// Legal pages: plain-language placeholders. To be reviewed by a lawyer before launch.
// {name}, {address}, {country}, {registration}, {vat}, {email} and {website} are filled from src/lib/business.ts.

export type LegalSection = { heading: string; paragraphs?: string[]; list?: string[] };
export type LegalPage = { title: string; intro: string; sections: LegalSection[] };

export const legal: Record<"terms" | "privacy" | "withdrawal" | "imprint", LegalPage> = {
  terms: {
    title: "Terms of sale",
    intro: "These terms apply when you buy a report or a gift voucher on {website}. They are written to be read.",
    sections: [
      { heading: "Who you are buying from", paragraphs: ["{name}, {address}, {country}. Registration number: {registration}. VAT number: {vat}. Contact: {email}."] },
      { heading: "What we sell", paragraphs: [
        "We sell personal astrology reports as digital content: Your 2027, Europe Map, Portrait and the Couple report, alone or as a bundle, and gift vouchers for them.",
        "Reports are written from the birth details you enter. They are guidance and entertainment. They are not advice on health, money or legal matters, and they do not predict outcomes.",
      ] },
      { heading: "Prices and payment", paragraphs: [
        "Prices are in euros and include VAT. The total you pay is shown before you pay. Payment is handled by Stripe; we do not see or store your card details.",
      ] },
      { heading: "Delivery", paragraphs: [
        "After payment your report is generated and a link is sent to the email address you gave, usually within two minutes. The link opens your order page, where you can read each report and download it as a PDF.",
        "If nothing arrives within an hour, check your spam folder and then write to {email}.",
      ] },
      { heading: "Your right of withdrawal", paragraphs: [
        "As a consumer you normally have 14 days to withdraw from an online purchase. A report is digital content delivered immediately. At checkout you ask us to deliver at once and acknowledge that your right of withdrawal ends when the report is delivered. We record this consent with your order.",
        "Details and the withdrawal form are on the page \"Right of withdrawal\".",
      ] },
      { heading: "If something is wrong", paragraphs: [
        "If your report is faulty, for example made from wrong birth details because of our error or not delivered, tell us at {email}. We will correct it or refund you. Your statutory rights for digital content that does not conform to the contract are not affected.",
      ] },
      { heading: "Your birth details", paragraphs: ["You are responsible for entering correct birth details. If you made a mistake, write to us soon after ordering and we will regenerate the report once, free of charge."] },
      { heading: "Use of the reports", paragraphs: ["Reports are for your personal use. You may share your own report privately. Reselling or republishing our texts is not allowed."] },
      { heading: "Liability", paragraphs: ["We are liable for damage caused by intent or gross negligence, and otherwise as the law requires. Decisions you take after reading a report are your own."] },
      { heading: "Disputes", paragraphs: [
        "These terms are governed by the law of {country}. If you are a consumer, the mandatory consumer protection rules of the country where you live continue to apply.",
        "The European Commission offers an online dispute resolution platform at https://ec.europa.eu/consumers/odr.",
      ] },
    ],
  },
  privacy: {
    title: "Privacy",
    intro: "We collect as little as an order needs, we do not use advertising trackers, and you can have your data deleted at any time.",
    sections: [
      { heading: "Who is responsible", paragraphs: ["{name}, {address}, {country}. Contact for privacy matters: {email}."] },
      { heading: "What we store, and why", list: [
        "Email address and name: to deliver your report and answer you. Legal basis: performing the contract.",
        "Birth date, time and place (and those of a second person for a Couple report or gift): to calculate the report. Legal basis: performing the contract. If you enter another person's details, make sure they agree.",
        "The order: products, amount, VAT, dates and your checkout consent with its timestamp. Legal basis: contract and legal obligations (accounting, proof of consent).",
        "Withdrawal and deletion requests you send us.",
      ] },
      { heading: "What we do not do", list: [
        "No advertising trackers and no advertising cookies.",
        "No selling or renting of your data.",
        "No profiling beyond calculating the chart you asked for.",
      ] },
      { heading: "Free chart and map", paragraphs: [
        "When you use the free chart, map or previews, your birth details are sent to our server to be calculated and are not stored there. They are remembered in your own browser (local storage) so that you do not have to type them again; clearing your browser data removes them.",
        "If you start a checkout but do not pay, the unpaid order and its birth details are deleted automatically within 24 hours.",
      ] },
      { heading: "Cookies and analytics", paragraphs: [
        "We count page views with a cookie-free analytics tool that does not identify you. The only cookie we set is a sign-in cookie when you open \"My reports\" through an email link; it is needed for that function and expires after 30 days.",
      ] },
      { heading: "Who processes data for us", list: [
        "Stripe (payment and VAT calculation). Stripe receives your email and payment details.",
        "Resend (sending emails).",
        "Vercel (hosting) and Neon (database), with data stored in the EU where available.",
      ] },
      { heading: "How long we keep it", paragraphs: [
        "Your reports and birth details are kept so that you can open them again, until you ask us to delete them. Accounting records of a sale are kept for the period the law requires.",
      ] },
      { heading: "Your rights", paragraphs: [
        "You can ask for access, correction, deletion, restriction or a copy of your data, and you can object to processing. Use the \"Delete my data\" link in any of our emails or in the footer, or write to {email}. Deletion removes your email, name, birth details and reports; the bare record of the sale stays, as the law requires.",
        "You also have the right to complain to the data protection authority of your country.",
      ] },
    ],
  },
  withdrawal: {
    title: "Right of withdrawal",
    intro: "This page explains your right to withdraw from a purchase and how to use it.",
    sections: [
      { heading: "Your right", paragraphs: [
        "You have the right to withdraw from a contract concluded online within 14 days without giving a reason. The period runs from the day the contract is concluded.",
      ] },
      { heading: "When the right ends early", paragraphs: [
        "Our reports are digital content that is not supplied on a physical medium. At checkout you tick a box with these words: \"I want my report now, and I understand that I lose my 14-day right to withdraw once it is delivered.\" The box is never ticked for you. Once the report has been delivered with this consent, the right of withdrawal ends. We store the time of your consent with your order and repeat it in your order email.",
        "For a gift voucher, the right of withdrawal ends when the voucher has been redeemed.",
      ] },
      { heading: "How to withdraw", paragraphs: [
        "Use the form \"Withdraw from a purchase\" in the footer of every page and in every order email, or send a clear statement to {email}. You can use the model text below. We confirm receipt by email straight away.",
      ] },
      { heading: "Model withdrawal form", paragraphs: [
        "To {name}, {address}, {email}: I hereby give notice that I withdraw from my contract for the purchase of the following digital content: [report], ordered on [date], order number [number]. Name of consumer, date.",
      ] },
      { heading: "Effects of withdrawal", paragraphs: [
        "If you withdraw validly, we refund all payments received from you without undue delay and at the latest within 14 days of receiving your notice, using the same means of payment you used. Access to the report ends with the refund.",
      ] },
      { heading: "Problems with a report", paragraphs: ["Independently of the right of withdrawal, tell us if a report is faulty. We correct it or refund you."] },
    ],
  },
  imprint: {
    title: "Business identification",
    intro: "Who operates {website}.",
    sections: [
      { heading: "Operator", list: ["Business name: {name}", "Address: {address}", "Country: {country}", "Registration number: {registration}", "VAT number: {vat}"] },
      { heading: "Contact", list: ["Email: {email}", "Website: {website}"] },
      { heading: "Content", paragraphs: [
        "Reports and site texts are guidance and entertainment. They are not advice on health, money or legal matters.",
        "Chart calculations use the open-source astronomy-engine library. Birthplace data comes from GeoNames (CC BY 4.0). Map outlines come from Natural Earth. Fonts: Fraunces, Inter and Noto Sans Symbols (SIL Open Font License).",
      ] },
    ],
  },
};
