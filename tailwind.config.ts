import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/providers/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#e10600"
        }
      },
      keyframes: {
        pulseSOS: {
          '0%, 100%': { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(225,6,0, 0.7)' },
          '50%': { transform: 'scale(1.04)', boxShadow: '0 0 0 14px rgba(225,6,0, 0)' }
        }
      },
      animation: {
        pulseSOS: 'pulseSOS 1.6s ease-in-out infinite'
      }
    },
  },
  plugins: [],
};
export default config;
