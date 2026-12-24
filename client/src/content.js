// Site copy lives here so the artist (or you) can edit text without touching components.
import {
  Brush,
  CalendarCheck,
  HeartPulse,
  MessagesSquare,
  PenTool,
  ShieldCheck,
  Sparkles,
  Globe2,
} from "lucide-react";

export const hero = {
  eyebrow: "Custom tattoo artist",
  title: ["Ink that carries", "your story."],
  text: "Every piece is drawn by hand, for one person only. Share your idea, and we will turn it into art you will wear for life.",
};

export const trustPoints = [
  {
    icon: PenTool,
    title: "100% custom",
    text: "Drawn from scratch around your idea. No copy-and-paste designs.",
  },
  {
    icon: ShieldCheck,
    title: "Sterile and safe",
    text: "Single-use needles, medical-grade hygiene, every session.",
  },
  {
    icon: Globe2,
    title: "Clients across the US",
    text: "Remote consultations and booking times shown in your own timezone.",
  },
];

export const styleList = [
  "Realism",
  "Blackwork",
  "Fine line",
  "Traditional",
  "Neo-traditional",
  "Japanese",
  "Geometric",
  "Lettering",
  "Watercolor",
  "Cover-ups",
];

export const processSteps = [
  {
    icon: MessagesSquare,
    title: "Consult",
    text: "Tell us your idea in the booking form or live chat. Send references, placement and size.",
  },
  {
    icon: Brush,
    title: "Design",
    text: "Your design is drawn by hand and refined with you until it feels exactly right.",
  },
  {
    icon: CalendarCheck,
    title: "Session",
    text: "Pick a date that suits you. Relax, we handle the rest in a calm, clean studio.",
  },
  {
    icon: HeartPulse,
    title: "Heal",
    text: "Follow the aftercare guide and reach out any time during healing.",
  },
];

export const travel = {
  eyebrow: "Travelling for your tattoo?",
  title: "Book from anywhere in the US.",
  text: "Clients travel in from across the country. Our booking calendar shows every time in your own timezone, and consultations can be done by chat or video before you travel. Tell us where you are coming from and we will help you plan your visit around your session.",
  points: [
    "Times shown in your local timezone",
    "Remote consultation before you fly",
    "Multi-session plans for large pieces",
  ],
};

export const about = {
  headline: "Art first. Always.",
  paragraphs: [
    "I'm a professional tattoo artist with over 10 years of experience, I draw tattoos for people who want something that is truly theirs. Every design starts with a conversation: who you are, what the piece means, and how it should live on your body.",
    "My work spans fine line, blackwork, realism and bold traditional. No matter the style, the rule is the same: the design is drawn for you, it is never reused, and it is never rushed.",
    "The studio is calm, private and spotless. You are welcome to bring a friend, take breaks, and ask as many questions as you like.",
  ],
  values: [
    {
      title: "Drawn for you",
      text: "No templates. Each design is created by hand around your idea.",
    },
    {
      title: "Clean and calm",
      text: "Hospital-grade hygiene, single-use needles, a relaxed private space.",
    },
    {
      title: "Honest advice",
      text: "If a design will not age well or fit the placement, you will hear it before we start.",
    },
  ],
};

/* ------------------------------------------------------------------
   PRICING (edit the numbers here; they are shown on Home, Services and the booking form)
------------------------------------------------------------------- */
export const CURRENCY = "USD";

export const pricingIntro =
  "Every tattoo is priced individually because the final cost depends on the design, size, placement, level of detail, style, estimated hours and number of sessions.";

export const pricingTiers = [
  {
    id: "small",
    title: "Small & simple",
    short: "Up to about 8 cm",
    items: [
      ["Small / simple design", 200],
      ["Small lettering", 200],
      ["Fine-line piece", 250],
      ["Small detailed piece", 300],
    ],
  },
  {
    id: "medium",
    title: "Medium",
    short: "About 8 to 15 cm",
    items: [
      ["Medium custom design", 400],
      ["Medium realism", 500],
      ["Medium portrait", 600],
      ["Detailed custom piece", 700],
    ],
  },
  {
    id: "large",
    title: "Large",
    short: "About 15 to 30 cm",
    items: [
      ["Large custom piece", 800],
      ["Large realism", 1000],
      ["Detailed back / chest piece", 1200],
      ["Large custom artwork", 1500],
    ],
  },
  {
    id: "sleeves",
    title: "Sleeves & large-scale",
    short: "Multi-session projects",
    items: [
      ["Half sleeve", 1200],
      ["Full sleeve", 2500],
      ["Large back piece", 2500],
      ["Large chest piece", 2500],
      ["Japanese-style large piece", 2000],
      ["Full back / large-scale project", 3500],
    ],
    quoteOnly: ["Full bodysuit projects"],
  },
];

