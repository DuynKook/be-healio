import moduleAlias from "module-alias";
import path from "path";

let basePath: string;

if (process.env.NODE_ENV === "production") {
  // Khi chạy production, __dirname là /dist
  basePath = path.resolve(__dirname); // trỏ trực tiếp vào dist
} else {
  // Khi chạy dev, __dirname là /src
  basePath = path.resolve(__dirname, ".."); // trỏ vào src
}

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

console.log("Module aliases set for", process.env.NODE_ENV);
