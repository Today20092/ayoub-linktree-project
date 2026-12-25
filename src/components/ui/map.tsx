/*! Adapted from https://www.mapcn.dev/r/map.json (map, marker and controls).
MIT License

Copyright (c) 2025 Anmoldeep Singh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MapPin, Minus, Plus, LocateFixed } from 'lucide-react'
import type { Map as MapInstance } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import stylesheetUrl from 'maplibre-gl/dist/maplibre-gl.css?url'
import { Button } from './button'

const zoom = 14
function currentStyle() {
  return document.documentElement.classList.contains('dark')
    ? 'https://tiles.openfreemap.org/styles/dark'
    : 'https://tiles.openfreemap.org/styles/positron'
}

// Astro puts any imported CSS, even import(), on every page that shares the route.
// Linking it here keeps 71 KB off project pages without a map.
function loadStylesheet() {
  return new Promise<void>((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = stylesheetUrl
    link.onload = () => resolve()
    link.onerror = () => reject(new Error('Map stylesheet failed to load'))
    document.head.appendChild(link)
  })
}

type Props = { latitude: number; longitude: number; title: string }

export function LocationMap({ latitude, longitude, title }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState<{
    map: MapInstance
    marker: HTMLElement
  } | null>(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    const element = container.current
    if (!element) return
    let active = true
    let map: MapInstance | undefined
    let style = currentStyle()
    const observer = new MutationObserver(() => {
      const next = currentStyle()
      if (style === next) return
      style = next
      map?.setStyle(style, { diff: false })
    })
    const fail = () => {
      if (active) setLoading(false)
    }
    setLoading(true)
    const timeout = window.setTimeout(fail, 20000)
    const initialize = async () => {
      const [lib] = await Promise.all([import('maplibre-gl'), loadStylesheet()])
      if (!active) return
      lib.setWorkerUrl(workerUrl)
      const instance = new lib.Map({
        container: element,
        style,
        center: [longitude, latitude],
        zoom,
        cooperativeGestures: true,
        renderWorldCopies: false,
        attributionControl: { compact: true },
        locale: { 'Map.Title': `Map showing ${title}` },
      })
      map = instance
      if (!instance.painter) {
        fail()
        return
      }
      const marker = document.createElement('div')
      marker.setAttribute('aria-hidden', 'true')
      new lib.Marker({ element: marker, anchor: 'bottom' })
        .setLngLat([longitude, latitude])
        .addTo(instance)
      instance.once('load', () => {
        window.clearTimeout(timeout)
        if (active) setReady({ map: instance, marker })
      })
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      })
    }
    initialize().catch(fail)
    return () => {
      active = false
      window.clearTimeout(timeout)
      observer.disconnect()
      map?.remove()
    }
  }, [latitude, longitude, title])
  const fallback = (
    <a
      className="link"
      href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${zoom}/${latitude}/${longitude}`}
    >
      View on OpenStreetMap
    </a>
  )
  return (
    <>
      <div
        ref={container}
        className="absolute! inset-0 dark:[&_canvas]:brightness-200"
      />
      {!ready && (
        <div
          className="bg-muted absolute inset-0 grid place-items-center"
          role="status"
        >
          {!loading ? (
            fallback
          ) : (
            <span className="text-muted-foreground text-sm">Loading map…</span>
          )}
        </div>
      )}
      {ready && (
        <>
          {createPortal(
            <MapPin
              className="fill-primary text-primary-foreground size-10 drop-shadow-md"
              aria-hidden="true"
            />,
            ready.marker,
          )}
          <div className="bg-background border-border divide-border absolute top-3 right-3 flex flex-col divide-y border shadow-sm">
            {[
              {
                label: 'Zoom in',
                icon: Plus,
                action: () => ready.map.zoomIn(),
              },
              {
                label: 'Zoom out',
                icon: Minus,
                action: () => ready.map.zoomOut(),
              },
              {
                label: 'Recenter map',
                icon: LocateFixed,
                action: () =>
                  ready.map.easeTo({
                    center: [longitude, latitude],
                    zoom,
                    bearing: 0,
                    pitch: 0,
                  }),
              },
            ].map(({ label, icon: Icon, action }) => (
              <Button
                key={label}
                type="button"
                variant="ghost"
                size="icon-lg"
                className="size-10 rounded-none"
                aria-label={label}
                title={label}
                onClick={action}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
