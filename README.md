# Sam Shiles

[https://recodify.co.uk/](https://recodify.co.uk/)

## Work on the site

Use Node.js 22.13+ and install dependencies with `npm ci`. Run `npm start` for local development. Home, Projects,
Blog, Research, Contact and the CV are generated HTML.

- **Local edits:** Leave `npm start` running. Startup generates all static pages. Changes to Home, Projects,
  Contact, CV, Blog or Research rebuild the affected pages, and shared layout changes rebuild all static pages.
  Refresh the browser after a rebuild. Normal startup and watched rebuilds exclude drafts.
- **Drafts:** Use the section's standalone draft build and `npm run preview` with the development server stopped.
- **Production preview:** Stop the development server, run `npm run build`, then run `npm run preview`
  and open [localhost](http://127.0.0.1:4173/).

## Update the CV

Edit the shared CV content under [src/features/cv/data](src/features/cv/data). The responsive web page and all three
PDFs use this content. The styled A4 PDFs have six pages with recommendations or four without them. The ATS-friendly
PDF uses a single column and selectable text.

After editing CV content, images or print styling, regenerate the PDFs. The export uses Linux x64 and
[Chrome for Testing 144.0.7559.109](https://storage.googleapis.com/chrome-for-testing-public/144.0.7559.109/linux64/chrome-linux64.zip)
with the site's locally hosted JetBrains Mono and IBM Plex Sans fonts. Unzip Chrome locally and set `CV_CHROME` to the executable path.
When the matching `google-chrome` version is already on your path, run `npm run cv:pdf` directly.

```sh
CV_CHROME=/path/to/chrome-linux64/chrome npm run cv:pdf
npm run test:cv
npm run build
npm run preview
```

If the generator reports overflow, adjust the affected styled page's content or pagination before regenerating.
Review the PDF pages and include the three files in `public/cv/downloads/` and `scripts/cv/exports.json` with the
source changes. The production build reads the manifest and validates the generated files. Run
`npm run cv:pdf -- --check` to check the exports independently.

## Publish an article

Create a file such as `content/blog/ordering-events.md`.
Use lowercase letters, digits and hyphens. The filename sets the URL, so keep it stable when editing the title.

```markdown
---
title: Ordering events across clocks
date: 2026-12-15
description: What can two timestamps tell us about the order of events?
tags: [Distributed systems]
draft: true
---

Two events arrive a second apart. Which happened first?

## Clock drift

The timestamps alone may not tell us.
```

The layout supplies the title. Start sections at level two. Use GitHub-flavoured Markdown, footnotes, fenced code
with language names and `mermaid` fences for diagrams. Raw HTML is disabled. Put images in `public/images/blog/`
and link them with `![Clock diagram](/images/blog/clocks.svg)`. Public images ship even if a post is a draft.

### Preview

```sh
npm run blog:build -- --drafts
npm run preview
```

Open [the local blog](http://127.0.0.1:4173/blog). After editing, rerun the conversion in a second terminal and refresh.
Use `npm run blog:build` for published articles only. Each conversion replaces `build/blog/`, including old previews.

### Publish

Remove `draft: true` or set it to `false`. Include the source and images in your changes to `master`.
Vercel runs `npm run build` to generate the public HTML pages and copy public assets into `build/`.
The date sorts the index newest first and does not schedule publication. Drafts remain visible in Git.

### Comments

Published articles embed [Hyvor Talk](https://hyvor.com/talk/docs/comments) below the article body. The module loads
asynchronously and the discussion loads when it scrolls into view. Drafts and the blog index omit the embed.
Local previews of published articles use the same thread IDs as production.

The filename without `.md` identifies the discussion. Changing a title keeps the thread. Renaming the file starts a
new thread unless you migrate it in Hyvor. Manage guest commenting, moderation and reactions in the Hyvor console.

### Edit the article body as React

Set `detached: true` in the frontmatter and run the local conversion, including `--drafts` if needed. The first
conversion creates a sibling `.tsx` file. Edit its default-exported component and version it alongside the Markdown.
Both use the same article URL, metadata and layout. Components execute during the build and produce static markup.
Use only trusted component code. CI fails if an included detached article lacks its component.

While detached, edits to Markdown metadata still apply. The body comes entirely from TSX. Remove `detached` to use
the Markdown body again. The component stays on disk and will be reused if you detach again. To regenerate it from
updated Markdown, move the existing component aside first.

Run `npm run test:blog` for publishing tests and `CI=true npm test -- --watchAll=false` for the React suite.

## Publish research

Add Markdown files anywhere under [content/research](content/research/). The directory tree determines the navigation
and URLs. Every directory gets a page listing its immediate children. Add a `README.md` to introduce a directory above
that list. The README shares the directory URL. Other Markdown files get their own URLs without the `.md` extension.

For example, `content/research/notes/README.md` appears at `/research/notes` and `content/research/notes/results.md`
at `/research/notes/results`. Avoid a file and directory with the same URL, such as `notes.md` and `notes/`.
Moving or renaming a file changes its URL. Update links to it and rebuild. No route registration is needed.

Plain Markdown works. Reserve an opening `---` line for frontmatter. A leading level-one heading supplies the title.
Otherwise the page uses the file stem or directory name. Optional YAML frontmatter can override the title and set the
summary, date or position in the listing.

```markdown
---
title: Results
description: How the measurements changed over time.
date: 2026-12-17
order: 1
---

See the [method](method.md#sampling) and the [full collection](../README.md).
```

Numbered entries appear first in ascending order. Ties and unnumbered entries sort by title. Set a directory's order
in its README. Relative links to Markdown files and directories work on GitHub and are converted to website URLs.
Use `/images/research/` for images stored in `public/images/research/`. Research supports the blog's technical Markdown
features. Comments and detached React bodies are exclusive to the blog.

**Keep private work outside this public repository.** Set `draft: true` to exclude a file from the published site.
A draft README hides its introduction and metadata only. The directory and its published children remain visible.

```sh
npm run research:build -- --drafts
npm run preview
```

Open [the research index](http://127.0.0.1:4173/research). Rerun the conversion after edits and refresh.
Use `npm run research:build` for published research only, `npm run build` for the whole site and
`npm run test:research` for the research integration suite.
