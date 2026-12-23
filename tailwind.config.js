/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Outfit"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Lora"', 'Georgia', 'serif'],
      },
      colors: {
        border: 'var(--border)',
        input: 'var(--border)',
        ring: 'var(--primary)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        surface: 'var(--surface)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: '#FFFFFF',
        },
        sand: 'var(--sand)',
        muted: {
          DEFAULT: 'var(--surface)',
          foreground: 'var(--muted-foreground)',
        },
        sidebar: {
          DEFAULT: 'var(--sidebar-bg)',
          active: 'var(--sidebar-active)',
          foreground: 'var(--sidebar-text)',
        },
        status: {
          enquiry: '#3F70B2',
          survey: '#8267AC',
          quotation: '#A77435',
          confirmed: '#397E71',
          packing: '#BC763F',
          loading: '#8B6BB3',
          transit: '#28799B',
          delivered: '#24814E',
          unpacking: '#628B6A',
          completed: '#26734C',
          cancelled: '#9B8D91',
          damage: '#BF4448',
        },
      },
      borderRadius: {
        lg: '12px',
        md: '10px',
        sm: '8px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(48, 40, 47, 0.05), 0 1px 2px rgba(48, 40, 47, 0.03)',
        elevated: '0 8px 24px rgba(48, 40, 47, 0.08), 0 2px 6px rgba(48, 40, 47, 0.04)',
      },
    },
  },
  plugins: [],
};
