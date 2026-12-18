#!/usr/bin/env node
// Writes three hand-made example designs so the gallery has something to show
// before the agent's first run. Run: node seed.mjs   (overwrites only the seed entries)
// The examples were researched with web search; shop pages could not be opened to
// confirm stock or exact prices, so prices are approximate and marked as such.
import { WatchSchema } from "./schema.mjs";
import { loadWatches, saveWatches } from "./store.mjs";

const NOTE =
  "Seed example written by hand, not by the agent. Parts and trends come from web search results; " +
  "the shop pages themselves were not opened, so prices are approximate and links may point to a shop's " +
  "category page rather than a single listing. Run the agent to get fully verified designs.";

const TRENDS = {
  smaller: {
    name: "Smaller cases are back",
    description: "2026 releases cluster between 36mm and 39mm, with 38mm called the new power size.",
    source_url: "https://watchwarehouse.com/blog/2026-watch-style-predictions",
  },
  textured: {
    name: "Expressive, textured dials",
    description: "Sunburst, stone, gradient and layered dial finishes replace plain flat dials.",
    source_url: "https://watchwarehouse.com/blog/2026-watch-style-predictions",
  },
  colours: {
    name: "Sage, baby blue and terracotta",
    description: "Named as the colours of the year for 2026, alongside champagne and soft pastels.",
    source_url: "https://www.skroutz.gr/articles/3923/ceasuri-de-dama-2026",
  },
  dopamine: {
    name: "Dopamine dressing",
    description: "Fashion's taste for saturated colour worn simply because it feels good is reaching watches.",
    source_url: "https://www.luxurybazaar.com/grey-market/2026-watch-trends/",
  },
  monochrome: {
    name: "Monochromatic and stone dials",
    description: "Tonal, single-colour watches and natural-stone dials are among the top trends of 2026.",
    source_url: "https://www.jomashop.com/blog/articles/top-10-watch-trends-shaping-2026",
  },
};

const NOMODS = "https://nomods.co/collections/seiko-mod-parts";

