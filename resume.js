// The reading view works independently of the 3D and project modules.
(() => {
  const viewer = document.getElementById('resume')
  if (!viewer || typeof viewer.showModal !== 'function') return
  const sheet = viewer.querySelector('.cv-sheet')
  const save = document.getElementById('cv-download')
  const hint = document.getElementById('cv-hint')
  let fileURL
  function prepareDownload() {
    // Keep the bytes with the page in case the host redirects PDF requests.
    // A native click on the link retains the user's download gesture.
    if (fileURL) return
    try {
      const encoded = save.getAttribute('href').split(',')[1]
      const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0))
      fileURL = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
      save.href = fileURL
    } catch {
      // Leave the embedded PDF link intact in browsers without object URLs.
    }
  }
  document.querySelectorAll('[data-resume]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (viewer.open) return
      viewer.showModal()
      event.preventDefault()
      hint.textContent = ''
      sheet.scrollTop = 0
      prepareDownload()
    })
  })
  save.addEventListener('click', () => {
    hint.textContent = 'If the download doesn’t start, choose Open PDF and save it from your browser.'
  })
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return
    const r = viewer.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) viewer.close()
  })
})()
