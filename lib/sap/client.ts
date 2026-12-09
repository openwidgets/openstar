/** Server-only SAP HTTP client. Configure a reachable API base URL and token in deployment secrets. */
export async function sapGet<T>(path: string): Promise<T> {
  const configuredBase = process.env.SAP_API_BASE_URL;
  if (!configuredBase) throw new Error("SAP_API_NOT_CONFIGURED");

  let base: URL;
  try {
    base = new URL(configuredBase);
  } catch {
    throw new Error("SAP_API_BASE_URL_INVALID");
  }
  const localHttp = base.protocol === "http:" && ["localhost", "127.0.0.1"].includes(base.hostname);
  if (base.protocol !== "https:" && !localHttp) throw new Error("SAP_API_BASE_URL_MUST_USE_HTTPS");
  if (base.username || base.password || base.search || base.hash) throw new Error("SAP_API_BASE_URL_INVALID");

  // Accept only an absolute path within the configured origin; never allow a caller
  // to supply a full URL, protocol-relative URL, query, or fragment.
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("?") || path.includes("#")) {
    throw new Error("INVALID_SAP_PATH");
  }
  const url = new URL(path, base);
  if (url.origin !== base.origin) throw new Error("INVALID_SAP_PATH");

  const token = process.env.SAP_API_TOKEN;
  const response = await fetch(url, {
    method: "GET",
    redirect: "error",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`SAP_API_HTTP_${response.status}`);
  return response.json() as Promise<T>;
}
