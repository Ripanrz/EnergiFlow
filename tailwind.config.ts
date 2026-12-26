import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { slate: { 950: "#0F172A" } }, boxShadow: { soft: "0 4px 20px rgba(15,23,42,.05)" } } },
  plugins: [require("@tailwindcss/forms")],
};
export default config;