export const largeProjectNote =
  "For larger projects, the final price may be calculated from the estimated number of tattoo sessions and the amount of work required. A detailed quote is provided after the artist reviews the design and placement.";

// "From" price and flat deposit for each size the booking form offers
export const sizeGuide = {
  small: { from: 200, deposit: 100 },
  medium: { from: 400, deposit: 150 },
  large: { from: 800, deposit: 250 },
  "extra-large": { from: 1200, deposit: 300 },
};

/* ------------------------------------------------------------------
   BEFORE YOU PAY: the promise that builds trust
------------------------------------------------------------------- */
export const beforePayment = [
  {
    icon: "design",
    title: "Agreed design",
    text: "The final idea you and the artist settled on.",
  },
  {
    icon: "placement",
    title: "Tattoo placement",
    text: "Exactly where it goes on your body.",
  },
  {
    icon: "size",
    title: "Approximate size",
    text: "So the price and session time are realistic.",
  },
  {
    icon: "date",
    title: "Appointment date",
    text: "Your confirmed date and time, in your timezone.",
  },
  {
    icon: "price",
    title: "Total price and deposit",
    text: "The estimated total and the exact deposit required.",
  },
];

/* ------------------------------------------------------------------
   DEPOSIT, CANCELLATION AND REFUND POLICY
   Industry-standard defaults. The artist should read these and adjust anything that does not match how they work.
------------------------------------------------------------------- */
export const depositTiers = [
  { label: "Small & simple", from: 200, deposit: 100 },
  { label: "Medium", from: 400, deposit: 150 },
  { label: "Large", from: 800, deposit: 250 },
  { label: "Sleeves & large-scale", from: 1200, deposit: 300 },
];

export const policySummary = [
  {
    title: "Flat deposit",
    text: "A fixed amount based on the size of your tattoo (see the table on the policy page).",
  },
  {
    title: "Deducted from your price",
    text: "Your deposit is part of the total, not an extra fee.",
  },
  {
    title: "Transferable",
    text: "Move your date once, free, with at least 48 hours notice, and your deposit carries over.",
  },
  {
    title: "Refunded if we cancel",
    text: "If the artist cancels or cannot do your design, you get a full refund.",
  },
];

export const policySections = [
  {
    title: "What the deposit is",
    body: [
      "A deposit holds your date and pays for the time the artist spends designing your tattoo before you arrive. It is a flat amount that depends on the size of the tattoo, not a percentage you have to calculate.",
      "Your deposit is deducted from the final price on the day of your session. Free consultations do not need a deposit.",
    ],
  },
  {
    title: "Is the deposit refundable?",
    body: [
      "Once the artist has reserved your date and started on your design, the deposit is non-refundable. This is standard in tattooing because the date is held for you and design time cannot be resold.",
      "You get a full refund if the artist cancels, is unable to take your design, or cannot offer a suitable date.",
    ],
  },
  {
    title: "Is it transferable?",
    body: [
      "Yes. You can reschedule your appointment once at no cost if you give at least 48 hours notice. Your deposit simply moves to the new date.",
      "A second reschedule, or any change with less than 48 hours notice, means the deposit is forfeited and a new one is needed to rebook.",
    ],
  },
  {
    title: "No-shows and late arrivals",
    body: [
      "If you do not show up, or you arrive more than 30 minutes late without telling us, the deposit is forfeited and a new deposit is required to rebook.",
    ],
  },
  {
    title: "Larger projects",
    body: [
      "Sleeves and large pieces are done over several sessions. Each session is booked with its own deposit, which is deducted from the price of that session.",
    ],
  },
  {
    title: "How to pay safely",
    body: [
      "We do not take payments on this website. Before you pay anything, you will receive a quote confirmation by email with your agreed design, placement, approximate size, artist, appointment date, total price and required deposit.",
      "After that, the artist sends you a payment request inside the live chat on this website. It shows the exact amount, what it is for and how to pay, either with a secure payment link or step-by-step instructions, so you are never guessing.",
      "We never ask for gift cards, cryptocurrency or transfers to personal accounts. Only pay through a request you see in the live chat on this website, or a link in an email from the studio, and never pay anyone who contacts you anywhere else.",
    ],
  },
  {
    title: "Age and ID",
    body: ["You must be 18 or older and bring valid photo ID to be tattooed."],
  },
];

