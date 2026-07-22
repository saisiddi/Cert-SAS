import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          bg: '#0a0a0f',
          surface: '#12121a',
          card: '#1a1a2e',
          green: '#00ff88',
          pink: '#ff00aa',
          cyan: '#00ddff',
          text: '#ffffff',
          muted: '#6b6b80',
          border: '#1e1e2e',
          'border-strong': '#2a2a3f',
          danger: '#ff3355',
          warning: '#ffaa00',
        },
      },
      boxShadow: {
        'neon-green': '0 0 20px rgba(0,255,136,0.15)',
        'neon-pink': '0 0 20px rgba(255,0,170,0.15)',
        'neon-cyan': '0 0 20px rgba(0,221,255,0.15)',
        'brutal': '4px 4px 0px 0px #1a1a2e',
        'brutal-green': '4px 4px 0px 0px rgba(0,255,136,0.3)',
      },
    },
  },
  plugins: [],
};
export default config;
