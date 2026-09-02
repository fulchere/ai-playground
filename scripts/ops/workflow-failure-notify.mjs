#!/usr/bin/env node
/**
 * Notify ops on scheduled workflow failure (email or GitHub issue).
 *
 * Env: WORKFLOW_NAME, RUN_URL, RESEND_API_KEY (optional), PSEO_OPS_EMAIL, GITHUB_TOKEN
 */

import { execSync } from "node:child_process";

const workflow = process.env.WORKFLOW_NAME?.trim() || "unknown-workflow";
const runUrl = process.env.RUN_URL?.trim() || "";
const opsEmail = process.env.PSEO_OPS_EMAIL?.trim() || "forgekitagentic@agentmail.to";
const resendKey = process.env.RESEND_API_KEY?.trim();
const emailFrom = process.env.EMAIL_FROM?.trim() || "ForgeKit <hello@useforgekit.dev>";

const subject = `[ForgeKit ops] ${workflow} failed`;
const body = `Scheduled workflow failed.\n\nWorkflow: ${workflow}\nRun: ${runUrl}\n`;

async function sendEmail() {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: emailFrom,
      to: [opsEmail],
      subject,
      html: `<pre style="font-family:monospace;font-size:13px">${body}</pre>`,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Resend ${res.status}: ${text.slice(0, 200)}`);
  }
}

async function createIssue() {
  const title = `[ops] ${workflow} failed`;
  const safeBody = body.replace(/"/g, '\\"');
  execSync(
    `gh issue create --title "${title}" --body "${safeBody}"`,
    { stdio: "inherit" },
  );
}

async function main() {
  if (resendKey) {
    await sendEmail();
    console.log(JSON.stringify({ ok: true, channel: "email", to: opsEmail }));
    return;
  }

  if (process.env.GITHUB_TOKEN) {
    await createIssue();
    console.log(JSON.stringify({ ok: true, channel: "github_issue" }));
    return;
  }

  console.log(JSON.stringify({ ok: false, skipped: "no_notify_channel", body }));
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
