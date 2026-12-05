// English source text. Every user-facing string goes through this file so that
// German and French can be added as sibling files with the same shape.

export const en = {
  brand: "Euroastro",
  products: {
    year2027: { name: "Your 2027", short: "Your personal year ahead, month by month." },
    map: { name: "Europe Map", short: "Where in Europe your chart comes alive." },
    portrait: { name: "Portrait", short: "Your birth chart, read in plain language." },
    couple: { name: "Couple report", short: "Two charts side by side: how you fit." },
    bundle: { name: "Bundle: Europe Map, Your 2027 and Portrait", short: "All three personal reports." },
    addon: "Add-on: {report}",
  },
  consent: {
    // EU consumer law wording. Do not change without legal review.
    immediateDelivery:
      "I want my report now, and I understand that I lose my 14-day right to withdraw once it is delivered.",
  },
  report: {
    kicker2027: "Your year ahead",
    kickerPortrait: "Birth chart reading",
    kickerCouple: "Two charts compared",
    kickerMap: "Astrocartography",
    forName: "Prepared for {name}",
    sun: "Sun", moon: "Moon", rising: "Rising",
    needsTime: "Needs birth time",
    wheelOf: "Birth chart of {name}",
    solar: "solar", lunar: "lunar",
    house: "house",
    retrograde: "retrograde",
  },
  disclaimer:
    "Euroastro reports are guidance and entertainment. They are not advice on health, money or legal matters, and they do not predict outcomes.",
  footer: {
    withdraw: "Withdraw from a purchase",
    deleteData: "Delete my data",
    terms: "Terms",
    privacy: "Privacy",
    withdrawal: "Right of withdrawal",
    imprint: "Business identification",
  },
  email: {
    order: {
      subject: "Your Euroastro report is ready",
      subjectPlural: "Your Euroastro reports are ready",
      hello: "Hello {name},",
      intro: "Thank you for your order {number}. Your report is ready to read:",
      introPlural: "Thank you for your order {number}. Your reports are ready to read:",
      open: "Open my order",
      pdf: "Each report can be read on screen or downloaded as a PDF from that page.",
      keep: "Keep this email: the link above is your private key to the order.",
      consentNote:
        "You asked for immediate delivery at checkout on {date} and acknowledged that the 14-day right to withdraw ends once the report is delivered.",
    },
    withdrawalOwner: {
      subject: "Withdrawal request from {name}",
      intro: "A customer has sent a withdrawal request through the website.",
    },
    withdrawalCustomer: {
      subject: "We received your withdrawal request",
      body: "Hello {name}, we have received your withdrawal request and will reply by email as soon as possible, at the latest within 14 days.",
    },
    erased: {
      subject: "Your data has been deleted",
      body: "We have deleted your email address, name, birth details and reports. We keep only the bare record of the sale (amount, date and your checkout consent), which the law requires us to keep. This is the last email you will receive from us.",
    },
    eraseLink: {
      subject: "Confirm deleting your Euroastro data",
      body: "Someone asked us to delete the data linked to this email address. If that was you, confirm with the button below. If not, ignore this email and nothing happens.",
      button: "Delete my data",
    },
    footer: {
      withdraw: "Withdraw from a purchase",
      deleteData: "Delete my data",
      sentBy: "Sent by Euroastro because of an order or request you made.",
    },
    labels: { name: "Name", email: "Email", order: "Order", message: "Message", received: "Received" },
  },
};

export type Messages = typeof en;
