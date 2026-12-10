// Salin worker MapLibre ke public/ — bundler tidak bisa me-resolve worker v6 secara otomatis.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/maplibre", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre/maplibre-gl-worker.mjs");
console.log("maplibre worker → public/maplibre/");
