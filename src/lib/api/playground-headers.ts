/** Header required for server-side anonymous demo (docs/tools playgrounds). */
export const PLAYGROUND_HEADER = "X-ForgeKit-Playground";

export function playgroundHeaders(
  headers: Record<string, string>,
  apiKey?: string,
): Record<string, string> {
  if (!apiKey) headers[PLAYGROUND_HEADER] = "1";
  return headers;
}
