/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0C0D12',
        surface: '#15161E',
        raised: '#1C1E29',
        border: '#303240',
        'border-subtle': '#252734',
        primary: {
          DEFAULT: '#7772EE',
          hover: '#645ED6',
          light: '#D0CCFF',
        },
        accent: {
          light: '#D0CCFF',
        },
        body: {
          DEFAULT: '#F3F3F8',
          secondary: '#A5A7B7',
          muted: '#7A7C8D',
        },
        success: {
          DEFAULT: '#75D9B0',
          surface: '#21392F',
          border: '#2E5243',
        },
        warning: {
          DEFAULT: '#F3C784',
          surface: '#3A2E1C',
          border: '#544125',
        },
        danger: {
          DEFAULT: '#F394A7',
          surface: '#3D1F26',
          border: '#592732',
        },
        'btn-secondary': '#252734',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      spacing: {
        '4.5': '18px',
      }
    },
  },
  plugins: [],
}
