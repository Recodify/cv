const copyButton = document.querySelector('[data-copy-email]')
const copyStatus = document.getElementById('copy-status')

copyButton.hidden = false
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyButton.dataset.copyEmail)
    copyStatus.textContent = 'Email address copied.'
  } catch {
    copyStatus.textContent = 'Couldn’t copy automatically. Select the email address above and copy it manually.'
  }
})
