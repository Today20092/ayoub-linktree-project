import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import EventLightbox from './EventLightbox'

const image = {
  src: '/api/gallery-media/events/test/photos/photo.jpg/',
  filename: 'photo.jpg',
  alt: 'Event photograph',
  width: 1600,
  height: 2400,
}

function renderGallery(images = [image], downloadAllUrl?: string) {
  return renderToStaticMarkup(
    <EventLightbox
      galleryId="test-gallery"
      heading="Event photos"
      projectSlug="test"
      projectTitle="Test event"
      images={images}
      downloadAllUrl={downloadAllUrl}
    >
      <div />
    </EventLightbox>,
  )
}

test('download all is offered with and without a prebuilt archive', () => {
  assert.match(renderGallery(), />Download all photos \(1\)<\/button>/)
  assert.match(renderGallery(), /data-gallery-download="all"/)
  assert.match(
    renderGallery([image], 'https://photos.ayoubabed.xyz/events/test.zip'),
    />Download all photos<\/button>/,
  )
  assert.doesNotMatch(renderGallery([]), /Download all photos/)
})
