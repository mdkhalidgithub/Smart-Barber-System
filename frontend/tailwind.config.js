/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: "#0a0a0a",
        glass: "rgba(255, 255, 255, 0.05)",
        "glass-border": "rgba(255, 255, 255, 0.1)",
        accent: {
          blue: "#3b82f6",
          cyan: "#06b6d4",
        }
      },
      backgroundImage: {
        'futuristic-gradient': 'radial-gradient(circle at top right, #1e3a8a, #000000)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
