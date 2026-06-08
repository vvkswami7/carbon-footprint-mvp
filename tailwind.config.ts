import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        carbon: {
          ink: "#1f2933",
          muted: "#52606d",
          line: "#d9e2ec",
          mist: "#f5f7fa",
          forest: "#207a57",
          leaf: "#2f9e75",
          sky: "#2b6cb0",
          amber: "#b7791f"
        }
      },
      boxShadow: {
        shell: "0 18px 55px rgba(31, 41, 51, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
