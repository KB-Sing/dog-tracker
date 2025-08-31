import Link from "next/link"

export default function NeumorphicDemoPage() {
  return (
    <div className="min-h-screen neu-bg p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">🎨 Neumorphic Design System</h1>
          <p className="text-xl text-muted-foreground">Green palette with soft shadows and depth</p>
          <Link href="/dashboard">
            <button className="neu-button mt-4">
              Back to Dashboard
            </button>
          </Link>
        </div>

        {/* Cards Section */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="neu-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Regular Card</h3>
            <p className="text-muted-foreground">Standard neumorphic card with light shadow</p>
          </div>

          <div className="neu-card-inset p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Inset Card</h3>
            <p className="text-muted-foreground">Pressed-in effect with inset shadow</p>
          </div>

          <div className="neu-card-elevated p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Elevated Card</h3>
            <p className="text-muted-foreground">Raised effect with stronger shadow</p>
          </div>
        </div>

        {/* Buttons Section */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Button Variants</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <button className="neu-button">Primary Button</button>
            <button className="neu-button-secondary">Secondary Button</button>
            <button className="neu-button bg-destructive text-destructive-foreground">Destructive</button>
            <button className="neu-button bg-accent text-accent-foreground">Accent</button>
          </div>
          
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <button className="neu-button w-full">Full Width</button>
            <button className="neu-button-secondary w-full">Full Width</button>
            <button className="neu-button text-sm">Small</button>
            <button className="neu-button-secondary text-sm">Small</button>
          </div>
        </div>

        {/* Form Elements */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Form Elements</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Input Field</label>
                <input 
                  type="text" 
                  placeholder="Type something..." 
                  className="neu-input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Textarea</label>
                <textarea 
                  placeholder="Multi-line text..." 
                  rows={3}
                  className="neu-input w-full resize-none"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Select</label>
                <select className="neu-input w-full">
                  <option>Option 1</option>
                  <option>Option 2</option>
                  <option>Option 3</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Checkbox</label>
                <div className="flex items-center space-x-3">
                  <input type="checkbox" className="neu-card-inset w-5 h-5" />
                  <span className="text-muted-foreground">Accept terms</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shadows and Effects */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Shadow Utilities</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="neu-shadow p-6 rounded-2xl">
              <p className="text-center text-sm text-muted-foreground">neu-shadow</p>
            </div>
            <div className="neu-shadow-inset p-6 rounded-2xl">
              <p className="text-center text-sm text-muted-foreground">neu-shadow-inset</p>
            </div>
            <div className="neu-shadow-pressed p-6 rounded-2xl">
              <p className="text-center text-sm text-muted-foreground">neu-shadow-pressed</p>
            </div>
            <div className="neu-shadow-raised p-6 rounded-2xl">
              <p className="text-center text-sm text-muted-foreground">neu-shadow-raised</p>
            </div>
          </div>
        </div>

        {/* Backgrounds */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Background Utilities</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="neu-bg p-8 rounded-2xl">
              <p className="text-center text-foreground">neu-bg</p>
            </div>
            <div className="neu-bg-accent p-8 rounded-2xl">
              <p className="text-center text-accent-foreground">neu-bg-accent</p>
            </div>
          </div>
        </div>

        {/* Glow Effects */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Glow Effects</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="neu-glow p-8 rounded-2xl">
              <p className="text-center text-foreground">neu-glow</p>
            </div>
            <div className="neu-glow-primary p-8 rounded-2xl">
              <p className="text-center text-foreground">neu-glow-primary</p>
            </div>
          </div>
        </div>

        {/* Color Palette */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Color Palette</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="bg-primary p-6 rounded-2xl text-primary-foreground text-center">
              Primary
            </div>
            <div className="bg-secondary p-6 rounded-2xl text-secondary-foreground text-center">
              Secondary
            </div>
            <div className="bg-accent p-6 rounded-2xl text-accent-foreground text-center">
              Accent
            </div>
            <div className="bg-muted p-6 rounded-2xl text-muted-foreground text-center">
              Muted
            </div>
          </div>
        </div>

        {/* Animations */}
        <div className="neu-card p-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Animations</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <button className="neu-button animate-neu-press">Press Animation</button>
            <button className="neu-button animate-neu-release">Release Animation</button>
            <button className="neu-button animate-neu-float">Float Animation</button>
          </div>
        </div>
      </div>
    </div>
  )
}
