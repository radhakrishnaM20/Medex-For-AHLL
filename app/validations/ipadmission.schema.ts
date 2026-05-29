import { z } from "zod";
import { REGEX} from '../constants/regex'


const sponsorSchema = z.object({
  sponsorName: z
    .string()
    .min(1, "Sponsor name required")
    .regex(REGEX.ALPHABETS, "Only alphabets allowed"),

  insuranceCompany: z
    .string()
    .min(1, "Insurance company required"),

  networkType: z
    .string()
    .min(1, "Network type required"),

  planName: z
    .string()
    .min(1, "Plan name required"),

  memberId: z
    .string()
    .min(1, "Member ID required")
    .regex(REGEX.MEMBER_ID, "Invalid member ID"),

  policyNumber: z
    .string()
    .min(1, "Policy number required")
    .regex(REGEX.POLICY_NUMBER, "Invalid policy number"),

  relationship: z
    .string()
    .min(1, "Relationship required"),
});

export const ipRegistrationSchema = z
  .object({
    patientName: z
      .string()
      .min(1, "Patient name required")
      .regex(REGEX.ALPHABETS),

    mobile: z
      .string()
      .regex(REGEX.MOBILE, "Invalid mobile number"),

    isPrimarySponsor: z.boolean(),
    isSecondarySponsor: z.boolean(),

    primarySponsor: sponsorSchema.optional(),
    secondarySponsor: sponsorSchema.optional(),
  })
  .superRefine((data, ctx) => {
    // Primary Sponsor Validation
    if (data.isPrimarySponsor) {
      if (!data.primarySponsor) {
        ctx.addIssue({
          code: "custom",
          path: ["primarySponsor"],
          message: "Primary sponsor details required",
        });
      }
    }

    // Secondary Sponsor Validation
    if (data.isSecondarySponsor) {
      if (!data.isPrimarySponsor) {
        ctx.addIssue({
          code: "custom",
          path: ["isSecondarySponsor"],
          message: "Primary sponsor required first",
        });
      }

      if (!data.secondarySponsor) {
        ctx.addIssue({
          code: "custom",
          path: ["secondarySponsor"],
          message: "Secondary sponsor details required",
        });
      }
    }
  });