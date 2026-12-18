mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'strict', suppressErrorRendering: true })

async function renderDiagrams() {
  const blocks = document.querySelectorAll('pre > code.language-mermaid')
  for (const [index, block] of blocks.entries()) {
    try {
      const { svg } = await mermaid.render('diagram-' + index, block.textContent)
      const figure = document.createElement('figure')
      figure.innerHTML = svg
      block.parentElement.replaceWith(figure)
    } catch (error) {
      console.warn('Showing Mermaid source because the diagram could not render', error)
    }
  }
}
renderDiagrams()
