import http from "../../services/http";
import { toChatMessage } from "./message";

export const fetchMessages = (room, signal) =>
  http
    .get("/messages", { params: { room }, signal })
    .then((response) => response.data.map(toChatMessage));
