import { io } from "socket.io-client";
import { API_ORIGIN, getAdminToken } from "./api.js";

const VISITOR_KEY = "vi_visitor_id";

/** A random id that stays in this browser, so the visitor's chat history comes back on return visits. */
export function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID(); // storage blocked: works for this session only
  }
}

const base = {
  path: "/socket.io",
  withCredentials: true,
  transports: ["websocket", "polling"],
  reconnectionDelayMax: 8000,
};

export const createVisitorSocket = () =>
  io(API_ORIGIN || undefined, { ...base, auth: { visitorId: getVisitorId() } });

export const createAdminSocket = () =>
  io(API_ORIGIN || undefined, {
    ...base,
    auth: { role: "admin", token: getAdminToken() },
  });
