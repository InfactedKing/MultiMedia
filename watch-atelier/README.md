# ◷ Watch Atelier

An AI agent that designs watches from this season's fashion trends, using parts it finds in real online shops. A gallery page shows every design with its parts, ratings and reasoning.

## How the agent works

`agent/designer.mjs` makes two Claude API calls per watch:

1. **Research.** Claude uses web search and web fetch to read current fashion and watch trends, chooses a direction, then scouts any shop it likes (mod-part stores, movement suppliers, strap makers, marketplaces). It picks a compatible **case, strap, movement, dial, hands** and, for automatics, a **rotor (oscillating weight)**. It checks fit (movement ↔ case, dial size and feet, hand holes, lug width) and writes a design dossier with real product links and prices.
2. **Spec and ratings.** A second call turns the dossier into a structured record that is validated against `agent/schema.mjs`. Each watch is scored 1–10, with a written explanation, on:
   - **Build quality**: how durable and well made the parts are
   - **Watch quality**: how complicated it is and how much an enthusiast would appreciate it
   - **Luxury**: how premium it looks, feels and costs

   The scoring rubric is in `schema.mjs` (`RATING_RUBRIC`), so you can tune it.

Every record also stores the trends it responds to (with sources), a design rationale ("why it was made this way"), assembly notes, the raw dossier, and drawing hints that the gallery uses to draw the watch.

## Running it

```bash
cd watch-atelier/agent
npm install
ant auth login        # or: export ANTHROPIC_API_KEY=sk-ant-...
node designer.mjs                                   # one new design
node designer.mjs --count 3                         # three designs
node designer.mjs --brief "summer dress watch under \$400"
```

New designs are added to `data/watches.json` and `data/watches.js`. The agent sees what is already in the gallery and avoids repeating it. Each design takes a few minutes and runs a few dozen web searches and page fetches, which you pay for on your Anthropic account.

## The gallery

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`). You can search, filter by style tag, and sort by any rating or by price. Click a watch to see its ratings with explanations, the design rationale, its trend sources, and every part with its shop link, price, specs and why it was chosen.

## Seed examples

The three watches that ship with the gallery (`agent/seed.mjs`) were written by hand from web search results so the page isn't empty. Their prices are approximate, and some links go to a shop's category page instead of a single product. Designs from the agent replace this with links it has opened and checked. Running `node seed.mjs` again rewrites only the seed entries.
