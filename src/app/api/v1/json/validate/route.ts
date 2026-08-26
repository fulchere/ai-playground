import Ajv from "ajv";
import addFormats from "ajv-formats";
import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { jsonValidateSchema } from "@/lib/schemas/api";

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export const POST = withApiAuth("jsonValidate", async ({ auth, request }) => {
  const body = await request.json();
  const parsed = jsonValidateSchema.safeParse(body);
  if (!parsed.success) {
    return errors.badRequest(parsed.error.message);
  }

  const usage = await recordUsage(
    auth,
    "jsonValidate",
    1,
    request.headers.get("idempotency-key") ?? undefined,
  );
  if (!usage.ok) return errors.quotaExceeded();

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
});
