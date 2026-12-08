// One place for every request to the backend.
// It adds the login token automatically and turns errors into readable messages.
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "library_token";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data || {};
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export async function api(path, { method = "GET", body, formData } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = formData; // the browser sets the multipart header itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || "Something went wrong", res.status, data);
  return data;
}

// Mongo ids come back as "id" (from our toJSON), but populated sub-documents may use "_id".
export const idOf = (x) => (x && (x.id || x._id)) || "";

export async function getDigitalResources() {
  const data = await api("/digital");
  return data.resources || [];
}

export async function uploadDigitalPdf({ bookId, file }) {
  const formData = new FormData();
  formData.append("bookId", bookId);
  formData.append("pdf", file);
  const data = await api("/digital", { method: "POST", formData });
  return data.resource || data;
}

export async function setDigitalApproval(resourceId, approved) {
  const data = await api(`/digital/${resourceId}/approval`, {
    method: "PATCH",
    body: { approved },
  });
  return data.resource || data;
}