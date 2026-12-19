'use client'

import { useTranslations } from 'next-intl'

import { Copy, useCopy } from '@/i18n/copy'

import * as React from 'react'
import Link from 'next/link'
import { CheckIcon, ChevronDownIcon, Code2Icon } from '@comwit/ui/icons'
import { Button } from '@comwit/ui-templates/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@comwit/ui-templates/sheet'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@comwit/ui-templates/collapsible'
import { cn } from '@comwit/ui-templates/lib/utils'
import { byName, groups, type Component } from '../_generated/catalog'
import { EXAMPLES } from '../_generated/examples'
import { CliCommand } from './cli-command'
import { CodeBlock } from './code-block'
import { EXHIBITS, SHELL_STEPS, ShellStepContext } from './exhibits'
import { markArrived } from './gallery-nav'

const CodeContext = React.createContext<(name: string) => void>(() => undefined)

/** "WithLabels" → "With labels" */
function humanize(name: string) {
  const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(' ')
  return words.map((w, i) => (i === 0 ? w : w.toLowerCase())).join(' ')
}

/** Use an exhibit when available; otherwise render the spec's gallery story. */
function Preview({ name }: { name: string }) {
  const Exhibit = EXHIBITS[name]
  if (Exhibit) return <Exhibit />
  const examples = EXAMPLES[name] ?? []
  const example = examples.find((e) => e.gallery) ?? examples[0]
  if (!example) return null
  return <example.Render />
}

/** "Built on Sonner" — the curated library behind a component, linked. Nothing when there is none. */
function Credits({ component: c, className }: { component: Component; className?: string }) {
  if (!c.credits.length) return null
  return (
    <p className={cn('text-caption text-muted-foreground', className)}>
      <Copy id="text234" />{' '}
      {c.credits.map((credit, i) => (
        <React.Fragment key={credit.href}>
          {i > 0 &&
            (i === c.credits.length - 1 ? (
              <>
                {' '}
                <Copy text="and" />{' '}
              </>
            ) : (
              ', '
            ))}
          <a
            href={credit.href}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-soft-foreground underline decoration-border underline-offset-[3px] transition-colors duration-fast hover:text-primary hover:decoration-primary"
          >
            {credit.label}
          </a>
        </React.Fragment>
      ))}
    </p>
  )
}

function CodeButton({ name, className }: { name: string; className?: string }) {
  const copy = useTranslations('Copy')
  const localize = useCopy()
  const openCode = React.useContext(CodeContext)
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn('shrink-0 text-muted-foreground hover:text-foreground', className)}
      onClick={() => openCode(name)}
      aria-label={copy('codeAndInstall', { name: localize(byName[name].title) })}
    >
      <Code2Icon /> <Copy id="text235" />{' '}
    </Button>
  )
}

/**
 * One row per item: name on the left, live exhibit on the right. Separate vertical positions let sidebar selections align each item to the top.
 */
function ItemInfo({
  component: c,
  sticky,
  children,
}: {
  component: Component
  sticky?: boolean
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        // Keep names sticky below the header beside tall phone exhibits.
        sticky && 'md:sticky md:top-[calc(var(--site-header-height)+24px)] md:self-start'
      )}
    >
      <div className="flex items-start justify-between gap-2 md:block">
        <div className="min-w-0">
          <h3 id={`${c.name}-title`} className="text-title-sm text-foreground">
            <Copy text={c.title} />
          </h3>
          {c.guide && (
            <Link
              href={c.guide}
              className="mt-1 inline-block text-caption font-medium text-soft-foreground underline decoration-border underline-offset-[3px] transition-colors duration-fast hover:text-primary hover:decoration-primary"
            >
              <Copy text="Guide" />
            </Link>
          )}
          <Credits component={c} className="mt-1" />
        </div>
        <CodeButton name={c.name} className="md:mt-2 md:-ml-3" />
      </div>
      {children}
    </div>
  )
}

