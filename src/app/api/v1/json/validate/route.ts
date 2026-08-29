import Ajv from "ajv";
import addFormats from "ajv-formats";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { jsonValidateSchema } from "@/lib/schemas/api";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export const POST = withPaidRoute(
  "jsonValidate",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = jsonValidateSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "jsonValidate",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const { json, schema } = parsed.data;

    if (!schema) {
      const valid = typeof json === "object" && json !== null;
      return Response.json({
        valid,
        errors: valid ? [] : [{ message: "Invalid JSON structure" }],
      });
    }

    const validate = ajv.compile(schema);
    const valid = validate(json);

    return Response.json({
      valid: !!valid,
      errors: validate.errors ?? [],
    });
  },
  {
    price: X402_PRICES.jsonValidate,
    description: "ForgeKit JSON Schema validation",
    mimeType: "application/json",
  },
);
