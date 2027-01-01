import * as React from 'react'
import { galleryObjectUrl } from '@/lib/gallery-media'
import {
  Check,
  Copy,
  EyeOff,
  ImagePlus,
  Link,
  Loader2,
  RotateCcw,
  Star,
  Trash2,
  X,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type {
  GalleryInvite,
  GalleryPhoto,
  GallerySettings,
  GalleryStatus,
  GuestPhoto,
} from '@/lib/gallery-data'

type ProfessionalPhoto = {
  src: string
  alt: string
  filename: string
  width: number
  height: number
  hidden: boolean
}

type AdminGalleryProps = {
  eventSlug: string
  eventMeta: {
    title: string
    summary: string
    category: string
    eventDate: string
    eventTime: string
    eventVenue: string
    comingSoon: boolean
    visibilityStatus: GalleryStatus
    coverSrc?: string
  }
  sharing: { unlisted: boolean; token?: string | null; portfolio: boolean }
  settings: GallerySettings | null
  guests: GuestPhoto[]
  uploadedPhotos: GalleryPhoto[]
  invites: GalleryInvite[]
  professional: ProfessionalPhoto[]
}

type Action =
  | {
      action: 'updateEvent'
      title: string
      summary: string
      category: string
      eventDate: string
      eventTime: string
      eventVenue: string
      comingSoon: boolean
      visibilityStatus: GalleryStatus
    }
  | {
      action: 'settings'
      uploadsEnabled: boolean
      rotateLink?: boolean
    }
  | { action: 'sharing'; unlisted: boolean; rotateLink?: boolean }
  | {
      action: 'approveGuest' | 'rejectGuest' | 'removeGuest'
      photoId: string
    }
  | {
      action: 'hideProfessional' | 'restoreProfessional'
      filename: string
    }
  | {
      action: 'setCover'
      src: string
      width: number
      height: number
      alt: string
    }

function PhotoTile({
  src,
  alt,
  label,
  cover,
  selected,
  onSelect,
  onOpen,
  onSetCover,
}: {
  src: string
  alt: string
  label: string
  cover?: boolean
  selected: boolean
  onSelect: () => void
  onOpen: () => void
  onSetCover?: () => void
}) {
  return (
    <article className="border-border bg-card group relative overflow-hidden rounded-xl border">
      <button
        type="button"
        className="bg-muted block aspect-[4/3] w-full bg-cover bg-center text-left"
        style={{ backgroundImage: `url("${src}")` }}
        onClick={onOpen}
        aria-label={`Open ${alt || label} full screen`}
      />
      <button
        type="button"
        className="hover:text-link block w-full truncate p-3 text-left text-xs font-medium"
        onClick={onOpen}
      >
        {label}
      </button>
      {onSetCover && (
        <button
          type="button"
          className="bg-background/90 hover:text-link absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full shadow-sm"
          onClick={onSetCover}
          aria-label={cover ? `${label} is the cover` : `Set ${label} as cover`}
        >
          <Star
            className={cover ? 'fill-link text-link size-4' : 'size-4'}
            aria-hidden="true"
          />
        </button>
      )}
      <input
        type="checkbox"
        className="accent-primary absolute top-3 left-3 size-6"
        checked={selected}
        onChange={onSelect}
        aria-label={`Select ${label}`}
      />
    </article>
  )
}

type ReviewPhoto = {
  key: string
  src: string
  alt: string
  label: string
}

async function responseError(response: Response) {
  try {
    const body: unknown = await response.json()
    if (
      body &&
      typeof body === 'object' &&
      'error' in body &&
      typeof body.error === 'string'
    ) {
      return body.error
    }
  } catch {
    // Status fallback covers non-JSON responses.
  }
  return `Request failed with status ${response.status}.`
}

function uploadForm(
  url: string,
  formData: FormData,
  onProgress: (progress: number) => void,
) {
  return new Promise<Response>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', url)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }
    request.onload = () =>
      resolve(
        new Response(request.responseText || null, {
          status: request.status,
          statusText: request.statusText,
          headers: {
            'content-type': request.getResponseHeader('content-type') ?? '',
          },
        }),
      )
    request.onerror = () => reject(new Error('Upload failed.'))
    request.send(formData)
  })
}

