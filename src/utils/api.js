const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

function buildRequest(url, { method = "GET", body, headers = {}, ...rest } = {}) {
  const fetchHeaders = new Headers(headers);

  if (body instanceof FormData) {
    fetchHeaders.delete("Content-Type");
  }

  return fetch(url, {
    method,
    body,
    headers: fetchHeaders,
    ...rest,
  });
}

async function request(url, options) {
  const response = await buildRequest(`${API_BASE_URL}${url}`, options);
  let data;

  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || response.statusText || "Request failed");
    error.response = { data, status: response.status };
    throw error;
  }

  return { data };
}

export default {
  get: (url, options) => request(url, { method: "GET", ...options }),
  post: (url, body, options) => request(url, { method: "POST", body, ...options }),
};