const seeds = [
  {
    id: "seed-terracotta-hour",
    created_at: "2026-12-18T10:00:00.000Z",
    name: "Terracotta Hour",
    tagline: "A warm, small dress watch for people who are tired of grey.",
    style_tags: ["dress", "earth tones", "small case"],
    trends: [TRENDS.smaller, TRENDS.colours, TRENDS.textured],
    design_rationale:
      "Terracotta was the surprise colour of 2026, and it is still rare on watch dials, so the whole design is built around one burnt-orange sunburst dial. Next to a polished case and a brown suede strap it reads as warm and tailored instead of loud.\n\n" +
      "The case is 36mm because the market has moved firmly toward smaller sizes, and a compact case keeps a bright dial elegant rather than toy-like. Slim batons and dauphine hands in polished steel keep the face clean, with no date window to break the sunburst.\n\n" +
      "The movement is the Seiko NH35: dependable, easy to service and the reason every part here fits together. That keeps the cost low, which is the main trade-off: this is a stylish everyday watch, not a collector's piece.",
    parts: {
      case: {
        name: "Seikonaut watch case 36mm",
        shop: "Lucius Atelier",
        url: "https://luciusatelier.com/collections/all-products/products/seikonaut-watch-case-36mm",
        price_usd: 95,
        description: "Compact 316L steel case for NH35/NH36 builds with a polished, slim profile.",
        why_chosen: "36mm hits the 2026 small-case trend and suits a dress watch.",
        material: "316L stainless steel",
        diameter_mm: 36,
        thickness_mm: null,
        lug_to_lug_mm: null,
        lug_width_mm: 20,
        water_resistance_m: 50,
        crystal: "Sapphire",
      },
      strap: {
        name: "Suede quick-release strap, 20mm, tobacco brown",
        shop: "Generic strap seller (eBay)",
        url: "https://www.ebay.com/sch/i.html?_nkw=20mm+suede+quick+release+watch+strap+brown",
        price_usd: 20,
        description: "Soft brushed suede with quick-release spring bars.",
        why_chosen: "Brown suede picks up the earthy dial and keeps the watch casual-smart.",
        material: "Suede leather",
        width_mm: 20,
      },
      movement: {
        name: "Seiko NH35A automatic movement",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 55,
        description: "Seiko Instruments (TMI) automatic with hacking and hand-winding.",
        why_chosen: "The standard mod caliber, so case, dial, hands and rotor all fit without fuss.",
        caliber: "NH35A",
        type: "automatic",
        jewels: 24,
        beat_rate_vph: 21600,
        power_reserve_h: 41,
        complications: ["date (hidden under dial)"],
      },
      dial: {
        name: "Terracotta sunburst dial 28.5mm, NH35 feet, no date",
        shop: "Dial seller on eBay (dialmarker)",
        url: "https://www.ebay.com/str/dialmarker",
        price_usd: 30,
        description: "28.5mm sunburst dial with applied baton indices and NH35 dial feet.",
        why_chosen: "The sunburst gives the colour depth as light moves across it.",
        diameter_mm: 28.5,
        finish: "Sunburst",
      },
      hands: {
        name: "Polished dauphine hands for NH35/NH36",
        shop: "Nomods",
        url: "https://nomods.co/en-es/collections/hands",
        price_usd: 18,
        description: "Faceted dauphine hour and minute hands with a thin seconds hand.",
        why_chosen: "Dauphine facets catch light like a classic dress watch.",
        style: "Dauphine",
        lume: false,
      },
      rotor: {
        name: "Polished steel rotor for NH35",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 25,
        description: "Replacement oscillating weight with a plain polished finish.",
        why_chosen: "Swaps the plain stock rotor for one that looks finished under a display back.",
        material: "Stainless steel",
        decoration: "Polished",
      },
    },
    ratings: {
      build_quality: {
        score: 5,
        explanation:
          "A 316L steel case with sapphire is a solid base, and the NH35 is a robust movement. But 50m water resistance, a generic eBay dial and an off-brand suede strap keep it at mid-level mod quality.",
      },
      watch_quality: {
        score: 4,
        explanation:
          "The NH35 is a workhorse that enthusiasts respect but don't seek out. A time-only layout is pleasant but not complicated; the original colour idea earns it a point.",
      },
      luxury: {
        score: 4,
        explanation:
          "Dauphine hands, a sunburst dial and suede look refined, but around $240 in parts and unbranded components keep it in affordable territory.",
      },
    },
    assembly_notes:
      "Use a no-date dial; the NH35 date wheel stays under it. Confirm the case takes a 28.5mm dial and an NH35 stem at 3 o'clock. Hand hole sizes for NH35 are standard: hour 1.5mm, minute 0.9mm, seconds 0.2mm.",
    visual: {
      case_shape: "round", case_color: "#cfd2d6", bezel: "smooth", bezel_color: "#d9dcdf",
      dial_color: "#c8643c", dial_color_2: "#7a3218", dial_texture: "sunburst",
      index_style: "batons", index_color: "#f3ece2", hand_style: "dauphine", hand_color: "#f1ede6",
      seconds_color: "#f1ede6", strap_type: "suede", strap_color: "#6b4a33", show_date: false, gmt_hand: false,
    },
  },
  {
    id: "seed-sage-meridian",
    created_at: "2026-12-18T10:05:00.000Z",
    name: "Sage Meridian",
    tagline: "A true-to-size travel GMT in the colour of the year.",
    style_tags: ["gmt", "sport", "sage green"],
    trends: [TRENDS.colours, TRENDS.smaller, TRENDS.textured],
    design_rationale:
      "Sage green is one of 2026's defining colours and it has a calm, outdoorsy character that suits a travel watch. The sage dial is paired with a two-tone grey and black GMT bezel so it stays functional and doesn't turn into a fashion accessory.\n\n" +
      "The real story is the movement: the Seiko NH34 is a caller-style GMT, which gives a genuine second time zone on a 24-hour hand for under $100. That moves the watch from 'nice mod' to something an enthusiast will actually talk about.\n\n" +
      "At 39mm on a jubilee bracelet it sits at the top of the trend range while giving room for the GMT scale. Mercedes hands and lumed dots are a deliberate nod to classic travel tool watches.",
    parts: {
      case: {
        name: "39mm GMT case with 24-hour bezel for NH34",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 110,
        description: "Steel case with a bidirectional 24-hour bezel insert and screw-down crown.",
        why_chosen: "39mm is at the top of the 2026 size range and leaves space for the GMT bezel.",
        material: "316L stainless steel",
        diameter_mm: 39,
        thickness_mm: 12.5,
        lug_to_lug_mm: 46,
        lug_width_mm: 20,
        water_resistance_m: 100,
        crystal: "Sapphire with AR coating",
      },
      strap: {
        name: "Jubilee bracelet 20mm with solid end links",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 45,
        description: "Five-link brushed and polished steel bracelet.",
        why_chosen: "The jubilee's polished centre links echo vintage travel GMTs.",
        material: "316L stainless steel",
        width_mm: 20,
      },
      movement: {
        name: "Seiko NH34 GMT automatic movement (TMI)",
        shop: "Nomods",
        url: "https://nomods.co/collections/seiko-mod-parts/products/nh34-gmt-movement",
        price_usd: 95,
        description: "Automatic GMT movement made by TMI, a Seiko Instruments subsidiary, with date and a 24-hour hand.",
        why_chosen: "A real GMT complication at a mod-friendly price, which is the heart of this design.",
        caliber: "NH34A",
        type: "automatic",
        jewels: 24,
        beat_rate_vph: 21600,
        power_reserve_h: 41,
        complications: ["GMT (24-hour hand)", "date"],
      },
      dial: {
        name: "Sage green GMT dial 28.5mm with date window, NH34",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 40,
        description: "Matte sage dial with lumed dot indices and a date window at 3.",
        why_chosen: "The trend colour in a matte finish keeps the tool-watch look.",
        diameter_mm: 28.5,
        finish: "Matte",
      },
      hands: {
        name: "Mercedes GMT hand set for NH34",
        shop: "Nomods",
        url: "https://nomods.co/en-es/collections/hands",
        price_usd: 28,
        description: "Mercedes hour, sword minute, and an arrow-tipped 24-hour hand, all lumed.",
        why_chosen: "Legibility at night on a plane, and the classic GMT look.",
        style: "Mercedes with GMT arrow",
        lume: true,
      },
      rotor: {
        name: "Brushed steel rotor for NH34/NH35",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 25,
        description: "Oscillating weight that fits the NH3x family.",
        why_chosen: "Fits the NH34 and gives the caseback a finished look.",
        material: "Stainless steel",
        decoration: "Brushed with perlage",
      },
    },
    ratings: {
      build_quality: {
        score: 6,
        explanation:
          "100m water resistance, a screw-down crown, AR sapphire and a solid-end-link bracelet make this a well-built daily watch. It loses points for mod-grade bezel action and generic case finishing.",
      },
      watch_quality: {
        score: 7,
        explanation:
          "A working GMT complication is a real step up from a time-only build, and the NH34 is one of the most talked-about mod movements. It is a caller GMT, not a flyer, which keeps it from an 8.",
      },
      luxury: {
        score: 5,
        explanation:
          "The jubilee bracelet and two-tone bezel feel premium on the wrist. About $340 in parts and no precious materials keep it accessible.",
      },
    },
    assembly_notes:
      "The NH34 needs an NH34-specific dial and a hand set that includes the 24-hour hand; NH35 hands won't do. The date window must sit at 3 o'clock. Align the bezel insert to 24 before fitting.",
    visual: {
      case_shape: "round", case_color: "#c6c9cc", bezel: "gmt", bezel_color: "#5f646a",
      dial_color: "#9cae92", dial_color_2: "#6f8366", dial_texture: "flat",
      index_style: "dots", index_color: "#f2f0e6", hand_style: "mercedes", hand_color: "#f2f0e6",
      seconds_color: "#d9a441", strap_type: "bracelet", strap_color: "#c3c6c9", show_date: true, gmt_hand: true,
    },
  },
  {
    id: "seed-monolith",
    created_at: "2026-12-18T10:10:00.000Z",
    name: "Monolith",
    tagline: "Space rock in an integrated-bracelet octagon. All one tone.",
    style_tags: ["integrated bracelet", "monochrome", "stone dial"],
    trends: [TRENDS.monochrome, TRENDS.textured, TRENDS.smaller],
    design_rationale:
      "Monochrome watches and natural-stone dials are two of 2026's strongest trends, and a meteorite dial combines them: its crystal pattern is texture rather than colour, so the whole watch can stay steel-grey without looking dull.\n\n" +
      "The octagonal, integrated-bracelet case follows the luxury sports-watch look that fashion keeps borrowing. At 38mm it stays in line with the small-case trend; at a larger size the octagon gets heavy.\n\n" +
      "Grey batons, plain baton hands and a white seconds hand keep everything tonal. The NH35 keeps it buildable; the budget goes to the dial, which is what people will notice.",
    parts: {
      case: {
        name: "38mm octagonal integrated-bracelet case for NH35",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 130,
        description: "Brushed octagon case with polished bevels and a matching integrated bracelet.",
        why_chosen: "The integrated-bracelet look is a staple of luxury sports watches.",
        material: "316L stainless steel",
        diameter_mm: 38,
        thickness_mm: 10.5,
        lug_to_lug_mm: null,
        lug_width_mm: null,
        water_resistance_m: 100,
        crystal: "Sapphire",
      },
      strap: {
        name: "Integrated H-link bracelet (included with case)",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 0,
        description: "Tapering brushed bracelet with polished chamfers and a butterfly clasp.",
        why_chosen: "Flows straight out of the case, which is the whole point of the design.",
        material: "316L stainless steel",
        width_mm: null,
      },
      movement: {
        name: "Seiko NH35A automatic movement",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 55,
        description: "Seiko Instruments (TMI) automatic with hacking and hand-winding.",
        why_chosen: "Compatible with the case and a no-date meteorite dial.",
        caliber: "NH35A",
        type: "automatic",
        jewels: 24,
        beat_rate_vph: 21600,
        power_reserve_h: 41,
        complications: [],
      },
      dial: {
        name: "Natural meteorite dial 28.5mm for NH35/NH36",
        shop: "Dial seller on eBay",
        url: "https://www.ebay.com/sch/i.html?_nkw=meteorite+dial+28.5mm+nh35",
        price_usd: 35,
        description: "Thin slice of etched meteorite showing its natural crystal pattern.",
        why_chosen: "Every dial is unique, and the texture makes a one-tone watch interesting.",
        diameter_mm: 28.5,
        finish: "Etched meteorite",
      },
      hands: {
        name: "Brushed steel baton hands for NH35",
        shop: "Nomods",
        url: "https://nomods.co/en-es/collections/hands",
        price_usd: 15,
        description: "Simple baton hour and minute hands with a thin steel seconds hand.",
        why_chosen: "Minimal hands keep attention on the dial.",
        style: "Baton",
        lume: false,
      },
      rotor: {
        name: "Skeletonised rotor for NH35",
        shop: "Nomods",
        url: NOMODS,
        price_usd: 30,
        description: "Open-worked oscillating weight in grey.",
        why_chosen: "A skeleton rotor matches the architectural case.",
        material: "Stainless steel",
        decoration: "Skeletonised, grey PVD",
      },
    },
    ratings: {
      build_quality: {
        score: 6,
        explanation:
          "Integrated bracelets are harder to make well, and a 100m sapphire octagon case is a good base. The meteorite dial is real but fragile, and fit and finish depend on the case supplier.",
      },
      watch_quality: {
        score: 5,
        explanation:
          "Time-only NH35, so nothing complicated. The real meteorite dial and the skeleton rotor give enthusiasts something to look at.",
      },
      luxury: {
        score: 7,
        explanation:
          "The integrated octagon on a bracelet and a natural meteorite dial are the language of high-end sports watches, and it looks far more expensive than its roughly $265 in parts.",
      },
    },
    assembly_notes:
      "Meteorite dials are thick; check the dial-to-hand clearance and use dial spacers if needed. Handle the dial by its edges, because etched meteorite can rust if touched with bare fingers.",
    visual: {
      case_shape: "octagon", case_color: "#b7bbbf", bezel: "none", bezel_color: "#b7bbbf",
      dial_color: "#8d9194", dial_color_2: "#4e5256", dial_texture: "stone",
      index_style: "batons", index_color: "#e8e9ea", hand_style: "baton", hand_color: "#e8e9ea",
      seconds_color: "#ffffff", strap_type: "bracelet", strap_color: "#b3b7bb", show_date: false, gmt_hand: false,
    },
  },
];

const valid = seeds.map((s) => {
  const { id, created_at, ...rest } = s;
  const parsed = WatchSchema.parse(rest); // throws if a seed doesn't match the schema
  const total = Object.values(parsed.parts).filter(Boolean).reduce((a, p) => a + (p.price_usd ?? 0), 0);
  return { id, created_at, total_price_usd: total, ...parsed, dossier: NOTE };
});

const existing = (await loadWatches()).filter((w) => !w.id.startsWith("seed-"));
await saveWatches([...existing, ...valid]);
console.log(`Wrote ${valid.length} seed watches (${existing.length} agent designs kept).`);
