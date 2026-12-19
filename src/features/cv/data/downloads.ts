export const downloads = [
  { version: 'styled', file: 'sam-shiles_cv_full.pdf', label: 'With recommendations' },
  { version: 'styled-no-recommendations', file: 'sam-shiles_cv.pdf', label: 'Without recommendations' },
  { version: 'plain', file: 'sam-shiles_cv_ats.pdf', label: 'Plain text, ATS-friendly' }
] as const

export const downloadPath = '/cv/downloads/'
