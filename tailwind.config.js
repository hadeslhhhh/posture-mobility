/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        k: {
          bg: "#FAF8F3",
          paper: "#FFFDF9",
          sand: "#F3ECE1",
          photo: "#EDE4D6",
          line: "#E6DFD3",
          ink: "#2B2723",
          soft: "#5F5851",
          mute: "#8C857C",
          sage: "#7E8C77",
          sageSoft: "#E3E8DE",
          clay: "#C98458",
          claySoft: "#F6E4D6",
          lilac: "#E7E4F1",
          lilacInk: "#5E5880",
          red: "#A4493B",
          redSoft: "#F7E6E1",
        },
        brand: {
          aqua: "#62D0C4",
          ink: "#0B2A2E",
          teal: "#0E5A55",
          coral: "#F08A5D",
          slate: "#3C5A55",
          cream: "#F6F1E7",
          sand: "#EFE7D8",
          paper: "#FFFCF6",
        },
      },
      fontFamily: {
        body: ['"Manrope"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        kserif: ['"Cormorant Garamond"', "Georgia", "serif"],
        ksans: ['"Public Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        kmono: ['"Courier Prime"', "ui-monospace", "monospace"],
        dev: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
        devmono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
