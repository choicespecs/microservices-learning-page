# Microservices Notes — A Field Guide

A personal learning reference for microservice **architecture, design, and communication
patterns**. Each topic is a short written explanation with a concrete example and, where it
helps, an interactive SVG diagram you can click through.

Built with [Astro](https://astro.build) + React islands + MDX, searchable with Pagefind, and
deployed to GitHub Pages.

## Commands

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Start local dev server at `localhost:4321`   |
| `npm run build`   | Build the production site to `./dist/`       |
| `npm run preview` | Preview the production build locally         |

## Structure

```text
src/
├── components/
│   ├── Callout.astro          definition / example / warning boxes
│   ├── FigurePanel.astro      framed stage for a diagram
│   ├── Header.astro / Sidebar.astro / SearchBar.astro
│   └── diagrams/              interactive React SVG diagrams + primitives
├── content/topics/            one .mdx file per topic
├── content.config.ts          topic frontmatter schema
├── layouts/                   BaseLayout, TopicLayout
├── lib/categories.ts          the five topic categories
├── pages/
│   ├── index.astro            landing page, topics grouped by category
│   └── topics/[...slug].astro topic route
└── styles/                    tokens.css (design tokens) + global.css
```

## Adding a topic

Create `src/content/topics/NN-slug.mdx` with `title`, `category`, `order`, `summary`, and
`tags` frontmatter (see `content.config.ts` for the allowed categories), then write the body
in MDX. Import `Callout`, `FigurePanel`, and any diagram component at the top of the file.
