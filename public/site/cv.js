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
const anchorClearance = 12
const maximumActivationInset = 112
const activationViewportFraction = 0.15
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

function measureSectionNav() {
  const headerHeight = getComputedStyle(siteHeader).position === 'sticky' ? siteHeader.offsetHeight : 0
  cvPage.style.setProperty('--cv-sticky-top', headerHeight + 'px')
  const stickyStackHeight = headerHeight + sectionNav.offsetHeight
  activationLine = stickyStackHeight + Math.min(maximumActivationInset, window.innerHeight * activationViewportFraction)
  cvPage.style.setProperty('--cv-anchor-offset', stickyStackHeight + anchorClearance + 'px')
  updateActiveSection()
}

const headerObserver = new ResizeObserver(measureSectionNav)
headerObserver.observe(siteHeader)
headerObserver.observe(sectionNav)
window.addEventListener('resize', measureSectionNav)
window.addEventListener('hashchange', () => requestAnimationFrame(updateActiveSection))

// Check each frame while scrolling so a heading cannot pass the activation line unnoticed.
let scrollFrame = 0
window.addEventListener('scroll', () => {
  if (scrollFrame || !sectionNav.getClientRects().length) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    updateActiveSection()
  })
}, { passive: true })
measureSectionNav()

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
