export type Tile = {
    title: string
    subtitle: string
    description: string
    action: string
    bgColor?: string
    bgImage?: string
    hoverBgImage?: string
} & ({ href: string; onClick?: never } | { href?: never; onClick: () => void })

export interface TileLayoutProps {
    tiles: Tile[]
}
