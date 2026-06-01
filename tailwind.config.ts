import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        warm: {
          50: "#fdf8f0",
          100: "#faefd9",
          200: "#f5dba8",
          300: "#efc36e",
          400: "#e8a83c",
          500: "#e0901e",
          600: "#c97315",
          700: "#a75813",
          800: "#874517",
          900: "#6e3916",
        },
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "Nunito", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