/** Things to try on the phone. A line ticks itself once it is done; its button opens that part's code. */
function ShellSteps({ done }: { done: ReadonlySet<string> }) {
  const copy = useTranslations('Copy')
  const localize = useCopy()
  const openCode = React.useContext(CodeContext)
  return (
    <ol className="mt-4 grid gap-x-6 sm:grid-cols-2 md:grid-cols-1">
      {SHELL_STEPS.map(({ name, label }) => (
        <li key={name} className="flex min-h-9 items-center gap-2.5 text-body-sm">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-base',
              done.has(name)
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-strong text-transparent'
            )}
          >
            <CheckIcon className="size-3" strokeWidth={3} />
          </span>
          <span className={cn('min-w-0 flex-1', done.has(name) && 'text-muted-foreground')}>
            <Copy text={label} />
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => openCode(name)}
            aria-label={copy('codeAndInstall', { name: localize(byName[name].title) })}
          >
            <Code2Icon />
          </Button>
        </li>
      ))}
    </ol>
  )
}

/** Ids that also lead to this row, so links to parts and to rows that are gone still land here. */
function Anchors({ ids }: { ids: string[] }) {
  return ids.map((id) => (
    <span key={id} id={id} aria-hidden="true" className="pointer-events-none absolute top-0" />
  ))
}

const ROW = 'grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8'

/** Exhibit row: name plus a phone, panel, or card on a framed stage. Gray fills are part of many components, so the stage is not gray. */
function GalleryCard({ component: c }: { component: Component }) {
  const tall = c.exhibit === 'phone'
  // Glass over a flat gray looks like any white panel.
  const photo = c.group === 'surfaces' && c.exhibit === 'card'
  const [done, setDone] = React.useState<ReadonlySet<string>>(() => new Set())
  const markDone = React.useCallback(
    (step: string) => setDone((steps) => (steps.has(step) ? steps : new Set(steps).add(step))),
    []
  )
  return (
    <article
      id={c.name}
      data-gallery-item
      aria-labelledby={`${c.name}-title`}
      className={cn(ROW, 'relative border-t border-border py-8')}
    >
      <Anchors ids={c.anchors} />
      <ItemInfo component={c} sticky={tall}>
        {c.name === 'app-shell' ? <ShellSteps done={done} /> : null}
      </ItemInfo>
      <div
        data-gallery-stage="card"
        data-tone={photo ? 'sea' : undefined}
        className={cn(
          'flex min-w-0 items-center justify-center overflow-hidden rounded-card',
          photo ? 'ui-photo' : 'border border-border bg-background',
          // Fix the phone stage height: 612px phone, 36px footer, and padding. Every exhibit uses the same rectangle.
          tall
            ? 'h-[732px] px-4 py-8'
            : c.exhibit === 'wide'
              ? 'min-h-72 p-6 sm:p-8'
              : 'min-h-72 p-6'
        )}
      >
        <div className={cn('flex w-full justify-center', c.exhibit === 'card' && 'max-w-xl')}>
          <ShellStepContext.Provider value={markDone}>
            <Preview name={c.name} />
          </ShellStepContext.Provider>
        </div>
      </div>
    </article>
  )
}

/** Default row: name and live component without a surrounding card. */
function SpecimenRow({ component: c }: { component: Component }) {
  return (
    <div
      id={c.name}
      data-gallery-item
      data-gallery-stage="row"
      className={cn(ROW, 'border-t border-border py-7')}
    >
      <ItemInfo component={c} />
      <div className="flex min-w-0 items-center overflow-x-auto py-1">
        <Preview name={c.name} />
      </div>
    </div>
  )
}

