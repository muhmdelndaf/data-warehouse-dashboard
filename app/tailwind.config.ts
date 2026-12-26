import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#0B0F14', emerald: '#10B981', amber: '#F59E0B' },
      borderRadius: { glass: '22px' },
      fontFamily: { sans: ['var(--font-latin)', 'system-ui', 'sans-serif'], arabic: ['var(--font-arabic)', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;
