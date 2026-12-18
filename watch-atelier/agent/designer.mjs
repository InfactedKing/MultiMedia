#!/usr/bin/env node
// Watch Atelier design agent.
//
// 1. Research: Claude uses web search and web fetch to read current fashion and watch
//    trends, then scouts online shops for a compatible case, strap, movement, dial,
//    hands and (for automatics) rotor. It writes a design dossier with real links.
// 2. Spec: a second call turns that dossier into the structured watch record
//    (parts, ratings with explanations, design rationale, drawing hints).
// 3. Save: the record is added to ../data/watches.json and ../data/watches.js.
//
// Usage:
//   node designer.mjs                         # design one watch
//   node designer.mjs --count 3               # design three, one after another
//   node designer.mjs --brief "summer dress watch under $400"
//   node designer.mjs --dry-run               # skip the API, re-save the gallery files

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { WatchSchema, RATING_RUBRIC } from "./schema.mjs";
import { loadWatches, saveWatches, makeId } from "./store.mjs";

const MODEL = "claude-opus-5-5";
// If a request is declined by a safety classifier, the API re-runs it on a fallback model.
const BETAS = ["server-side-fallback-2026-07-01"];

function parseArgs(argv) {
  const args = { count: 1, brief: "", dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--count") args.count = Math.max(1, parseInt(argv[++i], 10) || 1);
    else if (a === "--brief") args.brief = argv[++i] ?? "";
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--help" || a === "-h") {
      console.log("node designer.mjs [--count N] [--brief \"...\"] [--dry-run]");
      process.exit(0);
    }
  }
  return args;
}

const RESEARCH_SYSTEM = `
You are the head designer of Watch Atelier, a studio that designs buildable watches from
parts sold in real online shops, guided by what is popular in fashion right now.

Work in two stages.

Stage 1, trends. Search for current fashion and watch trends (runway and street style,
color of the season, case-size direction, dial textures, strap materials, what watch
media and retailers say is popular this season). Pick one clear direction for this watch
and note the source URL for each trend you use.

Stage 2, parts. Scout online shops for every part of the watch:
  1. case   2. strap   3. movement   4. dial   5. hands
  6. rotor (oscillating weight) — only if the movement is automatic
Any shop is fine: mod-part stores (e.g. Namoki, Lucius Atelier, Crystaltimes, DLW, Nomods),
movement suppliers (e.g. Cousins, Esslinger, Otto Frei, official Seiko/Miyota/Sellita resellers),
strap makers, marketplaces. Open the product pages with web fetch to confirm the name,
price and key specs. Only list parts you actually found; never invent URLs.

Check compatibility before committing: the case must accept the movement, the dial
diameter and feet must fit case and movement, hand hole sizes must match the movement,
the strap width must match the lug width, and the rotor must fit the caliber.

Finish with a design dossier in plain text that contains: the trend reading with sources;
each part with exact name, shop, URL, price in USD and its key specs; compatibility notes;
a description of the finished look (case shape and color, bezel, dial color and texture,
indices, hand style and colors, strap); and your reasoning for every major decision.
`.trim();

const SPEC_SYSTEM = `
You turn a watch design dossier into a structured record for the Watch Atelier gallery.
Use only facts that are in the dossier: copy part names, shops, URLs and prices exactly.
If a value is missing from the dossier, use null rather than guessing.
The rotor must be filled in when the movement is automatic and null otherwise.

${RATING_RUBRIC}

For the visual block, choose hex colors and options that match the described look as
closely as possible; the gallery draws the watch from them.
`.trim();

