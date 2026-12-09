/**
 * Integration config is metadata only, not a secret store.
 * Reject credential-shaped keys before persisting arbitrary JSON.
 */
const forbiddenKey = /(secret|password|passwd|token|api[_-]?key|client[_-]?secret|private[_-]?key|credential|authorization)/i;

function containsSensitiveKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsSensitiveKey);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value as Record<string, unknown>).some(
    ([key, nested]) => forbiddenKey.test(key) || containsSensitiveKey(nested)
  );
}

export function parseSafeIntegrationConfig(raw: string): Record<string, unknown> {
  if (raw.length > 16_000) throw new Error("Configuration is too large");
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Configuration must be valid JSON");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Configuration must be a JSON object");
  }
  if (containsSensitiveKey(value)) {
    throw new Error("Integration metadata cannot contain credentials or secret-like fields");
  }
  return value as Record<string, unknown>;
}
