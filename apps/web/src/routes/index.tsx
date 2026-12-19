import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"

import { brand } from "~/lib/brand"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-8">
      <p className="text-sm text-muted-foreground">v{brand.version}</p>
      <h1 className="text-4xl font-bold tracking-tight">{brand.name}</h1>
      <p className="text-lg text-muted-foreground">{brand.tagline}</p>
      <p>{brand.description.full}</p>
      <div className="flex gap-3">
        <Button asChild>
          <a href={brand.social.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </Button>
      </div>
    </main>
  )
}