function textOf(message) {
  return message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

function checkRefusal(message, stage) {
  if (message.stop_reason === "refusal") {
    const why = message.stop_details?.explanation ?? "no explanation given";
    throw new Error(`${stage}: the model declined the request (${why})`);
  }
}

async function research(client, { brief, existing }) {
  const avoid = existing.length
    ? `Designs already in the gallery (make something clearly different):\n${existing
        .map((w) => `- ${w.name}: ${w.style_tags?.join(", ")}`)
        .join("\n")}`
    : "The gallery is empty, so this is the first design.";
  const today = new Date().toISOString().slice(0, 10);

  const messages = [
    {
      role: "user",
      content: `Today is ${today}. Design one new watch.\n\n${
        brief ? `Brief from the user: ${brief}\n\n` : ""
      }${avoid}`,
    },
  ];

  // Server tools run on Anthropic's side; a long run may stop with pause_turn,
  // in which case we send the turn back so the server continues it.
  for (let round = 0; round < 8; round++) {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 64000,
      betas: BETAS,
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "high" },
      system: RESEARCH_SYSTEM,
      tools: [
        { type: "web_search_20260318", name: "web_search", max_uses: 20 },
        { type: "web_fetch_20260318", name: "web_fetch", max_uses: 25 },
      ],
      messages,
    });
    stream.on("contentBlock", (block) => {
      if (block.type === "server_tool_use") {
        const what = block.input?.query ?? block.input?.url ?? "";
        process.stdout.write(`  · ${block.name} ${what}\n`);
      }
    });
    const message = await stream.finalMessage();
    checkRefusal(message, "Research");

    if (message.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: message.content });
      continue;
    }
    if (message.stop_reason === "max_tokens") {
      throw new Error("Research: the dossier hit max_tokens before it was finished");
    }
    const dossier = textOf(message);
    if (!dossier) throw new Error("Research: no dossier text was returned");
    return dossier;
  }
  throw new Error("Research: still paused after 8 rounds");
}

async function specify(client, dossier) {
  const message = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: betaZodOutputFormat(WatchSchema) },
    system: SPEC_SYSTEM,
    messages: [{ role: "user", content: `Design dossier:\n\n${dossier}` }],
  });
  checkRefusal(message, "Spec");
  const watch = message.parsed_output;
  if (!watch) throw new Error("Spec: the response did not match the watch schema");
  return watch;
}

function finalize(watch, dossier) {
  const clamp = (n) => Math.min(10, Math.max(1, Math.round(n)));
  for (const r of Object.values(watch.ratings)) r.score = clamp(r.score);

  const isAuto = watch.parts.movement.type === "automatic";
  if (isAuto && !watch.parts.rotor) {
    console.warn("  ! automatic movement but no rotor was listed");
  }
  if (!isAuto) watch.parts.rotor = null;

  const prices = Object.values(watch.parts)
    .filter(Boolean)
    .map((p) => p.price_usd)
    .filter((p) => typeof p === "number");

  return {
    id: makeId(watch.name),
    created_at: new Date().toISOString(),
    total_price_usd: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0)) : null,
    ...watch,
    dossier,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const watches = await loadWatches();

  if (args.dryRun) {
    await saveWatches(watches);
    console.log(`Re-saved ${watches.length} watches.`);
    return;
  }

  const client = new Anthropic();
  for (let i = 0; i < args.count; i++) {
    console.log(`\nDesign ${i + 1}/${args.count}: researching trends and parts…`);
    try {
      const dossier = await research(client, { brief: args.brief, existing: watches });
      console.log("  Writing the spec and ratings…");
      const watch = finalize(await specify(client, dossier), dossier);
      watches.unshift(watch);
      await saveWatches(watches);
      const r = watch.ratings;
      console.log(
        `  ✓ ${watch.name} — build ${r.build_quality.score}, watch ${r.watch_quality.score}, luxury ${r.luxury.score}`,
      );
    } catch (err) {
      if (err instanceof Anthropic.AuthenticationError) {
        console.error("No valid credentials. Set ANTHROPIC_API_KEY or run `ant auth login`.");
        process.exit(1);
      } else if (err instanceof Anthropic.RateLimitError) {
        console.error("Rate limited, try again in a minute.");
        process.exit(1);
      } else if (err instanceof Anthropic.APIError) {
        console.error(`API error ${err.status}: ${err.message}`);
      } else {
        console.error(`  ✗ ${err.message}`);
      }
    }
  }
}

main();
