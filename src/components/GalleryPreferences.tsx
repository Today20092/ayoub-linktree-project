import * as React from 'react'
import { Grid2X2, Columns3, Minus, Plus, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { galleryColumns } from '@/lib/gallery-grid'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function GalleryPreferences() {
  const root = React.useRef<HTMLDivElement>(null)
  const viewTrigger = React.useRef<HTMLButtonElement>(null)
  const [optionsOpen, setOptionsOpen] = React.useState(false)
  const optionsId = React.useId()
  const [view, setView] = React.useState('masonry')
  const [order, setOrder] = React.useState('oldest')
  const [sizes, setSizes] = React.useState({ columns: 3, min: 2, max: 7 })

  React.useEffect(() => {
    const gallery = root.current?.closest<HTMLElement>('[data-gallery-browser]')
    if (!gallery) return
    const sync = () => {
      setView(gallery.dataset.galleryView ?? 'masonry')
      setOrder(gallery.dataset.galleryOrder ?? 'oldest')
      const levels = galleryColumns(gallery.clientWidth)
      setSizes({
        columns: Number(gallery.dataset.galleryColumns ?? 3),
        min: levels[0],
        max: levels.at(-1)!,
      })
    }
    sync()
    gallery.addEventListener('gallery:preferences', sync)
    return () => gallery.removeEventListener('gallery:preferences', sync)
  }, [])

  const change = (kind: 'view' | 'order', values: string[]) => {
    if (!values[0]) return
    if (kind === 'view') setView(values[0])
    else setOrder(values[0])
    root.current
      ?.closest('[data-gallery-browser]')
      ?.dispatchEvent(new CustomEvent(`gallery:${kind}`, { detail: values[0] }))
  }

  return (
    <div
      ref={root}
      className="contents"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && optionsOpen) {
          setOptionsOpen(false)
          viewTrigger.current?.focus()
        }
      }}
    >
      <ToggleGroup
        className="ml-auto"
        value={[order]}
        onValueChange={(values) => change('order', values)}
        aria-label="Photo order"
      >
        <ToggleGroupItem value="oldest">Oldest</ToggleGroupItem>
        <ToggleGroupItem value="newest">Newest</ToggleGroupItem>
      </ToggleGroup>
      <Button
        ref={viewTrigger}
        data-gallery-view-toggle
        variant="outline"
        className="aria-expanded:bg-muted min-h-11 max-[22.5rem]:w-11"
        aria-expanded={optionsOpen}
        aria-controls={optionsId}
        onClick={() => setOptionsOpen(!optionsOpen)}
      >
        <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
        <span className="max-[22.5rem]:sr-only">View</span>
      </Button>
      <div
        id={optionsId}
        data-gallery-view-options
        hidden={!optionsOpen}
        className="min-w-0 basis-full"
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 sm:flex sm:justify-end">
          <span className="text-muted-foreground text-sm" aria-hidden="true">
            Layout
          </span>
          <ToggleGroup
            className="w-full sm:w-auto"
            value={[view]}
            onValueChange={(values) => change('view', values)}
            aria-label="Gallery view"
          >
            <ToggleGroupItem value="masonry" className="flex-auto">
              <Columns3 className="max-[22.5rem]:hidden" aria-hidden="true" />
              Natural layout
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" className="flex-auto">
              <Grid2X2 className="max-[22.5rem]:hidden" aria-hidden="true" />
              Grid
            </ToggleGroupItem>
          </ToggleGroup>
          <span
            className="text-muted-foreground text-sm sm:ml-4"
            aria-hidden="true"
          >
            Photo size
          </span>
          <div className="flex gap-2" role="group" aria-label="Photo size">
            {(['smaller', 'larger'] as const).map((direction) => {
              const Icon = direction === 'smaller' ? Minus : Plus
              return (
                <Button
                  key={direction}
                  variant="outline"
                  size="icon"
                  className="h-11 flex-1 sm:w-11 sm:flex-none"
                  data-gallery-size={direction}
                  aria-label={
                    direction === 'smaller' ? 'Smaller photos' : 'Larger photos'
                  }
                  disabled={
                    sizes.columns ===
                    (direction === 'smaller' ? sizes.max : sizes.min)
                  }
                  onClick={() =>
                    root.current
                      ?.closest('[data-gallery-browser]')
                      ?.dispatchEvent(
                        new CustomEvent('gallery:size', { detail: direction }),
                      )
                  }
                >
                  <Icon aria-hidden="true" />
                </Button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
