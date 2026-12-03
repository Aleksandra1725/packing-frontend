export function normalizeAddress(value) {
  const text = value.trim();

  if (!text) {
    throw new Error("Укажи адрес сервера.");
  }

  const address = /^https?:\/\//i.test(text) ? text : `http://${text}`;

  let url;

  try {
    url = new URL(address);
  } catch {
    throw new Error("Проверь адрес сервера.");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error("Укажи адрес вида http://127.0.0.1:8766");
  }

  return url.origin;
}

export async function request(server, path, options = {}) {
  const response = await fetch(`${server}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Сервер вернул ошибку ${response.status}.`);
  }

  return response.status === 204 ? null : response.json();
}
