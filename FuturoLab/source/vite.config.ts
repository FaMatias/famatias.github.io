import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

// base './' para que el dist funcione desde cualquier subcarpeta
// (por ejemplo famatias.github.io/FuturoLab/) sin tocar rutas.
export default defineConfig({
  base: "./",
  plugins: [solid()],
});