function ComponentSheet({ name, onClose }: { name: string | null; onClose: () => void }) {
  const copy = useTranslations('Copy')
  // Retain the last item so content does not disappear during the exit animation.
  const [shown, setShown] = React.useState(name)
  if (name && name !== shown) setShown(name)
  const c = shown ? byName[shown] : null
  const live = shown ? (EXAMPLES[shown] ?? []) : []
  const importLine = c
    ? `import { ${c.parts.slice(0, 6).join(', ')}${c.parts.length > 6 ? ', …' : ''} } from '${c.importFrom}'`
    : ''

  return (
    <Sheet open={Boolean(name)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        glassVariant="frosted"
        closeLabel={copy('closeOverlay')}
        className="w-full gap-0 p-0 sm:max-w-2xl"
      >
        {c && (
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-border px-6 pt-6 pb-5">
              <SheetTitle className="text-title-lg">
                <Copy text={c.title} />
              </SheetTitle>
              <SheetDescription>
                <Copy text={c.summary} />
              </SheetDescription>
              <Credits component={c} />
            </SheetHeader>
            <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-6 py-6">
              <section className="space-y-2">
                <CliCommand command={c.cli} />
                <CodeBlock code={importLine} />
              </section>

              {live.map((ex) => (
                <section key={ex.name} className="space-y-3">
                  <div>
                    <h4 className="text-title-sm text-foreground">
                      <Copy text={humanize(ex.name)} />
                    </h4>
                    {ex.description && (
                      <p className="mt-0.5 text-body-sm text-soft-foreground">
                        <Copy text={ex.description} />
                      </p>
                    )}
                  </div>
                  <div className="flex min-h-40 items-center justify-center overflow-x-auto rounded-card border border-border bg-background p-6">
                    <ex.Render />
                  </div>
                  <Collapsible>
                    <CollapsibleTrigger className="group/code flex items-center gap-1 rounded-lg px-1 text-caption font-semibold text-muted-foreground transition-colors duration-fast hover:text-foreground">
                      <ChevronDownIcon className="size-3.5 transition-transform duration-base group-data-[state=open]/code:rotate-180" />
                      <Copy id="text235" />{' '}
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pt-2">
                      <CodeBlock code={ex.code} />
                    </CollapsibleContent>
                  </Collapsible>
                </section>
              ))}

              <section className="space-y-3 border-t border-border pt-6">
                {c.npmDeps.length > 0 && (
                  <p className="text-body-sm text-soft-foreground">
                    <Copy id="text236" />{' '}
                    {c.npmDeps.map((d, i) => (
                      <React.Fragment key={d}>
                        {i > 0 && ', '}
                        <code className="font-mono text-caption text-foreground">{d}</code>
                      </React.Fragment>
                    ))}
                    {c.registryDeps.length > 0 && (
                      <>
                        {' '}
                        <Copy id="text237" />{' '}
                        {c.registryDeps.map((d, i) => (
                          <React.Fragment key={d}>
                            {i > 0 && ', '}
                            <code className="font-mono text-caption text-foreground">{d}</code>
                          </React.Fragment>
                        ))}
                      </>
                    )}
                    .
                  </p>
                )}
                <Collapsible>
                  <CollapsibleTrigger className="group/src flex items-center gap-1 rounded-lg px-1 text-caption font-semibold text-muted-foreground transition-colors duration-fast hover:text-foreground">
                    <ChevronDownIcon className="size-3.5 transition-transform duration-base group-data-[state=open]/src:rotate-180" />
                    <Copy id="text238" />{' '}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-2">
                    <CodeBlock code={c.source} />
                  </CollapsibleContent>
                </Collapsible>
              </section>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

export function Gallery() {
  const [open, setOpen] = React.useState<string | null>(null)
  // Highlight destinations reached through external page links such as /ui/components#toast.
  React.useEffect(() => {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    const row = target?.closest<HTMLElement>('[data-gallery-item]')
    if (row) markArrived(row)
  }, [])
  return (
    <CodeContext.Provider value={setOpen}>
      {groups.map((g) => {
        const items = g.items.map((n) => byName[n]).filter((c) => !c.within)
        return (
          <section
            key={g.id}
            id={g.id}
            data-gallery-group
            aria-labelledby={`${g.id}-heading`}
            className="mt-20 first:mt-14"
          >
            <div className="mb-7 max-w-2xl">
              <h2 id={`${g.id}-heading`} className="text-display-sm text-foreground">
                <Copy text={g.title} />
              </h2>
              <p className="mt-2 text-body text-soft-foreground">
                <Copy text={g.blurb} />
              </p>
            </div>
            <div className="border-b border-border">
              {items.map((c) =>
                g.specimen ? (
                  <SpecimenRow key={c.name} component={c} />
                ) : (
                  <GalleryCard key={c.name} component={c} />
                )
              )}
            </div>
          </section>
        )
      })}
      <ComponentSheet name={open} onClose={() => setOpen(null)} />
    </CodeContext.Provider>
  )
}
