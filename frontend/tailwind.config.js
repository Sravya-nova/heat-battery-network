/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0b0f19',
          800: '#111827',
          700: '#1f293d',
          600: '#374151',
        },
        brand: {
          orange: '#ff6b35',
          cyan: '#00f2fe',
          purple: '#9d4edf',
          green: '#10b981',
          blue: '#3b82f6',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow-dash': 'dash 20s linear infinite',
      },
      keyframes: {
        dash: {
          'to': { strokeDashoffset: '-100' },
        }
      }
    },
  },
  plugins: [],
}
