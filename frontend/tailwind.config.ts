import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./pages/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#f7f8f5',
        ink: '#0f1720',
        brand: {
          50: '#ecf9f5',
          100: '#d4f2e8',
          500: '#1c9f7a',
          700: '#0f6b52'
        },
        accent: {
          100: '#ffe9cc',
          500: '#f08a24',
          700: '#b45d0b'
        },
        status: {
          green: '#1c9f7a',
          warn: '#f08a24',
          red: '#d64747'
        }
      },
      boxShadow: {
        card: '0 8px 24px rgba(15, 23, 32, 0.08)'
      },
      borderRadius: {
        xl2: '1.2rem'
      }
    }
  },
  plugins: []
};

export default config;
