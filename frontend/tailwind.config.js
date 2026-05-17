/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18212f",
        graphite: "#435064",
        panel: "#ffffff",
        surface: "#f5f7fb"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(31, 41, 55, 0.10)"
      }
    }
  },
  plugins: []
};
