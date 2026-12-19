import { randomUUID } from "node:crypto";

const SAFE_REQUEST_ID = /^[A-Za-z0-9._:-]{1,128}$/;

/**
 * Accepts a safe incoming X-Request-Id or generates a UUID, attaching it to both
 * the request object and the outgoing X-Request-Id response header.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */
export function requestIdMiddleware(req, res, next) {
  const incomingId = req.get("X-Request-Id");
  const requestId = incomingId && SAFE_REQUEST_ID.test(incomingId)
    ? incomingId
    : randomUUID();

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
}
