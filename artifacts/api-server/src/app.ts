import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { getAllowedOrigins } from "./lib/allowed-origins";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
const allowedOrigins = getAllowedOrigins();

if (allowedOrigins.length === 0) {
  logger.warn(
    "No CORS origins are configured, so cross-origin browser requests will be refused. Set ALLOWED_ORIGINS if a browser on another domain needs to read this API.",
  );
} else {
  logger.info({ allowedOrigins }, "CORS allowlist loaded");
}

app.use(
  cors({
    // An allowlist, not the default wildcard. `cors()` with no options
    // answers every request with `Access-Control-Allow-Origin: *`, which
    // lets any page on the internet read the response. Only a health check
    // is exposed today, but the policy is applied globally, so it would
    // silently cover whatever routes are added next.
    origin(origin, callback) {
      // No Origin header means this is not a browser cross-origin request
      // at all (curl, uptime probes, server to server). The same-origin
      // policy does not apply, so there is no access to grant.
      if (!origin) {
        callback(null, false);
        return;
      }

      callback(null, allowedOrigins.includes(origin.toLowerCase()));
    },
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
