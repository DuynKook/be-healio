import moduleAlias from "module-alias";
import path from "path";

// Set NODE_ENV mặc định
process.env.NODE_ENV = process.env.NODE_ENV || "development";

const isProd = process.env.NODE_ENV === "production";

// Base path: dev -> src, prod -> dist
const basePath = isProd
  ? path.resolve(__dirname, "../../dist")
  : path.resolve(__dirname, "..");

console.log("Module aliases set for", process.env.NODE_ENV);
console.log("Base path:", basePath);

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
