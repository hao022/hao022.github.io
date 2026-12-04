/* global $ */

$(function () {
  const page = document.querySelector('.home-page')
  if (!page) return

  const surfaces = Array.from(page.querySelectorAll('.home-photo-background'))
  if (surfaces.length < 2) return

  const desktop = window.matchMedia('(min-width: 1200px)')
  let frame = 0
  let sharedHeight = 0

  // Measure content rather than the synchronized surfaces to avoid a resize loop.
  function syncPhotoHeight () {
    frame = 0
    if (!desktop.matches) {
      page.style.removeProperty('--home-photo-min-height')
      sharedHeight = 0
      return
    }

    const height = Math.ceil(Math.max(600, ...surfaces.map(surface => {
      const style = getComputedStyle(surface)
      return surface.querySelector('.container').getBoundingClientRect().height +
        parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
    })) / 8) * 8

    if (height !== sharedHeight) {
      page.style.setProperty('--home-photo-min-height', height + 'px')
      sharedHeight = height
    }
  }

  function schedulePhotoHeight () {
    if (!frame) frame = window.requestAnimationFrame(syncPhotoHeight)
  }

  if (window.ResizeObserver) {
    const observer = new ResizeObserver(schedulePhotoHeight)
    surfaces.forEach(surface => observer.observe(surface.querySelector('.container')))
  }

  surfaces.forEach(surface => {
    surface.querySelectorAll('img').forEach(img => {
      img.addEventListener('load', schedulePhotoHeight)
    })
  })

  window.addEventListener('resize', schedulePhotoHeight)
  desktop.addEventListener('change', schedulePhotoHeight)
  if (document.fonts) document.fonts.ready.then(schedulePhotoHeight)
  schedulePhotoHeight()
})
