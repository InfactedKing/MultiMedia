// The shape of one watch design: what the agent must return and what the gallery renders.
import { z } from "zod";

const Part = {
  name: z.string().describe("Exact product name as listed by the shop"),
  shop: z.string().describe("Shop or retailer name"),
  url: z.string().describe("Direct product page URL found while researching"),
  price_usd: z.number().nullable().describe("Listed price converted to USD, or null if not shown"),
  description: z.string().describe("One or two sentences on what this part is"),
  why_chosen: z.string().describe("Why this part fits the design and the trends it targets"),
};

const Rating = z.object({
  score: z.number().int().describe("Whole number from 1 to 10"),
  explanation: z.string().describe("3-5 sentences that justify the score from the actual parts"),
});

export const WatchSchema = z.object({
  name: z.string().describe("A short, original model name for the watch"),
  tagline: z.string().describe("One evocative line"),
  style_tags: z.array(z.string()).describe("3-6 short tags, e.g. 'quiet luxury', 'sport', 'dress'"),
  trends: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        source_url: z.string().nullable(),
      }),
    )
    .describe("The fashion and watch trends this design responds to, with a source for each"),
  design_rationale: z
    .string()
    .describe("2-4 paragraphs explaining why the watch was built this way: the trend reading, the proportions, the color story, and the trade-offs"),
  parts: z.object({
    case: z.object({
      ...Part,
      material: z.string(),
      diameter_mm: z.number(),
      thickness_mm: z.number().nullable(),
      lug_to_lug_mm: z.number().nullable(),
      lug_width_mm: z.number().nullable(),
      water_resistance_m: z.number().nullable(),
      crystal: z.string(),
    }),
    strap: z.object({
      ...Part,
      material: z.string(),
      width_mm: z.number().nullable(),
    }),
    movement: z.object({
      ...Part,
      caliber: z.string(),
      type: z.enum(["automatic", "manual", "quartz", "mecaquartz", "solar"]),
      jewels: z.number().nullable(),
      beat_rate_vph: z.number().nullable(),
      power_reserve_h: z.number().nullable(),
      complications: z.array(z.string()),
    }),
    dial: z.object({ ...Part, diameter_mm: z.number().nullable(), finish: z.string() }),
    hands: z.object({ ...Part, style: z.string(), lume: z.boolean() }),
    rotor: z
      .object({ ...Part, material: z.string(), decoration: z.string() })
      .nullable()
      .describe("The oscillating weight. Required when the movement is automatic, null otherwise"),
  }),
  ratings: z.object({
    build_quality: Rating,
    watch_quality: Rating,
    luxury: Rating,
  }),
  assembly_notes: z.string().describe("Compatibility checks and anything a builder must know"),
  visual: z
    .object({
      case_shape: z.enum(["round", "cushion", "tonneau", "square", "octagon"]),
      case_color: z.string().describe("Hex color of the case metal, e.g. #c9ccd1 for steel"),
      bezel: z.enum(["smooth", "fluted", "dive", "gmt", "tachymeter", "none"]),
      bezel_color: z.string().describe("Hex color"),
      dial_color: z.string().describe("Hex color"),
      dial_color_2: z.string().describe("Second hex color for gradients/sunburst edges; same as dial_color if flat"),
      dial_texture: z.enum(["flat", "sunburst", "gradient", "stone", "guilloche", "linen", "open_heart"]),
      index_style: z.enum(["batons", "arabic", "roman", "dots", "mixed"]),
      index_color: z.string().describe("Hex color"),
      hand_style: z.enum(["sword", "dauphine", "baton", "mercedes", "cathedral", "leaf", "syringe"]),
      hand_color: z.string().describe("Hex color"),
      seconds_color: z.string().describe("Hex color of the seconds hand"),
      strap_type: z.enum(["leather", "bracelet", "rubber", "nato", "mesh", "suede"]),
      strap_color: z.string().describe("Hex color"),
      show_date: z.boolean(),
      gmt_hand: z.boolean(),
    })
    .describe("How the gallery should draw the watch"),
});

export const RATING_RUBRIC = `
Rate each category with a whole number from 1 to 10, judged on the actual parts chosen, not on marketing copy.

build_quality — how durable and well made the parts are:
  1-3: plated base metal, mineral crystal, no real water resistance, unknown-origin parts
  4-6: 316L steel case, sapphire crystal, 50-100m WR, decent mod-grade parts with known sources
  7-8: 316L/904L or titanium with careful finishing, screw-down crown, 100m+ WR, quality bracelet/strap with solid end links
  9-10: precious metal or ceramic, exceptional tolerances and finishing, manufacture-grade components

watch_quality — how complicated the watch is and how much an enthusiast should appreciate it:
  1-3: basic quartz, three hands, nothing new
  4-6: proven automatic workhorse (NH35/Miyota 8215), thoughtful but familiar design
  7-8: higher-grade movement (Miyota 9 series, Sellita SW200 Elaboré+, NH34 GMT, chronograph) or a genuinely original design idea
  9-10: serious complications (true GMT, chronograph, moonphase, tourbillon), decorated movement, collector-level ideas

luxury — how premium the watch looks, feels and costs:
  1-3: everyday tool, budget parts
  4-6: premium-feeling details (sapphire, applied indices, good strap) on a moderate budget
  7-8: high-end materials, rich dial work, refined finishing that reads as luxury
  9-10: precious metals, gem-setting, artisanal dials, haute-horlogerie level

Be honest: a cheap build earns low scores even if it looks great. Explain each score by naming specific parts.
`.trim();
