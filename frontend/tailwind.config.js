/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#eef4ff",
        graphite: "#aab7d2",
        panel: "#0c1226",
        surface: "#050711"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(31, 41, 55, 0.10)"
      }
    }
  },
  plugins: []
};