function formatTime(value: string) {
  if (!value) return ''
  const [hour = '0', minute = '00'] = value.split(':')
  const parsedHour = Number(hour)
  const period = parsedHour >= 12 ? 'PM' : 'AM'
  const displayHour = parsedHour % 12 || 12
  return `${displayHour}:${minute} ${period}`
}

function timeRange(start: string, end: string) {
  if (start && end) return `${formatTime(start)} to ${formatTime(end)}`
  return formatTime(start || end)
}

function parseTimeRange(value: string) {
  return [...value.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/gi)]
    .slice(0, 2)
    .map((match) => {
      let hour = Number(match[1])
      const minute = match[2] ?? '00'
      const period = match[3]?.toLowerCase()
      if (period === 'pm' && hour < 12) hour += 12
      if (period === 'am' && hour === 12) hour = 0
      return `${String(hour).padStart(2, '0')}:${minute}`
    })
}

function GalleryLink({ url, label }: { url: string; label: string }) {
  const [status, setStatus] = React.useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied.')
    } catch {
      setStatus('Select the link and copy it manually.')
    }
  }
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <code className="bg-muted truncate rounded-md px-3 py-2 text-sm select-all">
        {url}
      </code>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-11"
        aria-label={label}
        title={label}
        onClick={copy}
      >
        <Copy aria-hidden="true" />
      </Button>
      <span role="status" className="col-span-2 text-sm empty:hidden">
        {status}
      </span>
    </div>
  )
}

