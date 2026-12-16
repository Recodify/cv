# Sam Shiles

[https://recodify.co.uk/](https://recodify.co.uk/)

## Publish an article

Use Node.js 22.13+ and install dependencies with `npm ci`. Create a file such as `content/blog/ordering-events.md`.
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
Use `npm run build` before previewing the rest of the site. The React development server alone does not serve the blog.

### Publish

Remove `draft: true` or set it to `false`. Include the source and images in your changes to `master`.
Vercel runs `npm run build`, which builds React and then runs the published-only conversion.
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