export const pricingNotes = [
  "Prices start from the amounts shown. The artist confirms your exact quote after reviewing your design and placement.",
  "You will not be asked to pay until you have received your quote confirmation in writing.",
  "Your deposit is deducted from the final price. See the deposit policy for refunds and rescheduling.",
  "Please give at least 48 hours notice to reschedule so your deposit can move with you.",
];

export const faqs = [
  {
    q: "How do I book?",
    a: "Open the Book page, choose a service, pick a date and time, and tell us about your idea. The artist reviews every request and confirms by email.",
  },
  {
    q: "How does the deposit work?",
    a: "The deposit is a flat amount based on your tattoo size and it is deducted from your final price. First the artist emails you a quote confirmation. Only then does the artist send you a payment request in the live chat, showing the amount and how to pay. Your slot is confirmed once the deposit is received. We never ask for gift cards or cryptocurrency.",
  },
  {
    q: "Is my deposit refundable or transferable?",
    a: "It is transferable: you can move your date once with at least 48 hours notice and the deposit carries over. It is non-refundable once your date is held and design work has started, except when the artist cancels, in which case you get a full refund.",
  },
  {
    q: "How much does a tattoo cost?",
    a: "Small pieces start from $200, medium from $400, large from $800 and sleeves or large-scale projects from $1,200. Every tattoo is quoted individually after the artist sees your design and placement.",
  },
  {
    q: "I live in another city or state. Can I still book?",
    a: "Yes. Pick your timezone in the booking calendar and every time will be shown in your local time. We can also do your consultation by chat or video before you travel.",
  },
  {
    q: "Can I bring my own design?",
    a: "Of course. Upload references in the booking form. The artist will redraw or adapt them so the piece is original and fits your body.",
  },
  {
    q: "Does it hurt?",
    a: "Everyone feels it differently and placement matters. Expect some discomfort, and we take breaks whenever you need.",
  },
  {
    q: "How old do I need to be?",
    a: "You must be 18 or older, with valid photo ID, to be tattooed.",
  },
];

export const aftercare = {
  timeline: [
    {
      when: "First 24 hours",
      items: [
        "Leave the wrap on for the time the artist advises, then wash gently with lukewarm water and fragrance-free soap.",
        "Pat dry with a clean paper towel. Do not rub.",
        "Apply a very thin layer of the recommended ointment.",
      ],
    },
    {
      when: "Days 2 to 14",
      items: [
        "Wash twice a day and moisturize with a thin layer of fragrance-free lotion.",
        "Peeling and itching are normal. Do not pick or scratch.",
        "Wear loose, clean clothing over the area.",
      ],
    },
    {
      when: "Weeks 2 to 4",
      items: [
        "The surface heals first, deeper skin takes longer.",
        "Keep moisturizing and protect from the sun.",
        "Once fully healed, use SPF 50 on the tattoo every time you are in the sun.",
      ],
    },
  ],
  dos: [
    "Wash hands before touching your tattoo",
    "Keep it clean and lightly moisturized",
    "Drink water and sleep well",
    "Wear loose, breathable clothes",
    "Contact us if something looks wrong",
  ],
  donts: [
    "Pick, scratch or peel scabs",
    "Soak in baths, pools, lakes or the sea for 2 to 3 weeks",
    "Expose it to direct sun",
    "Use petroleum jelly or heavy creams",
    "Re-wrap tightly or use plastic wrap after the first day",
  ],
  warning:
    "Contact a doctor if you notice spreading redness, heat, swelling, pus, a bad smell or a fever. Tell us too, so we can help with healing.",
  faqs: [
    {
      q: "Is peeling normal?",
      a: "Yes. Light flaking like a sunburn is normal around days 4 to 10. Let it fall off by itself.",
    },
    {
      q: "When can I exercise or swim?",
      a: "Light exercise is usually fine after a few days if you keep the area clean. Avoid swimming and soaking for 2 to 3 weeks.",
    },
    {
      q: "Do I need a touch-up?",
      a: "Sometimes small areas heal lighter. Come back after full healing and we will check it.",
    },
  ],
};

export const iconSparkles = Sparkles;