export default function AdminGallery({
  eventSlug,
  eventMeta,
  sharing,
  settings,
  guests,
  uploadedPhotos,
  invites,
  professional,
}: AdminGalleryProps) {
  const [selected, setSelected] = React.useState(new Set<string>())
  const [uploadsEnabled, setUploadsEnabled] = React.useState(
    Boolean(settings?.uploads_enabled),
  )
  const [unlisted, setUnlisted] = React.useState(sharing.unlisted)
  const [meta, setMeta] = React.useState(eventMeta)
  const [[startTime, endTime], setTimes] = React.useState(() =>
    parseTimeRange(eventMeta.eventTime),
  )
  const [guestName, setGuestName] = React.useState('')
  const [inviteList, setInviteList] = React.useState(invites)
  const [origin, setOrigin] = React.useState('')
  const [uploadFiles, setUploadFiles] = React.useState<File[]>([])
  const [flyerFile, setFlyerFile] = React.useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = React.useState('')
  const [coverSrc, setCoverSrc] = React.useState(eventMeta.coverSrc ?? '')
  const [pending, setPending] = React.useState(false)
  const sections = ['Details', 'Sharing & uploads', 'Guest access', 'Photos']
  const [activeSection, setActiveSection] = React.useState(() => {
    const hash = typeof window === 'undefined' ? '' : window.location.hash
    return (
      sections.find(
        (section) => hash === `#gallery-${sections.indexOf(section)}`,
      ) ?? 'Details'
    )
  })
  const [message, setMessage] = React.useState('')
  const [error, setError] = React.useState('')
  const [reviewKey, setReviewKey] = React.useState<string | null>(null)
  const [hiddenFilenames, setHiddenFilenames] = React.useState(
    () =>
      new Set(
        professional
          .filter(({ hidden }) => hidden)
          .map(({ filename }) => filename),
      ),
  )

  const pendingGuests = guests.filter(({ status }) => status === 'pending')
  const publishedGuests = guests.filter(({ status }) => status === 'published')
  const visibleProfessional = professional.filter(
    ({ filename }) => !hiddenFilenames.has(filename),
  )
  const hiddenProfessional = professional.filter(({ filename }) =>
    hiddenFilenames.has(filename),
  )
  const reviewPhotos = React.useMemo<ReviewPhoto[]>(
    () => [
      ...pendingGuests.map((photo) => ({
        key: `pending:${photo.id}`,
        src: `/api/admin/galleries/${eventSlug}?photo=${photo.id}`,
        alt: photo.alt,
        label: photo.original_filename,
      })),
      ...publishedGuests.map((photo) => ({
        key: `published:${photo.id}`,
        src: `/api/admin/galleries/${eventSlug}?photo=${photo.id}`,
        alt: photo.alt,
        label: photo.original_filename,
      })),
      ...uploadedPhotos.map((photo) => ({
        key: `uploaded:${photo.id}`,
        src: galleryObjectUrl(photo.object_key),
        alt: photo.alt,
        label: photo.uploader_name
          ? `${photo.original_filename} by ${photo.uploader_name}`
          : photo.original_filename,
      })),
      ...visibleProfessional.map((photo) => ({
        key: `professional:${photo.filename}`,
        src: photo.src,
        alt: photo.alt,
        label: photo.filename,
      })),
      ...hiddenProfessional.map((photo) => ({
        key: `hidden:${photo.filename}`,
        src: photo.src,
        alt: photo.alt,
        label: photo.filename,
      })),
    ],
    [
      eventSlug,
      hiddenProfessional,
      pendingGuests,
      publishedGuests,
      uploadedPhotos,
      visibleProfessional,
    ],
  )
  const reviewIndex = reviewPhotos.findIndex((photo) => photo.key === reviewKey)
  const reviewPhoto = reviewIndex >= 0 ? reviewPhotos[reviewIndex] : null

  React.useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  React.useEffect(() => {
    if (!reviewPhoto) return

    function move(offset: number) {
      setReviewKey((currentKey) => {
        const currentIndex = reviewPhotos.findIndex(
          (photo) => photo.key === currentKey,
        )
        const start = currentIndex >= 0 ? currentIndex : 0
        return (
          reviewPhotos[
            (start + offset + reviewPhotos.length) % reviewPhotos.length
          ]?.key ?? currentKey
        )
      })
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setReviewKey(null)
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [reviewPhoto, reviewPhotos])

  function toggle(key: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function send(action: Action) {
    const response = await fetch(`/api/admin/galleries/${eventSlug}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(action),
    })
    if (!response.ok) {
      const body: unknown = await response.json()
      throw new Error(
        body &&
          typeof body === 'object' &&
          'error' in body &&
          typeof body.error === 'string'
          ? body.error
          : `Request failed with status ${response.status}.`,
      )
    }
  }

  async function run(actions: Action[], success: string) {
    if (!actions.length) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      for (const action of actions) await send(action)
      setSelected(new Set())
      setMessage(success)
      window.location.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Action failed.')
    } finally {
      setPending(false)
    }
  }

  async function runInPlace(
    actions: Action[],
    success: string,
    afterSuccess: () => void,
  ) {
    if (!actions.length) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      for (const action of actions) await send(action)
      setSelected(new Set())
      setMessage(success)
      afterSuccess()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Action failed.')
    } finally {
      setPending(false)
    }
  }

  async function saveEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await run(
      [
        {
          action: 'updateEvent',
          title: meta.title,
          summary: meta.summary,
          category: meta.category,
          eventDate: meta.eventDate,
          eventTime:
            timeRange(startTime ?? '', endTime ?? '') || meta.eventTime,
          eventVenue: meta.eventVenue,
          comingSoon: meta.visibilityStatus === 'coming_soon',
          visibilityStatus: meta.visibilityStatus,
        },
      ],
      'Event details saved.',
    )
  }

  async function uploadAdminPhotos(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!uploadFiles.length) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      for (const file of uploadFiles) {
        const formData = new FormData()
        formData.set('action', 'uploadAdminPhoto')
        formData.set('photo', file)
        setUploadProgress(`Uploading ${file.name}`)
        const response = await uploadForm(
          `/api/admin/galleries/${eventSlug}`,
          formData,
          (progress) =>
            setUploadProgress(`Uploading ${file.name}: ${progress}%`),
        )
        if (!response.ok) throw new Error(await responseError(response))
      }
      setMessage('Photos uploaded.')
      window.location.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Upload failed.')
    } finally {
      setPending(false)
      setUploadProgress('')
    }
  }

  async function updateFlyer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!flyerFile) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      const formData = new FormData()
      formData.set('action', 'updateFlyer')
      formData.set('flyer', flyerFile)
      const response = await uploadForm(
        `/api/admin/galleries/${eventSlug}`,
        formData,
        (progress) => setUploadProgress(`Uploading flyer: ${progress}%`),
      )
      if (!response.ok) throw new Error(await responseError(response))
      setMessage('Flyer updated.')
      window.location.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Flyer update failed.')
    } finally {
      setPending(false)
      setUploadProgress('')
    }
  }

  async function createInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!guestName.trim()) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`/api/admin/galleries/${eventSlug}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'createInvite', guestName }),
      })
      if (!response.ok) throw new Error(await responseError(response))
      const body = (await response.json()) as { token: string }
      const invite = {
        token: body.token,
        event_slug: eventSlug,
        guest_name: guestName.trim(),
        created_at: Math.floor(Date.now() / 1000),
        last_used_at: null,
      }
      setInviteList((current) => [invite, ...current])
      setGuestName('')
      setMessage('Guest invite created.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Invite failed.')
    } finally {
      setPending(false)
    }
  }

  function confirmAndRun(actions: Action[], prompt: string, success: string) {
    if (actions.length && window.confirm(prompt)) {
      void run(actions, success)
    }
  }

  function selectedActions(prefix: string, build: (value: string) => Action) {
    return [...selected]
      .filter((key) => key.startsWith(`${prefix}:`))
      .map((key) => build(key.slice(prefix.length + 1)))
  }

  function moveReview(offset: number) {
    if (!reviewPhotos.length) return
    const start = reviewIndex >= 0 ? reviewIndex : 0
    setReviewKey(
      reviewPhotos[(start + offset + reviewPhotos.length) % reviewPhotos.length]
        .key,
    )
  }

  function adjacentReviewKey() {
    if (reviewPhotos.length < 2) return null
    const start = reviewIndex >= 0 ? reviewIndex : 0
    return reviewPhotos[(start + 1) % reviewPhotos.length].key
  }

  function coverAction(image: {
    src: string
    width: number
    height: number
    alt: string
  }): Action {
    return {
      action: 'setCover',
      src: image.src,
      width: image.width,
      height: image.height,
      alt: image.alt,
    }
  }

  async function setCover(image: {
    src: string
    width: number
    height: number
    alt: string
  }) {
    await runInPlace([coverAction(image)], 'Cover photo updated.', () =>
      setCoverSrc(image.src),
    )
  }

  const publicGalleryUrl = origin
    ? `${origin}/galleries/${eventSlug}/`
    : `/galleries/${eventSlug}/`

  return (
    <div className="space-y-6 [&_button]:h-auto [&_button]:min-h-11 [&_button]:max-w-full [&_button]:whitespace-normal [&_input:not([type=checkbox])]:min-h-11 [&_select]:min-h-11 [&_select]:max-w-full [&_select]:min-w-0">
      <nav
        aria-label="Gallery settings"
        className="bg-muted/50 grid grid-cols-2 gap-2 rounded-2xl p-2 sm:flex sm:flex-wrap"
      >
        {sections.map((section) => (
          <Button
            key={section}
            type="button"
            variant={activeSection === section ? 'default' : 'ghost'}
            aria-pressed={activeSection === section}
            onClick={() => {
              setActiveSection(section)
              window.history.replaceState(
                null,
                '',
                `#gallery-${sections.indexOf(section)}`,
              )
            }}
          >
            {section}
            {section === 'Photos' && pendingGuests.length > 0
              ? ` · ${pendingGuests.length} pending`
              : ''}
          </Button>
        ))}
      </nav>
      {(message || error) && (
        <p
          className={error ? 'text-destructive text-sm' : 'text-sm font-medium'}
          role="status"
        >
          {error || message}
        </p>
      )}
      {uploadProgress && (
        <p className="text-muted-foreground text-sm" role="status">
          {uploadProgress}
        </p>
      )}

      <div hidden={activeSection !== 'Details'}>
        <Card>
          <CardHeader>
            <CardTitle>Event details</CardTitle>
            <CardDescription>
              These details power the public gallery and coming-soon view.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={saveEvent}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="event-title">Name</Label>
                  <Input
                    id="event-title"
                    value={meta.title}
                    onChange={(event) =>
                      setMeta((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-category">Category</Label>
                  <Input
                    id="event-category"
                    value={meta.category}
                    onChange={(event) =>
                      setMeta((current) => ({
                        ...current,
                        category: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-summary">About information</Label>
                <Textarea
                  id="event-summary"
                  rows={4}
                  value={meta.summary}
                  onChange={(event) =>
                    setMeta((current) => ({
                      ...current,
                      summary: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="event-date">Date</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={meta.eventDate}
                    onChange={(event) =>
                      setMeta((current) => ({
                        ...current,
                        eventDate: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="event-start-time">Start time</Label>
                    <Input
                      id="event-start-time"
                      type="time"
                      value={startTime ?? ''}
                      onChange={(event) => {
                        const next = event.target.value
                        setTimes([next, endTime])
                        setMeta((current) => ({
                          ...current,
                          eventTime: timeRange(next, endTime ?? ''),
                        }))
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-end-time">End time</Label>
                    <Input
                      id="event-end-time"
                      type="time"
                      value={endTime ?? ''}
                      onChange={(event) => {
                        const next = event.target.value
                        setTimes([startTime, next])
                        setMeta((current) => ({
                          ...current,
                          eventTime: timeRange(startTime ?? '', next),
                        }))
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-venue">Venue</Label>
                <Input
                  id="event-venue"
                  value={meta.eventVenue}
                  autoComplete="street-address"
                  onChange={(event) =>
                    setMeta((current) => ({
                      ...current,
                      eventVenue: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-status">Public status</Label>
                <select
                  id="event-status"
                  className="border-input bg-background ring-offset-background focus-visible:ring-ring h-10 rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  value={meta.visibilityStatus}
                  onChange={(event) =>
                    setMeta((current) => ({
                      ...current,
                      visibilityStatus: event.target.value as GalleryStatus,
                      comingSoon: event.target.value === 'coming_soon',
                    }))
                  }
                >
                  <option value="published">Published</option>
                  <option value="coming_soon">Coming soon</option>
                  <option value="hidden">Hidden</option>
                </select>
                <p className="text-muted-foreground text-sm">
                  Published shows photos, coming soon hides photos, hidden
                  removes the gallery from public pages.
                </p>
              </div>
              <Button
                type="submit"
                className="sm:justify-self-start"
                disabled={pending}
              >
                {pending && (
                  <Loader2
                    className="animate-spin"
                    data-icon="inline-start"
                    aria-hidden="true"
                  />
                )}
                Save event
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div hidden={activeSection !== 'Sharing & uploads'}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Public gallery link</CardTitle>
            </CardHeader>
            <CardContent>
              <GalleryLink
                key={publicGalleryUrl}
                url={publicGalleryUrl}
                label="Copy public link"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Flyer or cover photo</CardTitle>
              <CardDescription>
                Replace the flyer and use it as the gallery cover.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={updateFlyer}>
                <Input
                  type="file"
                  aria-label="Choose a flyer or cover photo"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                  onChange={(event) =>
                    setFlyerFile(event.target.files?.[0] ?? null)
                  }
                />
                <Button type="submit" disabled={pending || !flyerFile}>
                  <ImagePlus data-icon="inline-start" aria-hidden="true" />
                  Replace flyer
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upload photographer photos</CardTitle>
              <CardDescription>
                Add photographer photos to this gallery. Photos follow its
                public visibility setting.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={uploadAdminPhotos}>
                <Input
                  type="file"
                  multiple
                  aria-label="Choose photographer photos"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                  onChange={(event) =>
                    setUploadFiles([...(event.target.files ?? [])])
                  }
                />
                <Button type="submit" disabled={pending || !uploadFiles.length}>
                  <ImagePlus data-icon="inline-start" aria-hidden="true" />
                  Upload {uploadFiles.length || ''} photos
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guest invite links</CardTitle>
              <CardDescription>
                Anyone with a trusted invite link can publish photos directly.
                Share these links only with trusted contributors.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <form className="flex flex-wrap gap-2" onSubmit={createInvite}>
                <Input
                  value={guestName}
                  aria-label="Guest name"
                  onChange={(event) => setGuestName(event.target.value)}
                  placeholder="Guest name"
                  maxLength={120}
                />
                <Button type="submit" disabled={pending || !guestName.trim()}>
                  <Link data-icon="inline-start" aria-hidden="true" />
                  Create
                </Button>
              </form>
              <div className="grid gap-2">
                {inviteList.map((invite) => {
                  const url = `${origin}/galleries/${eventSlug}/upload/${invite.token}/`
                  return (
                    <div
                      key={invite.token}
                      className="border-border grid gap-2 rounded-lg border p-3 text-sm"
                    >
                      <p className="font-medium">{invite.guest_name}</p>
                      <GalleryLink
                        url={url}
                        label={`Copy upload link for ${invite.guest_name}`}
                      />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div hidden={activeSection !== 'Guest access'}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Gallery sharing</CardTitle>
            <CardDescription>
              Unlisted galleries stay out of public listings and search
              indexing. Anyone with the link can view and forward it. This does
              not make shared image URLs private.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sharing.portfolio ? (
              <p>
                Curated portfolio galleries remain public. Use a standalone
                event gallery for unlisted sharing.
              </p>
            ) : (
              <>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={unlisted}
                    onChange={(event) => setUnlisted(event.target.checked)}
                  />
                  Unlisted viewing link
                </label>
                <Button
                  disabled={pending}
                  onClick={() =>
                    void run(
                      [{ action: 'sharing', unlisted }],
                      'Sharing saved.',
                    )
                  }
                >
                  Save sharing
                </Button>
                {sharing.token && sharing.unlisted && (
                  <>
                    <Input
                      aria-label="Unlisted viewing link"
                      readOnly
                      value={
                        origin +
                        '/galleries/' +
                        eventSlug +
                        '/?share=' +
                        sharing.token
                      }
                    />
                    <Button
                      disabled={pending}
                      onClick={() =>
                        void run(
                          [
                            {
                              action: 'sharing',
                              unlisted: true,
                              rotateLink: true,
                            },
                          ],
                          'Viewing link replaced.',
                        )
                      }
                    >
                      Replace viewing link
                    </Button>
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Guest upload access</CardTitle>
            <CardDescription>
              {sharing.unlisted
                ? 'Anyone with the viewing or submission link can add photos. They appear right away, without approval.'
                : 'Anyone with the submission link can send photos for approval. Viewing links do not allow uploads.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
              onSubmit={(event) => {
                event.preventDefault()
                void run(
                  [
                    {
                      action: 'settings',
                      uploadsEnabled,
                    },
                  ],
                  'Upload settings saved.',
                )
              }}
            >
              <div className="space-y-2">
                {settings?.upload_token && (
                  <div className="space-y-2">
                    <Label htmlFor="submission-link">Submission link</Label>
                    <Input
                      id="submission-link"
                      readOnly
                      value={
                        origin +
                        '/galleries/' +
                        eventSlug +
                        '/upload/?upload=' +
                        settings.upload_token
                      }
                    />
                    <Button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        void run(
                          [
                            {
                              action: 'settings',
                              uploadsEnabled,
                              rotateLink: true,
                            },
                          ],
                          'Submission link replaced.',
                        )
                      }
                    >
                      Replace submission link
                    </Button>
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    className="accent-primary size-4"
                    checked={uploadsEnabled}
                    onChange={(event) =>
                      setUploadsEnabled(event.target.checked)
                    }
                  />
                  Accept guest uploads
                </label>
              </div>
              <Button type="submit" disabled={pending}>
                {pending && (
                  <Loader2
                    className="animate-spin"
                    data-icon="inline-start"
                    aria-hidden="true"
                  />
                )}
                Save settings
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div hidden={activeSection !== 'Photos'}>
        <div className="space-y-8">
          <section aria-labelledby="pending-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <Badge>{pendingGuests.length} pending</Badge>
                <h2
                  id="pending-heading"
                  className="font-heading mt-2 text-2xl font-extrabold"
                >
                  Guest photos awaiting review
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={
                    pending ||
                    ![...selected].some((key) => key.startsWith('pending:'))
                  }
                  onClick={() =>
                    void run(
                      selectedActions('pending', (photoId) => ({
                        action: 'approveGuest',
                        photoId,
                      })),
                      'Guest photos published.',
                    )
                  }
                >
                  <Check data-icon="inline-start" aria-hidden="true" />
                  Approve selected
                </Button>
                <Button
                  variant="destructive"
                  disabled={
                    pending ||
                    ![...selected].some((key) => key.startsWith('pending:'))
                  }
                  onClick={() =>
                    confirmAndRun(
                      selectedActions('pending', (photoId) => ({
                        action: 'rejectGuest',
                        photoId,
                      })),
                      'Permanently reject and delete the selected guest photos?',
                      'Guest photos rejected.',
                    )
                  }
                >
                  <X data-icon="inline-start" aria-hidden="true" />
                  Reject selected
                </Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {pendingGuests.map((photo) => (
                <PhotoTile
                  key={photo.id}
                  src={`/api/admin/galleries/${eventSlug}?photo=${photo.id}`}
                  alt={photo.alt}
                  label={photo.original_filename}
                  selected={selected.has(`pending:${photo.id}`)}
                  onSelect={() => toggle(`pending:${photo.id}`)}
                  onOpen={() => setReviewKey(`pending:${photo.id}`)}
                />
              ))}
            </div>
            {!pendingGuests.length && (
              <p className="text-muted-foreground text-sm">
                No guest photos are waiting for review.
              </p>
            )}
          </section>

          <section aria-labelledby="published-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2
                id="published-heading"
                className="font-heading text-2xl font-extrabold"
              >
                Published guest photos
              </h2>
              <Button
                variant="destructive"
                disabled={
                  pending ||
                  ![...selected].some((key) => key.startsWith('published:'))
                }
                onClick={() =>
                  confirmAndRun(
                    selectedActions('published', (photoId) => ({
                      action: 'removeGuest',
                      photoId,
                    })),
                    'Permanently remove the selected published guest photos?',
                    'Guest photos removed.',
                  )
                }
              >
                <Trash2 data-icon="inline-start" aria-hidden="true" />
                Remove selected
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {publishedGuests.map((photo) => (
                <PhotoTile
                  key={photo.id}
                  src={`/api/admin/galleries/${eventSlug}?photo=${photo.id}`}
                  alt={photo.alt}
                  label={photo.original_filename}
                  selected={selected.has(`published:${photo.id}`)}
                  onSelect={() => toggle(`published:${photo.id}`)}
                  onOpen={() => setReviewKey(`published:${photo.id}`)}
                  cover={galleryObjectUrl(photo.object_key) === coverSrc}
                  onSetCover={() =>
                    void setCover({
                      src: galleryObjectUrl(photo.object_key),
                      width: photo.width,
                      height: photo.height,
                      alt: photo.alt,
                    })
                  }
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="uploaded-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="uploaded-heading"
                  className="font-heading text-2xl font-extrabold"
                >
                  Uploaded gallery photos
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Includes photographer uploads and trusted guest invite
                  uploads.
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {uploadedPhotos.map((photo) => (
                <PhotoTile
                  key={photo.id}
                  src={galleryObjectUrl(photo.object_key)}
                  alt={photo.alt}
                  label={
                    photo.uploader_name
                      ? `${photo.original_filename} by ${photo.uploader_name}`
                      : photo.original_filename
                  }
                  selected={selected.has(`uploaded:${photo.id}`)}
                  onSelect={() => toggle(`uploaded:${photo.id}`)}
                  onOpen={() => setReviewKey(`uploaded:${photo.id}`)}
                  cover={galleryObjectUrl(photo.object_key) === coverSrc}
                  onSetCover={() =>
                    void setCover({
                      src: galleryObjectUrl(photo.object_key),
                      width: photo.width,
                      height: photo.height,
                      alt: photo.alt,
                    })
                  }
                />
              ))}
            </div>
            {!uploadedPhotos.length && (
              <p className="text-muted-foreground text-sm">
                No direct gallery photos have been uploaded yet.
              </p>
            )}
          </section>

          <section aria-labelledby="professional-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="professional-heading"
                  className="font-heading text-2xl font-extrabold"
                >
                  Professional gallery
                </h2>
                <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
                  Hiding is immediate, but does not delete the R2 object or
                  remove it from the prebuilt Download All ZIP.
                </p>
              </div>
              <Button
                variant="outline"
                disabled={
                  pending ||
                  ![...selected].some((key) => key.startsWith('professional:'))
                }
                onClick={() =>
                  void run(
                    selectedActions('professional', (filename) => ({
                      action: 'hideProfessional',
                      filename,
                    })),
                    'Professional photos hidden.',
                  )
                }
              >
                <EyeOff data-icon="inline-start" aria-hidden="true" />
                Hide selected
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProfessional.map((photo) => (
                <PhotoTile
                  key={photo.filename}
                  src={photo.src}
                  alt={photo.alt}
                  label={photo.filename}
                  selected={selected.has(`professional:${photo.filename}`)}
                  onSelect={() => toggle(`professional:${photo.filename}`)}
                  onOpen={() => setReviewKey(`professional:${photo.filename}`)}
                  cover={photo.src === coverSrc}
                  onSetCover={() =>
                    void setCover({
                      src: photo.src,
                      width: photo.width,
                      height: photo.height,
                      alt: photo.alt,
                    })
                  }
                />
              ))}
            </div>
          </section>

          {hiddenProfessional.length > 0 && (
            <section aria-labelledby="hidden-heading">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <h2
                  id="hidden-heading"
                  className="font-heading text-2xl font-extrabold"
                >
                  Hidden professional photos
                </h2>
                <Button
                  variant="outline"
                  disabled={
                    pending ||
                    ![...selected].some((key) => key.startsWith('hidden:'))
                  }
                  onClick={() =>
                    void run(
                      selectedActions('hidden', (filename) => ({
                        action: 'restoreProfessional',
                        filename,
                      })),
                      'Professional photos restored.',
                    )
                  }
                >
                  <RotateCcw data-icon="inline-start" aria-hidden="true" />
                  Restore selected
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {hiddenProfessional.map((photo) => (
                  <PhotoTile
                    key={photo.filename}
                    src={photo.src}
                    alt={photo.alt}
                    label={photo.filename}
                    selected={selected.has(`hidden:${photo.filename}`)}
                    onSelect={() => toggle(`hidden:${photo.filename}`)}
                    onOpen={() => setReviewKey(`hidden:${photo.filename}`)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {reviewPhoto && (
        <div
          className="bg-scrim/95 text-scrim-foreground fixed inset-0 z-50 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Review ${reviewPhoto.label}`}
        >
          <div className="mx-auto flex h-full max-w-screen-2xl flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{reviewPhoto.label}</p>
                <p className="text-scrim-foreground/60 text-xs">
                  Use ← / → to move, Esc to close.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  className={buttonVariants({ variant: 'outline' })}
                  href={reviewPhoto.src}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open image in new tab
                </a>
                {reviewPhoto.key.startsWith('pending:') && (
                  <>
                    <Button
                      disabled={pending}
                      onClick={() =>
                        void run(
                          [
                            {
                              action: 'approveGuest',
                              photoId: reviewPhoto.key.slice('pending:'.length),
                            },
                          ],
                          'Guest photo published.',
                        )
                      }
                    >
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={pending}
                      onClick={() =>
                        confirmAndRun(
                          [
                            {
                              action: 'rejectGuest',
                              photoId: reviewPhoto.key.slice('pending:'.length),
                            },
                          ],
                          'Permanently reject and delete this guest photo?',
                          'Guest photo rejected.',
                        )
                      }
                    >
                      Reject
                    </Button>
                  </>
                )}
                {reviewPhoto.key.startsWith('published:') && (
                  <Button
                    variant="destructive"
                    disabled={pending}
                    onClick={() =>
                      confirmAndRun(
                        [
                          {
                            action: 'removeGuest',
                            photoId: reviewPhoto.key.slice('published:'.length),
                          },
                        ],
                        'Permanently remove this published guest photo?',
                        'Guest photo removed.',
                      )
                    }
                  >
                    Remove
                  </Button>
                )}
                {reviewPhoto.key.startsWith('professional:') && (
                  <Button
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      const filename = reviewPhoto.key.slice(
                        'professional:'.length,
                      )
                      const nextKey = adjacentReviewKey()
                      void runInPlace(
                        [{ action: 'hideProfessional', filename }],
                        'Professional photo hidden.',
                        () => {
                          setHiddenFilenames((current) => {
                            const next = new Set(current)
                            next.add(filename)
                            return next
                          })
                          setReviewKey(nextKey)
                        },
                      )
                    }}
                  >
                    Hide
                  </Button>
                )}
                {reviewPhoto.key.startsWith('hidden:') && (
                  <Button
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      const filename = reviewPhoto.key.slice('hidden:'.length)
                      const nextKey = adjacentReviewKey()
                      void runInPlace(
                        [{ action: 'restoreProfessional', filename }],
                        'Professional photo restored.',
                        () => {
                          setHiddenFilenames((current) => {
                            const next = new Set(current)
                            next.delete(filename)
                            return next
                          })
                          setReviewKey(nextKey)
                        },
                      )
                    }}
                  >
                    Restore
                  </Button>
                )}
                <Button variant="outline" onClick={() => setReviewKey(null)}>
                  Close
                </Button>
              </div>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-[auto_1fr_auto] items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => moveReview(-1)}
                aria-label="Previous photo"
              >
                ←
              </Button>
              <span
                className="block h-full min-h-[60vh] rounded-lg bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${reviewPhoto.src}")` }}
                role="img"
                aria-label={reviewPhoto.alt}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => moveReview(1)}
                aria-label="Next photo"
              >
                →
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
