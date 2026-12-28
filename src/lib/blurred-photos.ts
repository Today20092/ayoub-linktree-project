import blurredFiles from '../data/blurred-photos.json'

// Photos kept blurred on the public site. The server only sends a blurred copy.
const blurredKeys = new Set(
  Object.entries(blurredFiles).flatMap(([folder, files]) =>
    files.map((file) => folder + file),
  ),
)

export const isBlurredPhoto = (key: string) => blurredKeys.has(key)
