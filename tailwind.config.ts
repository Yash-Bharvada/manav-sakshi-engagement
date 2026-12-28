import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { ruby: "#1B0408", champagne: "#E6C999", ivory: "#F7EFE6" },
    },
  },
  plugins: [],
} satisfies Config;
