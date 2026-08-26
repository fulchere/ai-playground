#!/usr/bin/env node
/** Generates integrations.json with 100 entries */
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const PILOT = [
  { slug: "nextjs", name: "Next.js", category: "framework", description: "Capture screenshots and generate PDFs in Next.js App Router and API routes.", tags: ["react", "nextjs", "vercel"], starterRepo: "forgekit-starter-nextjs" },
  { slug: "express", name: "Express", category: "framework", description: "Add screenshot and PDF endpoints to Express.js REST APIs.", tags: ["node", "express", "api"], starterRepo: "forgekit-starter-express" },
  { slug: "django", name: "Django", category: "framework", description: "Integrate ForgeKit utility APIs into Django views and Celery tasks.", tags: ["python", "django", "web"], starterRepo: "forgekit-starter-django" },
  { slug: "fastapi", name: "FastAPI", category: "framework", description: "Async screenshot and PDF generation in FastAPI microservices.", tags: ["python", "fastapi", "async"], starterRepo: "forgekit-starter-fastapi" },
  { slug: "rails", name: "Ruby on Rails", category: "framework", description: "Background screenshot jobs with ActiveJob and ForgeKit.", tags: ["ruby", "rails", "web"], starterRepo: "forgekit-starter-rails" },
  { slug: "laravel", name: "Laravel", category: "framework", description: "Queue-based PDF and screenshot generation in Laravel.", tags: ["php", "laravel", "web"] },
  { slug: "vercel-functions", name: "Vercel Functions", category: "serverless", description: "Serverless screenshot API on Vercel Edge and Node runtimes.", tags: ["vercel", "serverless", "edge"] },
  { slug: "aws-lambda", name: "AWS Lambda", category: "serverless", description: "Trigger ForgeKit from Lambda for event-driven captures.", tags: ["aws", "lambda", "serverless"] },
  { slug: "supabase", name: "Supabase", category: "database", description: "Store screenshot URLs in Supabase Storage after ForgeKit capture.", tags: ["supabase", "postgres", "storage"] },
  { slug: "inngest", name: "Inngest", category: "workflow", description: "Durable screenshot refresh workflows with Inngest steps.", tags: ["inngest", "workflow", "jobs"] },
  { slug: "github-actions", name: "GitHub Actions", category: "ci-cd", description: "Visual regression and PDF reports in CI pipelines.", tags: ["github", "ci", "testing"] },
  { slug: "docker", name: "Docker", category: "devops", description: "Call ForgeKit from containerized microservices.", tags: ["docker", "containers", "devops"] },
  { slug: "openai", name: "OpenAI", category: "ai", description: "Let GPT agents capture screenshots via ForgeKit MCP tools.", tags: ["openai", "ai", "agents"] },
  { slug: "langchain", name: "LangChain", category: "ai", description: "Add screenshot tools to LangChain agent workflows.", tags: ["langchain", "ai", "agents"] },
  { slug: "vercel-ai-sdk", name: "Vercel AI SDK", category: "ai", description: "Multi-modal agents with screenshot capabilities.", tags: ["vercel", "ai-sdk", "agents"] },
  { slug: "cloudflare-workers", name: "Cloudflare Workers", category: "serverless", description: "Edge-triggered screenshot requests via ForgeKit API.", tags: ["cloudflare", "workers", "edge"] },
];

const EXTRA = ["nestjs", "hono", "remix", "nuxt", "sveltekit", "astro", "flask", "spring-boot", "aspnet-core", "gin", "fiber", "phoenix", "elixir", "kotlin-ktor", "quarkus", "micronaut", "serverless-framework", "pulumi", "terraform", "kubernetes", "helm", "argocd", "temporal", "trigger-dev", "bullmq", "sidekiq", "resque", "celery", "rq", "airflow", "prefect", "dagster", "n8n", "zapier", "make", "pipedream", "retool", "bubble", "webflow", "shopify", "woocommerce", "magento", "bigcommerce", "stripe", "paddle", "lemonsqueezy", "auth0", "clerk", "firebase", "appwrite", "pocketbase", "planetscale", "neon", "turso", "redis", "upstash", "mongodb", "prisma", "drizzle", "hasura", "graphql", "trpc", "grpc", "websocket", "socket-io", "pusher", "ably", "twilio", "sendgrid", "resend", "postmark", "mailgun", "segment", "rudderstack", "amplitude", "mixpanel", "posthog", "sentry", "datadog", "new-relic", "grafana", "prometheus", "opentelemetry", "jaeger", "honeycomb", "linear", "jira", "asana", "notion", "slack", "discord", "teams"];

const entries = [...PILOT];
for (let i = 0; i < EXTRA.length && entries.length < 100; i++) {
  const slug = EXTRA[i];
  entries.push({
    slug,
    name: slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    category: i % 4 === 0 ? "framework" : i % 4 === 1 ? "serverless" : i % 4 === 2 ? "workflow" : "platform",
    description: `Integrate ForgeKit screenshot, PDF, and QR APIs with ${slug.replace(/-/g, " ")}.`,
    tags: [slug, "integration", "api"],
  });
}

writeFileSync(join(__dirname, "../../data/pseo/integrations.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} integrations`);
