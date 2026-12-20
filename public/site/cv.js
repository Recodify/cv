const cvPage = document.querySelector('.cv-page')
const sectionNav = cvPage.querySelector('.cv-section-nav')
const siteHeader = cvPage.closest('.site-frame').querySelector('.site-header')
const sectionLinks = [...sectionNav.querySelectorAll('a')]
const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)))

function activateSection(index) {
  sectionLinks.forEach((link, position) => {
    if (position === index) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

let activationLine = 0
let sectionObserver
const anchorTolerance = 2

function atDocumentEnd() {
  const root = document.scrollingElement
  return root.scrollHeight - root.clientHeight - root.scrollTop <= 2
}

function updateActiveSection() {
  if (!sectionNav.getClientRects().length) return
  if (atDocumentEnd()) {
    activateSection(sections.length - 1)
    return
  }
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= activationLine + anchorTolerance)
  activateSection(Math.max(0, index))
}

function observeSections() {
  sectionObserver?.disconnect()
  sectionObserver = undefined
  const headerHeight = getComputedStyle(siteHeader).position === 'sticky' ? siteHeader.offsetHeight : 0
  cvPage.style.setProperty('--cv-sticky-top', headerHeight + 'px')
  activationLine = headerHeight + sectionNav.offsetHeight + 12
  cvPage.style.setProperty('--cv-anchor-offset', activationLine + 'px')

  if (sectionNav.getClientRects().length && 'IntersectionObserver' in window) {
    // Headings enter the observer's area as they cross the sticky boundary.
    const bottom = Math.max(0, window.innerHeight - activationLine - anchorTolerance)
    sectionObserver = new IntersectionObserver(updateActiveSection, { rootMargin: `0px 0px -${bottom}px 0px` })
    sections.forEach(section => sectionObserver.observe(section))
  }
  updateActiveSection()
}

const headerObserver = new ResizeObserver(observeSections)
headerObserver.observe(siteHeader)
headerObserver.observe(sectionNav)
window.addEventListener('resize', observeSections)
window.addEventListener('hashchange', () => requestAnimationFrame(updateActiveSection))

// A scroll can jump over the observer's strip, and the document can end within the last section.
let scrollFrame = 0
let previousScrollTop = window.scrollY
let wasAtEnd = false
window.addEventListener('scroll', () => {
  if (scrollFrame || !sectionNav.getClientRects().length) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    const atEnd = atDocumentEnd()
    const jumped = Math.abs(window.scrollY - previousScrollTop) > activationLine
    if (jumped || atEnd || wasAtEnd || !sectionObserver) updateActiveSection()
    previousScrollTop = window.scrollY
    wasAtEnd = atEnd
  })
}, { passive: true })
observeSections()

for (const contact of cvPage.querySelectorAll('[data-copy-contact]')) {
  const value = contact.textContent
  const status = contact.nextElementSibling
  contact.tabIndex = 0
  contact.setAttribute('role', 'button')
  contact.setAttribute('aria-label', 'Copy ' + value)
  let statusTimeout
  let pointerStart

  async function copyContact() {
    clearTimeout(statusTimeout)
    try {
      await navigator.clipboard.writeText(value)
      status.textContent = 'Copied'
    } catch {
      status.textContent = 'Select the text to copy it.'
    }
    statusTimeout = setTimeout(() => { status.textContent = '' }, 3000)
  }

  contact.addEventListener('pointerdown', event => {
    pointerStart = [event.clientX, event.clientY]
  })
  contact.addEventListener('click', event => {
    const selection = window.getSelection()
    const dragged = pointerStart && Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 4
    pointerStart = undefined
    if (event.detail && (dragged || (!selection?.isCollapsed && selection?.containsNode(contact, true)))) return
    void copyContact()
  })
  contact.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!event.repeat) void copyContact()
  })
}

const disclosure = cvPage.querySelector('.cv-download-disclosure')
disclosure.addEventListener('keydown', event => {
  if (event.key === 'Escape' && disclosure.open) {
    disclosure.open = false
    disclosure.querySelector('summary').focus()
  }
  if (event.key === 'Tab') {
    setTimeout(() => {
      if (disclosure.open && !disclosure.contains(document.activeElement)) disclosure.open = false
    }, 0)
  }
})
document.addEventListener('click', event => {
  if (disclosure.open && !disclosure.closest('.cv-split').contains(event.target)) disclosure.open = false
})
