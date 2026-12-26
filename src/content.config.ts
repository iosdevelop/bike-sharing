import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

export const FEATURES = [
  "Soft seat",
  "Hand brakes",
  "Kickstand",
  "Multi-speed",
  "Cup holder",
  "Basket",
] as const;

const bikes = defineCollection({
  loader: file("src/data/bikes.json"),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      color: z.string(),
      features: z.array(z.enum(FEATURES)).min(1),
      photo: image(),
      alt: z.string().min(1),
    }),
});

export const collections = { bikes };
