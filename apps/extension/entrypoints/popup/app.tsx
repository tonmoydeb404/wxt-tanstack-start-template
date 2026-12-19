import { Button } from "@workspace/ui/components/button"
import { brand } from "../../lib/brand"

export default function App() {
  const webUrl = import.meta.env.VITE_WEB_URL || "http://localhost:3000"

  return (
    <main className="flex flex-col gap-4 p-5">
      <header>
        <h1 className="text-lg font-semibold">{brand.appName}</h1>
        <p className="text-sm text-muted-foreground">{brand.tagline}</p>
      </header>

      <Button asChild>
        <a href={webUrl} target="_blank" rel="noreferrer">
          Open web app
        </a>
      </Button>

      <footer className="text-xs text-muted-foreground">
        v{brand.version}
      </footer>
    </main>
  )
}
