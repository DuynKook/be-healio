import moduleAlias from "module-alias";
import path from "path";

// Kiểm tra NODE_ENV
const isDev = process.env.NODE_ENV !== "production";

// Base path: dev chạy src, prod chạy dist
const basePath = isDev
  ? path.resolve(__dirname, "..") // src/config -> base = src
  : path.resolve(__dirname, "../dist"); // production -> base = dist

moduleAlias.addAliases({
  config: path.join(basePath, "config"),
  controllers: path.join(basePath, "controllers"),
  models: path.join(basePath, "models"),
  routes: path.join(basePath, "routes"),
  services: path.join(basePath, "services"),
  middleware: path.join(basePath, "middleware"),
  utils: path.join(basePath, "utils"),
  constants: path.join(basePath, "constants"),
  templates: path.join(basePath, "templates"),
  cron: path.join(basePath, "cron"),
});

console.log(
  `Module aliases set for ${isDev ? "development" : "production"} mode`
);
