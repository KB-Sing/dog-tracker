/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Neumorphic specific colors
        neu: {
          light: "hsl(var(--neu-light))",
          dark: "hsl(var(--neu-dark))",
          accent: "hsl(var(--neu-accent))",
          "accent-light": "hsl(var(--neu-accent-light))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1.5rem",
        "2xl": "2rem",
        "3xl": "3rem",
      },
      boxShadow: {
        'neu': 'var(--shadow-light)',
        'neu-inset': 'var(--shadow-dark)',
        'neu-pressed': 'var(--shadow-pressed)',
        'neu-raised': 'var(--shadow-raised)',
        'neu-glow': '0 0 20px hsl(var(--neu-accent) / 0.3)',
        'neu-glow-primary': '0 0 20px hsl(var(--primary) / 0.3)',
      },
      backgroundImage: {
        'neu-gradient': 'linear-gradient(135deg, hsl(var(--neu-light)) 0%, hsl(var(--neu-dark)) 100%)',
        'neu-accent-gradient': 'linear-gradient(135deg, hsl(var(--neu-accent-light)) 0%, hsl(var(--neu-accent)) 100%)',
        'neu-divider': 'linear-gradient(90deg, transparent 0%, hsl(var(--border)) 50%, transparent 100%)',
      },
      animation: {
        'neu-press': 'neu-press 0.2s ease-in-out',
        'neu-release': 'neu-release 0.2s ease-in-out',
        'neu-float': 'neu-float 3s ease-in-out infinite',
      },
      keyframes: {
        'neu-press': {
          '0%': { transform: 'translateY(0)', boxShadow: 'var(--shadow-light)' },
          '100%': { transform: 'translateY(2px)', boxShadow: 'var(--shadow-pressed)' },
        },
        'neu-release': {
          '0%': { transform: 'translateY(2px)', boxShadow: 'var(--shadow-pressed)' },
          '100%': { transform: 'translateY(0)', boxShadow: 'var(--shadow-light)' },
        },
        'neu-float': {
          '0%, 100%': { transform: 'translateY(0)', boxShadow: 'var(--shadow-light)' },
          '50%': { transform: 'translateY(-4px)', boxShadow: 'var(--shadow-raised)' },
        },
      },
    },
  },
  plugins: [],
}
