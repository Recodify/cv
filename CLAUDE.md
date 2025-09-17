# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development server**: `npm start` or `craco start`
- **Start with host binding**: `npm run host` (binds to HOST=0.0.0.0)
- **Build for production**: `npm run build` or `craco build`
- **Run tests**: `npm run test` or `craco test`
- **View directory structure**: `npm run tree`

## Architecture Overview

This is a React 18 + TypeScript personal CV website built with Create React App and CRACO for configuration customization. The application uses:

- **Build System**: CRACO (Create React App Configuration Override) with Tailwind CSS integration
- **Routing**: React Router DOM v7 with file-based page organization
- **Styling**: Tailwind CSS with PostCSS
- **Path Aliases**: `@/*` maps to `src/*` (configured in both tsconfig.json and craco.config.js)

### Project Structure

```
src/
├── features/           # Feature-based organization by pages
│   ├── home/          # Landing page
│   ├── cv/            # CV/Resume with components, data, styles, types
│   ├── projects/      # Projects showcase
│   ├── blog/          # Blog section
│   └── hobby/         # Hobby/personal projects
├── components/
│   └── layout/        # Shared layout components (Header, Navigation, etc.)
├── hooks/             # Custom React hooks
├── types/             # Shared TypeScript type definitions
├── styles/            # Global styles
└── assets/            # Static assets
```

### Key Architectural Patterns

- **Feature-based organization**: Each major page lives in its own feature directory with co-located components, data, styles, and types
- **Component hierarchy**: The CV feature demonstrates the component organization pattern with domain-specific subdirectories (aboutme, experience, profile, etc.)
- **Data separation**: Static data lives in dedicated `data/` directories within features
- **Type safety**: Comprehensive TypeScript types with dedicated type directories per feature

### Routing Structure

The app uses React Router with the following routes:
- `/` - Home page
- `/cv` - Curriculum Vitae
- `/projects` - Projects overview
- `/projects/clarity` - Specific project detail page
- `/blog` - Blog section
- `/hobby` - Personal hobby projects

Routes are defined in `App.tsx` with a ScrollToTop component for navigation UX.