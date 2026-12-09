/** Server-only SAP HTTP client. Configure a reachable API base URL and token in deployment secrets. */
const baseUrl = process.env.SAP_API_BASE_URL;

export async function sapGet<T>(path: string): Promise<T> {
  if (!baseUrl) throw new Error("SAP_API_NOT_CONFIGURED");
  if (!path.startsWith("/") || path.startsWith("//")) throw new Error("INVALID_SAP_PATH");

  const url = new URL(path, baseUrl);
  const token = process.env.SAP_API_TOKEN;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`SAP_API_HTTP_${response.status}`);
  return response.json() as Promise<T>;
}
