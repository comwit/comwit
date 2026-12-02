'use client'

import { EXAMPLES } from '../_generated/examples'

/** A live example from a component's Storybook spec, for use inside a guide: `<Example story="Toggle" />`. */
export function Example({ component = 'presence', story }: { component?: string; story: string }) {
  const example = (EXAMPLES[component] ?? []).find((entry) => entry.name === story)
  if (!example) return null
  return (
    <div className="not-prose my-6 grid min-h-40 place-items-center overflow-hidden rounded-card border border-border bg-muted/40 p-6">
      <example.Render />
    </div>
  )
}
