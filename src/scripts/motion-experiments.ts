export function initializeMotionExperiments(enabled: boolean) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>('[data-project-filters]'),
  )
  let filtering: Animation[] = []
  const finishFiltering = () => filtering.forEach((item) => item.finish())
  // Page coordinates, so a scroll change caused by filtering does not count as movement.
  const pageRect = (card: HTMLElement) => {
    const { left, top, width, height } = card.getBoundingClientRect()
    return { left: left + scrollX, top: top + scrollY, width, height }
  }
  const filters = document.querySelector<HTMLElement>(
    '[data-portfolio-filters]',
  )
  if (filters) filters.hidden = false
  document
    .querySelectorAll<HTMLButtonElement>('[data-filter]')
    .forEach((button) => {
      button.addEventListener('click', () => {
        finishFiltering()
        const animate = enabled && !reduced.matches
        const before = new Map(
          animate
            ? cards
                .filter((card) => !card.hidden)
                .map((card) => [card, pageRect(card)])
            : [],
        )
        cards.forEach((card) => {
          card.hidden =
            button.dataset.filter !== 'all' &&
            !card.dataset.projectFilters
              ?.split(' ')
              .includes(button.dataset.filter!)
        })
        const software = document.querySelector<HTMLElement>('#technical-work')
        if (software)
          software.hidden = !['all', 'software'].includes(
            button.dataset.filter!,
          )
        document
          .querySelectorAll('[data-filter]')
          .forEach((item) =>
            item.setAttribute('aria-pressed', String(item === button)),
          )
        document.querySelector('[data-filter-count]')!.textContent =
          `${cards.filter((card) => !card.hidden).length} projects`
        if (!animate) return
        const shown = cards
          .filter((card) => !card.hidden)
          .map((card) => ({
            card,
            from: before.get(card),
            to: pageRect(card),
          }))
        filtering = shown.map(({ card, from, to }) =>
          from
            ? card.animate(
                {
                  transformOrigin: ['0 0', '0 0'],
                  transform: [
                    `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
                    'none',
                  ],
                },
                { duration: 420, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
              )
            : card.animate(
                { opacity: [0, 1] },
                { duration: 400, easing: 'cubic-bezier(0.5, 1, 0.89, 1)' },
              ),
        )
      })
    })
  reduced.addEventListener('change', finishFiltering)

  const panels = Array.from(
    document.querySelectorAll<HTMLElement>('[data-comparison-panel]'),
  )
  const controls = document.querySelector<HTMLElement>(
    '[data-comparison-controls]',
  )
  if (controls) {
    controls.hidden = false
    document
      .querySelector('[data-comparison]')!
      .classList.remove('lg:grid-cols-2')
    panels.forEach((panel, index) => {
      panel.hidden = index !== 0
    })
    document
      .querySelectorAll<HTMLButtonElement>('[data-comparison-select]')
      .forEach((button) => {
        button.addEventListener('click', () => {
          panels.forEach((panel, index) => {
            panel.hidden = index !== Number(button.dataset.comparisonSelect)
            // Unload a hidden player so an episode cannot keep playing off screen.
            panel.querySelectorAll('iframe').forEach((frame) => {
              if (panel.hidden && frame.getAttribute('src')) {
                frame.dataset.pausedSrc = frame.src
                frame.removeAttribute('src')
              } else if (!panel.hidden && frame.dataset.pausedSrc) {
                frame.src = frame.dataset.pausedSrc
                delete frame.dataset.pausedSrc
              }
            })
            if (!panel.hidden && enabled && !reduced.matches)
              panel.animate(
                { opacity: [0, 1], transform: ['translateX(20px)', 'none'] },
                { duration: 500, easing: 'cubic-bezier(0.5, 1, 0.89, 1)' },
              )
          })
          controls
            .querySelectorAll('button')
            .forEach((item) =>
              item.setAttribute('aria-pressed', String(item === button)),
            )
        })
      })
  }

  // Name only the departing photograph. Clear it on back/forward cache restore.
  window.addEventListener('pageswap', (event) => {
    const transition = event.viewTransition
    if (!transition) return
    if (!enabled || reduced.matches) return transition.skipTransition()
    const destination = event.activation?.entry?.url
    const image = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(
        '[data-project-filters] a, [data-motion-home] > header > div > a',
      ),
    )
      .find((link) => link.href === destination)
      ?.querySelector('img')
    if (!image) return
    image.style.viewTransitionName = 'project-photo'
    void transition.finished.finally(() =>
      image.style.removeProperty('view-transition-name'),
    )
  })
}
