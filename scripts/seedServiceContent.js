require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const ServicePageContent = require("../models/ServicePageContent");
const TrackRecord = require("../models/TrackRecord");

const FORCE = process.env.FORCE_SERVICE_CONTENT_SEED === "true";
const GENERATED_CTA =
  "Tell us about your project and we will show you the right way forward.";

const TECH_BY_CATEGORY = {
  ai: [
    "Python",
    "OpenAI API",
    "LangChain",
    "TensorFlow",
    "PyTorch",
    "Node.js",
    "PostgreSQL",
    "Docker",
  ],
  development: [
    "Next.js",
    "React",
    "Node.js",
    "TypeScript",
    "MongoDB",
    "PostgreSQL",
    "Express.js",
    "AWS",
  ],
  design: [
    "Figma",
    "Adobe XD",
    "Framer",
    "Tailwind CSS",
    "Photoshop",
    "Illustrator",
    "Figma Variables",
    "Design Systems",
  ],
  marketing: [
    "Google Analytics",
    "Google Ads",
    "Meta Ads",
    "SEMrush",
    "HubSpot",
    "Mailchimp",
    "Looker Studio",
    "Tag Manager",
  ],
  ecommerce: [
    "Shopify",
    "WooCommerce",
    "Magento",
    "Stripe",
    "PayPal",
    "Algolia",
    "Klaviyo",
    "GA4",
  ],
  systems: [
    "Express.js",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "Docker",
    "Kubernetes",
    "AWS",
    "GitHub Actions",
  ],
};

const STEPS = [
  {
    title: "Discover",
    desc: "We start with a conversation to understand your goals, audience, and constraints. We review what you already have and identify the opportunities worth pursuing.",
  },
  {
    title: "Plan",
    desc: "We turn the discovery into a clear scope, roadmap, and success measures. You get a practical plan with milestones, responsibilities, and a realistic timeline.",
  },
  {
    title: "Design",
    desc: "We shape the experience and visual language around your brand and your users, then validate the key screens before any build work begins.",
  },
  {
    title: "Build",
    desc: "We develop in short cycles with regular check-ins, so you can see progress early, give feedback, and stay confident about the direction.",
  },
  {
    title: "Launch & improve",
    desc: "We ship, measure the results against the agreed goals, and keep improving what matters — with documentation and support after launch.",
  },
];

const PACKAGES = [
  {
    name: "Starter",
    badge: "",
    currency: "$",
    price: "149",
    description:
      "A focused engagement to validate an idea or solve one clear problem without unnecessary scope.",
    features:
      "Discovery session\nScope and roadmap\nCore implementation\nOne round of revisions\nLaunch support",
  },
  {
    name: "Growth",
    badge: "popular",
    currency: "$",
    price: "399",
    description:
      "A complete package for businesses that need a polished, production-ready result with room to scale.",
    features:
      "Everything in Starter\nAdvanced features\nDesign system and documentation\nAnalytics and reporting\nTwo rounds of revisions\nPriority support",
  },
  {
    name: "Enterprise",
    badge: "value",
    currency: "$",
    price: "Custom",
    description:
      "A tailored partnership for larger teams, complex integrations, and ongoing product development.",
    features:
      "Everything in Growth\nCustom integrations and APIs\nDedicated team\nSecurity and compliance review\nSLA and ongoing maintenance\nQuarterly strategy sessions",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The team understood what we were trying to achieve and turned it into something practical. Communication was clear throughout and the result exceeded our expectations.",
    name: "A2IT Client",
    role: "Business Owner",
    company: "Client project",
  },
  {
    quote:
      "From the first conversation to launch, everything was well organised. We got a solution that works for our users and is easy for our team to maintain.",
    name: "A2IT Client",
    role: "Project Lead",
    company: "Client project",
  },
];

function buildFaqs(title, description) {
  return [
    { q: `What does ${title} include?`, a: description },
    {
      q: "How long does it take?",
      a: "Timelines depend on scope and complexity. After an initial conversation we agree a clear schedule with milestones so you always know what happens next.",
    },
    {
      q: "Can you work with our existing team?",
      a: "Yes. We can support your team with specific expertise or take ownership end to end — whichever fits better with how you work.",
    },
    {
      q: "How much does it cost?",
      a: "Pricing depends on the scope of work. We review your requirements first and then share a clear proposal with options for different budgets.",
    },
    {
      q: "Can you improve what we already have?",
      a: "Absolutely. We can audit your current setup, identify the biggest opportunities, and improve it step by step without starting from scratch.",
    },
    {
      q: "What happens after launch?",
      a: "We stay available for support, fixes, and improvements. We can also agree an ongoing maintenance plan so your product keeps performing reliably.",
    },
  ];
}

