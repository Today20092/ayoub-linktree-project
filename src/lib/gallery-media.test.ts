import { readGalleryMedia, transformGalleryMedia } from './gallery-media-server'
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  publicGalleryPhoto,
  publicEventCover,
  type GalleryPhoto,
  type EventGallery,
} from './gallery-data'
import {
  galleryMediaKey,
  galleryMediaUrl,
  galleryImageUrl,
  galleryThumbnailSrcset,
} from './gallery-media'

const noImages = {} as ImagesBinding

test('responsive gallery image URLs have distinct widths and preserve originals', () => {
  const src = '/api/gallery-media/events/test/photos/photo.jpg/'
  const candidates = galleryThumbnailSrcset(src, 2400, 1600)!.split(', ')
  assert.equal(candidates.length, 5)
  assert.equal(new Set(candidates.map((value) => value.split(' ')[0])).size, 5)
  assert.equal(
    new URL(
      candidates[0].split(' ')[0],
      'https://example.com',
    ).searchParams.get('w'),
    '80',
  )
  assert.equal(
    galleryThumbnailSrcset('https://example.com/photo.jpg', 2400, 1600),
    undefined,
  )
  const small = new URL(
    galleryImageUrl(src, 160, 240, 75, 'cover')!,
    'https://example.com',
  )
  assert.equal(small.pathname, '/_image/')
  assert.equal(small.searchParams.get('href'), src)
  assert.equal(small.searchParams.get('w'), '160')
  assert.equal(small.searchParams.get('h'), '240')
  assert.equal(small.searchParams.get('q'), '75')
  assert.equal(small.searchParams.get('fit'), 'cover')
  assert.notEqual(
    galleryImageUrl(src, 160, 240),
    galleryImageUrl(src, 480, 720),
  )
  assert.equal(
    galleryImageUrl('https://example.com/private.jpg', 160),
    undefined,
  )
  assert.equal(
    galleryImageUrl('/api/gallery-media/pending/test/photo.jpg', 160),
    undefined,
  )
})

test('uploaded thumbnails transform R2 bytes without looking in static assets', async () => {
  let options: unknown
  const bucket = {
    get: async () => ({
      body: new Blob(['jpeg']).stream(),
      size: 4,
      httpEtag: '"test"',
    }),
  } as unknown as R2Bucket
  const images = {
    input: (stream: ReadableStream) => {
      assert.ok(stream)
      return {
        transform: (value: unknown) => {
          options = value
          return {
            output: async () => ({
              response: () =>
                new Response('webp', {
                  headers: { 'content-type': 'image/webp' },
                }),
            }),
          }
        },
      }
    },
  } as unknown as ImagesBinding
  const response = await transformGalleryMedia(
    bucket,
    images,
    new URL(
      'https://preview.example/_image/?href=/api/gallery-media/events/test/photos/photo.jpg&w=960&h=640&fit=cover',
    ),
  )
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'image/webp')
  assert.deepEqual(options, { width: 960, height: 640, fit: 'cover' })
})

test('uploaded photos and saved covers resolve against their own environment', async () => {
  const key =
    'events/test-uploads/photos/23c92763-382f-42af-88c2-e816824f30c2.jpg'
  const photo = publicGalleryPhoto({
    id: 'photo',
    object_key: key,
  } as GalleryPhoto)
  assert.equal(photo.src, `/api/gallery-media/${key}/`)
  const cover = publicEventCover({
    cover_src: `https://photos.ayoubabed.xyz/${key}`,
    cover_width: 1200,
    cover_height: 800,
  } as EventGallery)
  assert.equal(cover?.src, photo.src)
  const requested: string[] = []
  const bucket = {
    get: async (objectKey: string) => {
      requested.push(objectKey)
      return {
        body: new Uint8Array([255, 216, 255]),
        size: 3,
        httpEtag: '"test"',
      }
    },
  } as unknown as R2Bucket
  const response = await readGalleryMedia(bucket, noImages, photo.src)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'image/jpeg')
  assert.deepEqual(
    new Uint8Array(await response.arrayBuffer()),
    new Uint8Array([255, 216, 255]),
  )
  assert.deepEqual(requested, [key])
  assert.equal(
    galleryMediaUrl('https://photos.ayoubabed.xyz/events/legacy/web/photo.jpg'),
    'https://photos.ayoubabed.xyz/events/legacy/web/photo.jpg',
  )
})

test('public media never reads pending files or arbitrary object keys', async () => {
  const bucket = {
    get: async () => {
      throw new Error('Must not access storage')
    },
  } as unknown as R2Bucket
  for (const path of [
    '/api/gallery-media/pending/event/photo.jpg',
    '/api/gallery-media/events/test/../secret',
    '/api/gallery-media/events/test/photos/photo.svg',
  ]) {
    assert.equal(galleryMediaKey(path), undefined)
    assert.equal((await readGalleryMedia(bucket, noImages, path)).status, 404)
  }
  assert.equal(
    (
      await readGalleryMedia(
        { get: async () => null } as unknown as R2Bucket,
        noImages,
        '/api/gallery-media/events/test/photos/missing.jpg',
      )
    ).status,
    404,
  )
})

test('attempt-specific replacement flyers can be read through the public media route', async () => {
  const response = await readGalleryMedia(
    {
      get: async () => ({
        body: new Uint8Array([255, 216]),
        size: 2,
        httpEtag: '"flyer"',
      }),
    } as unknown as R2Bucket,
    noImages,
    '/api/gallery-media/events/test/flyer-fixed-attempt.jpg/',
  )
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'public, max-age=300')
  assert.deepEqual(
    new Uint8Array(await response.arrayBuffer()),
    new Uint8Array([255, 216]),
  )
})

test('listed photos only leave the server as a blurred copy', async () => {
  const widths: (number | undefined)[] = []
  const bucket = {
    get: async () => ({ body: new Blob(['original']).stream() }),
  } as unknown as R2Bucket
  const images = {
    input: () => ({
      transform: ({ width }: { width?: number }) => {
        widths.push(width)
        return {
          output: async () => ({ image: () => new Blob(['blurred']).stream() }),
        }
      },
    }),
  } as unknown as ImagesBinding
  for (const key of [
    'events/dawah-at-tampa-riverwalk/images/P1231749.JPG',
    'events/dawah-at-tampa-riverwalk/photos/902acb67-dc09-400e-be5b-5bc102f2cc92.jpg',
  ]) {
    widths.length = 0
    const response = await readGalleryMedia(
      bucket,
      images,
      `/api/gallery-media/${key}/`,
    )
    assert.equal(await response.text(), 'blurred')
    assert.deepEqual(widths, [32, 1600])
  }
})
