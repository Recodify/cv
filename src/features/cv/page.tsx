import './styles/cv.css'
import BackNavigation from '../../components/layout/BackNavigation'
import AboutMe from './components/aboutme/AboutMe'
import Experience from './components/experience/Experience'
import PreviousExperience from './components/experience/PreviousExperience'
import PrintButton from './components/printbutton/PrintButton'
import Profile from './components/profile/Profile'
import Skills from './components/skills/Skills'
import PlainTextCV from './components/plaintext/PlainTextCV'
import LinkedInRecommendations from './components/recommendations/Recommendations'
import { useDocumentTitle } from '@/hooks/navigation'

export default function CurriculumVitae() {
  useDocumentTitle('CV')
  return (
    <div className="cv-page print:p-0 print:bg-white print:min-h-0">


      <PrintButton />

      {/* Styled Version */}
      <div className="block print-version-plain:hidden md:p-4">

        <div className="cv-content print:shadow-none print:w-[21cm]">
          <div className="cv-layout print:flex-row print:min-h-0">
            <aside className="cv-sidebar md:border-b-0 md:border-r print:w-72 print:bg-slate-900 print:force-background">
              <div className="p-4 md:p-8">
                <Profile />
              </div>
              <Skills />
              <div className="absolute inset-0 -z-10 bg-slate-900 print:fixed print:w-72"></div>
            </aside>

            <main className="cv-main print:pt-0">
              <div className="cv-content-sections print:break-before-auto print:space-y-8">
                <AboutMe />
                <Experience />
                <PreviousExperience />
                <LinkedInRecommendations />
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Plain Text Version */}
      <div className="hidden print-version-plain:block w-full max-w-4xl mx-auto p-4 print:p-8">
        <PlainTextCV />
      </div>
    </div>
  )
}