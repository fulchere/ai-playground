#!/usr/bin/env node
/** Generates qr-use-cases.json with 200 entries */
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const BASE = [
  { slug: "restaurant-menu", title: "Restaurant Menu QR Code", category: "hospitality", description: "Link diners to your digital menu without reprinting.", tags: ["restaurant", "menu", "hospitality"], exampleData: "https://menu.example.com" },
  { slug: "business-card", title: "Business Card QR Code", category: "networking", description: "Share contact details instantly at events.", tags: ["vcard", "networking", "contact"], exampleData: "BEGIN:VCARD..." },
  { slug: "wifi-network", title: "WiFi Network QR Code", category: "connectivity", description: "Let guests join WiFi without typing passwords.", tags: ["wifi", "wpa", "connectivity"], exampleData: "WIFI:T:WPA;S:MyNetwork;P:password;;" },
  { slug: "event-ticket", title: "Event Ticket QR Code", category: "events", description: "Validate attendees at check-in with scannable tickets.", tags: ["events", "ticketing", "check-in"], exampleData: "https://tickets.example.com/abc123" },
  { slug: "product-packaging", title: "Product Packaging QR Code", category: "retail", description: "Drive customers to product pages or manuals from packaging.", tags: ["retail", "packaging", "product"], exampleData: "https://product.example.com/sku-123" },
  { slug: "payment-link", title: "Payment Link QR Code", category: "finance", description: "Accept payments via scannable payment URLs.", tags: ["payment", "stripe", "finance"], exampleData: "https://pay.example.com/invoice/456" },
  { slug: "app-download", title: "App Download QR Code", category: "mobile", description: "Deep link to App Store or Play Store listings.", tags: ["mobile", "app-store", "download"], exampleData: "https://apps.apple.com/app/id123" },
  { slug: "social-media-profile", title: "Social Media Profile QR Code", category: "marketing", description: "Grow followers by linking to Instagram, LinkedIn, or TikTok.", tags: ["social", "marketing", "profile"], exampleData: "https://instagram.com/brand" },
  { slug: "google-review", title: "Google Review QR Code", category: "local-seo", description: "Boost local SEO by sending happy customers to leave reviews.", tags: ["google", "reviews", "local-seo"], exampleData: "https://g.page/r/review" },
  { slug: "real-estate-listing", title: "Real Estate Listing QR Code", category: "real-estate", description: "Place on yard signs to show virtual tours and listings.", tags: ["real-estate", "listing", "tour"], exampleData: "https://listings.example.com/789" },
  { slug: "museum-exhibit", title: "Museum Exhibit QR Code", category: "education", description: "Provide audio guides and exhibit details on scan.", tags: ["museum", "education", "tour"], exampleData: "https://museum.example.com/exhibit/12" },
  { slug: "healthcare-intake", title: "Healthcare Intake QR Code", category: "healthcare", description: "Streamline patient check-in forms via mobile.", tags: ["healthcare", "forms", "intake"], exampleData: "https://clinic.example.com/intake" },
  { slug: "loyalty-program", title: "Loyalty Program QR Code", category: "retail", description: "Enroll customers in rewards programs at point of sale.", tags: ["loyalty", "rewards", "retail"], exampleData: "https://loyalty.example.com/join" },
  { slug: "feedback-survey", title: "Feedback Survey QR Code", category: "feedback", description: "Collect NPS and satisfaction data after purchase.", tags: ["survey", "nps", "feedback"], exampleData: "https://survey.example.com/nps" },
  { slug: "inventory-tracking", title: "Inventory Tracking QR Code", category: "logistics", description: "Track warehouse items with unique scannable IDs.", tags: ["inventory", "warehouse", "logistics"], exampleData: "SKU-2026-00142" },
  { slug: "conference-badge", title: "Conference Badge QR Code", category: "events", description: "Enable lead retrieval and session check-in at conferences.", tags: ["conference", "badge", "networking"], exampleData: "https://conf.example.com/attendee/xyz" },
  { slug: "video-tutorial", title: "Video Tutorial QR Code", category: "education", description: "Link product manuals to how-to video content.", tags: ["video", "tutorial", "support"], exampleData: "https://youtube.com/watch?v=abc" },
  { slug: "coupon-discount", title: "Coupon Discount QR Code", category: "marketing", description: "Run limited-time promotions scannable at checkout.", tags: ["coupon", "promo", "marketing"], exampleData: "SAVE20-FEB2026" },
  { slug: "parking-payment", title: "Parking Payment QR Code", category: "municipal", description: "Pay for parking without downloading an app.", tags: ["parking", "municipal", "payment"], exampleData: "https://parking.example.com/zone-5" },
  { slug: "farmers-market", title: "Farmers Market QR Code", category: "agriculture", description: "Share farm story, recipes, and CSA signup from produce labels.", tags: ["farm", "local", "csa"], exampleData: "https://farm.example.com/about" },
];

const CATEGORIES = ["hospitality", "retail", "events", "marketing", "education", "healthcare", "logistics", "finance", "real-estate", "municipal"];
const MODIFIERS = ["digital", "custom", "branded", "dynamic", "static", "print-ready", "high-resolution", "bulk", "api-generated", "trackable"];

const entries = [...BASE];
let n = BASE.length;
while (entries.length < 200) {
  const cat = CATEGORIES[n % CATEGORIES.length];
  const mod = MODIFIERS[n % MODIFIERS.length];
  const slug = `${mod}-${cat}-qr-${n}`;
  entries.push({
    slug,
    title: `${mod.charAt(0).toUpperCase() + mod.slice(1)} ${cat.charAt(0).toUpperCase() + cat.slice(1)} QR Code`,
    category: cat,
    description: `Generate ${mod} QR codes for ${cat} use cases with ForgeKit API.`,
    tags: [cat, mod, "qr-code"],
    exampleData: `https://example.com/${slug}`,
  });
  n++;
}

writeFileSync(join(__dirname, "../../data/pseo/qr-use-cases.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} QR use cases`);
