import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { ERROR_CODES } from "./lib/errors.js";
import { sendError, sendSuccess } from "./lib/response.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { mongoAdminOpsRepository } from "./repositories/mongoAdminOpsRepository.js";
import { mongoAdminRepository } from "./repositories/mongoAdminRepository.js";
import { mongoArticleRepository } from "./repositories/mongoArticleRepository.js";
import { mongoCatalogRepository } from "./repositories/mongoCatalogRepository.js";
import { mongoContactRepository } from "./repositories/mongoContactRepository.js";
import { mongoOrderRepository } from "./repositories/mongoOrderRepository.js";
import { mongoReviewRepository } from "./repositories/mongoReviewRepository.js";
import { mongoSupportRepository } from "./repositories/mongoSupportRepository.js";
import { mongoVideoRepository } from "./repositories/mongoVideoRepository.js";
import { createAdminOpsRouter } from "./routes/adminOps.js";
import { createAdminRouter } from "./routes/admin.js";
import { createArticleRouter } from "./routes/articles.js";
import { createCatalogRouter } from "./routes/catalog.js";
import { createContactRouter } from "./routes/contact.js";
import { createOrderRouter } from "./routes/orders.js";
import { createReviewRouter } from "./routes/reviews.js";
import { createSupportRouter } from "./routes/support.js";
import { createVideoRouter } from "./routes/videos.js";

const app = express();

app.disable("x-powered-by");

app.use(requestIdMiddleware);

app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigin = process.env.CLIENT_ORIGIN;
      if (!origin || (allowedOrigin && origin === allowedOrigin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb", strict: true }));

app.get("/api/health", (_req, res) => {
  sendSuccess(res, { status: "ok" });
});

// Slices 2–4: Public catalog, collections, search, and product details routes.
app.use(
  "/api",
  createCatalogRouter({
    repository: mongoCatalogRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slice 5: COD & Contact-to-Order submission route (no online payment gateway in free build).
app.use(
  "/api",
  createOrderRouter({
    repository: mongoOrderRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slice 6: Parents hub & editorial articles routes.
app.use(
  "/api",
  createArticleRouter({
    repository: mongoArticleRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slice 7: Video gallery & detail routes (validated YouTube embeds).
app.use(
  "/api",
  createVideoRouter({
    repository: mongoVideoRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slice 8: Customer reviews & moderated submission routes.
app.use(
  "/api",
  createReviewRouter({
    repository: mongoReviewRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slice 11: Public contact inquiry submission route.
app.use(
  "/api",
  createContactRouter({
    repository: mongoContactRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slices 9–10: Private complaints (Email OTP) and 7-day returns/refunds routes.
app.use(
  "/api",
  createSupportRouter({
    repository: mongoSupportRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slices 12–13: Protected staff auth, RBAC, overview metrics, and catalog management.
app.use(
  "/api/admin",
  createAdminRouter({
    repository: mongoAdminRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

// Slices 14–16: Protected admin orders, content CMS, and moderation/support queues.
app.use(
  "/api/admin",
  createAdminOpsRouter({
    repository: mongoAdminOpsRepository,
    staffRepository: mongoAdminRepository,
    isDatabaseReady: () => mongoose.connection.readyState === 1,
  }),
);

app.use((req, res) => {
  sendError(req, res, {
    status: 404,
    code: ERROR_CODES.NOT_FOUND,
    message: "The requested resource was not found.",
  });
});

// Keep error handling last so parser errors and route errors use the API envelope.
app.use(errorHandler);

export { errorHandler };
export default app;
