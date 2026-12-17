import { z } from "zod";
import raw from "./resume.json" with { type: "json" };

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https?$/ });
const keywords = z.object({ name: text, keywords: z.array(text).min(1) });
const period = z
  .object({
    startDate: z.iso.date(),
    endDate: z.iso.date().optional(),
  })
  .refine(({ startDate, endDate }) => !endDate || startDate <= endDate, {
    message: "End date must not precede start date",
    path: ["endDate"],
  });
const position = period.safeExtend({
  position: text,
  summary: text,
  highlights: z.array(text),
});

// Validate the JSON Resume fields used here, including our websiteOnly extension.
export const schema = z.strictObject({
  $schema: url,
  basics: z.strictObject({
    name: text,
    label: text,
    email: z.email(),
    website: url,
    summary: text,
    location: z.strictObject({
      city: text,
      region: text,
      countryCode: z.string().regex(/^[A-Z]{2}$/),
    }),
    profiles: z.array(z.object({ network: text, username: text, url })),
  }),
  work: z
    .array(position.safeExtend({ company: text, website: url.optional() }))
    .min(1),
  volunteer: z.array(
    position.safeExtend({
      organization: text,
      url,
      websiteOnly: z.boolean().optional(),
    }),
  ),
  education: z.array(
    period.safeExtend({
      institution: text,
      area: text,
      studyType: text,
      courses: z.array(text),
    }),
  ),
  certificates: z.array(
    z.object({
      name: text,
      date: z.iso.date(),
      issuer: text,
      url: url.optional(),
    }),
  ),
  publications: z.array(
    z.object({
      name: text,
      publisher: text,
      releaseDate: z.iso.date(),
      summary: text,
      website: url.optional(),
    }),
  ),
  skills: z.array(keywords).min(1),
  languages: z.array(z.object({ language: text, fluency: text })),
  interests: z.array(keywords),
  references: z.array(z.object({ name: text, reference: text })),
});

export const resume = schema.parse(raw);
export type Profile = "website" | "public-pdf" | "application";

export function forProfile(profile: Profile, phone?: string) {
  const website = profile === "website";
  return {
    ...resume,
    basics: {
      ...resume.basics,
      picture: website ? "./portrait.png" : undefined,
      pdfUrl: website ? "./resume.pdf" : undefined,
      phone:
        profile === "application" && phone
          ? z
              .string()
              .regex(/^\+?[\d ().-]{7,25}$/)
              .parse(phone)
          : undefined,
    },
    volunteer: resume.volunteer.filter(
      (entry) => website || !entry.websiteOnly,
    ),
    references: website ? resume.references : [],
  };
}

export type Resume = ReturnType<typeof forProfile>;
