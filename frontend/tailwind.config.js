/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: 'var(--color-paper)',
          2: 'var(--color-paper-2)',
          3: 'var(--color-paper-3)',
          4: 'var(--color-paper-4)',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          2: 'var(--color-ink-2)',
          muted: 'var(--color-muted)',
          subtle: 'var(--color-subtle)',
        },
        rule: {
          DEFAULT: 'var(--color-rule)',
          2: 'var(--color-rule-2)',
          strong: 'var(--color-rule-strong)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          deep: 'var(--color-accent-deep)',
          soft: 'var(--color-accent-soft)',
          rule: 'var(--color-accent-rule)',
          ink: 'var(--color-accent-ink)',
        },
        obsidian: {
          DEFAULT: 'var(--color-obsidian)',
          2: 'var(--color-obsidian-2)',
          ink: 'var(--color-obsidian-ink)',
          muted: 'var(--color-obsidian-muted)',
          rule: 'var(--color-obsidian-rule)',
        },
        status: {
          ok: 'var(--color-ok)',
          'ok-soft': 'var(--color-ok-soft)',
          'ok-rule': 'var(--color-ok-rule)',
          warn: 'var(--color-warn)',
          'warn-soft': 'var(--color-warn-soft)',
          'warn-rule': 'var(--color-warn-rule)',
          bad: 'var(--color-bad)',
          'bad-soft': 'var(--color-bad-soft)',
          'bad-rule': 'var(--color-bad-rule)',
          info: 'var(--color-info)',
          'info-soft': 'var(--color-info-soft)',
          'info-rule': 'var(--color-info-rule)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        control: 'var(--radius-control)',
        card: 'var(--radius-card)',
        sheet: 'var(--radius-sheet)',
        badge: 'var(--radius-badge)',
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sheet: 'var(--shadow-sheet)',
      },
      transitionTimingFunction: {
        'wp-out': 'var(--ease-out)',
        'wp-in': 'var(--ease-in)',
      },
    },
  },
  plugins: [],
};
