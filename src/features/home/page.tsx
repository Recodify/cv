import { useNavigate } from 'react-router-dom'
import { Tile } from '../../types/tiles'
import Header from '../../components/layout/Header'
import TileLayout from '../../components/layout/TileLayout'

export default function Home() {
    const navigate = useNavigate()

    const tiles: Tile[] = [
        {
            title: "Personal CV",
            subtitle: "Professional experience",
            description: "View my detailed professional background, skills, and achievements.",
            action: "View CV",
            onClick: async () => await navigate('/cv'),
            bgColor: "from-blue-900 to-slate-900",
            bgImage: "/images/cv.png",
            hoverBgImage: "/images/cv-zoom.png"
        },
        {
            title: "Blog",
            subtitle: "Thoughts and perspectives",
            description: "Read my thoughts",
            action: "Read articles",
            href: '/blog',
            bgColor: "from-pink-900 to-slate-900",
            bgImage: "/images/blog.png",
            hoverBgImage: "/images/blog-zoom.png"
        },
        {
            title: "Research",
            subtitle: "Investigations and analysis",
            description: "Browse research notes, findings and evaluations.",
            action: "Explore research",
            href: '/research',
            bgColor: "from-teal-700 to-slate-900"
        },
        {
            title: "Repositories",
            subtitle: "Open-source software",
            description: "Explore my work",
            action: "Explore projects",
            onClick: async () => await navigate('/projects'),
            bgColor: "from-purple-900 to-slate-900",
            bgImage: "/images/projects.png",
            hoverBgImage: "/images/projects-zoom.png"
        }
    ]

    return (
        <div className="min-h-screen bg-slate-900">
            <Header title="Recodify" tagline="Imagine|Build|Deliver" showBackNav={false} />
            <div className="container main-content">
                <TileLayout tiles={tiles} />
            </div>
        </div>
    )
}