function buildContent(service, stats) {
  const title = service.title || "this service";
  const description = service.description || "";
  const features = Array.isArray(service.features) ? service.features : [];
  const tech = TECH_BY_CATEGORY[service.category] || TECH_BY_CATEGORY.development;
  const label = title.toLowerCase();

  return {
    seededBy: "seedServiceContent",
    seedVersion: 2,
    eyebrow: service.category ? `${service.category} services` : "What we do",
    heroTitle: title,
    heroDesc: `${description} We combine practical strategy with hands-on delivery, so the result works in the real world — not just in a demo.`,
    overviewHeading: `About ${title}`,
    overviewBody: `${description} Every engagement starts with understanding how your business works and where this solution needs to fit. From there we shape a clear plan, design around real user needs, and build in short cycles so you can see progress early. Our goal is a result that is reliable, easy to maintain, and able to grow with you. We stay involved after launch to measure outcomes and make improvements where they matter most.`,
    featuresHeading: "What you get",
    features: features.map((feature) => ({
      title: feature,
      desc: `${feature}, delivered with clear communication, practical documentation, and measurable outcomes.`,
    })),
    processHeading: "How we work",
    steps: STEPS,
    statsHeading: "Why A2IT",
    stats,
    faqHeading: "Frequently asked questions",
    faqs: buildFaqs(title, description),
    relatedHeading: "More services",
    techStackVisible: true,
    techStackHeading: "Our tech stack",
    techStackIntro: `The tools and technologies we commonly use for ${label}. We choose the right stack for each project rather than forcing one approach.`,
    techStack: tech.map((name) => ({ name })),
    packagesVisible: true,
    packagesHeading: "Packages",
    packagesIntro:
      "Choose a starting point, or talk to us about something tailored to your needs.",
    packages: PACKAGES,
    testimonialsVisible: false,
    testimonialsHeading: "What clients say",
    testimonials: TESTIMONIALS,
    ctaTitle: `Ready to get started with ${title}?`,
    ctaDesc: GENERATED_CTA,
    ctaButton: "Talk to our team",
  };
}

const isGenerated = (data) =>
  !!data &&
  (data.seededBy === "seedServiceContent" ||
    (data.techStackVisible === true &&
      data.packagesVisible === true &&
      data.ctaDesc === GENERATED_CTA));

const seed = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error("MONGO_URI is not set in .env");

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("MongoDB connected");

  const [services, records] = await Promise.all([
    Service.find().sort({ order: 1 }),
    TrackRecord.find().sort({ order: 1 }),
  ]);
  console.log(`Found ${services.length} services`);

  const stats = records
    .filter(
      (r) =>
        r.isActive !== false &&
        (!Array.isArray(r.placements) ||
          r.placements.length === 0 ||
          r.placements.includes("services")),
    )
    .map((r) => ({
      value: `${r.value ?? 0}${r.suffix || ""}`,
      label: (r.labelOverrides && r.labelOverrides.services) || r.label,
    }));

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const service of services) {
    const slug = String(service.path || "")
      .replace(/^\/services\//, "")
      .replace(/\/$/, "");
    if (!slug) {
      skipped += 1;
      continue;
    }

    const key = `service--${slug}`;
    const existing = await ServicePageContent.findOne({ key }).lean();
    const shouldWrite =
      !existing ||
      (FORCE && isGenerated(existing.data)) ||
      (existing && Object.keys(existing.data || {}).length === 0);

    if (!shouldWrite) {
      skipped += 1;
      continue;
    }

    await ServicePageContent.updateOne(
      { key },
      { $set: { data: buildContent(service, stats) } },
      { upsert: true },
    );
    if (existing) updated += 1;
    else created += 1;
  }

  console.log(
    `Service content seeded — created: ${created}, updated: ${updated}, skipped (custom/protected): ${skipped}`,
  );
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((error) => {
  console.error("Service content seed failed:", error);
  process.exit(1);
});
