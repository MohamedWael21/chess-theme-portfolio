# Mohamed Wael — Chess-Themed Portfolio

A responsive personal portfolio for **Mohamed Wael**, a MERN full-stack developer. The site uses a chess-inspired visual theme to present professional experience, projects, skills, education, and contact information.

## Features

- Chess-themed design with an interactive knight board
- Portfolio sections for about, featured and additional projects, skills, education, and contact
- Motion effects, custom cursor, scroll progress, and keyboard section navigation
- Responsive layout and reduced-motion support
- Accessible skip link, labels, and form validation
- Downloadable CV
- Optional contact form powered by [Web3Forms](https://web3forms.com/)
- Static site export for deployment to static hosting

## Built with

- [Next.js](https://nextjs.org/) 16
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Motion](https://motion.dev/)
- [Lucide](https://lucide.dev/) and Font Awesome icons

## Getting started

### Requirements

- Node.js 20.9 or newer
- npm

### Install and run locally

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Configure the contact form (optional)

The contact form submits directly to Web3Forms. To enable it, create an access key at [web3forms.com](https://web3forms.com/) and add it to a local `.env.local` file in the project root:

```dotenv
NEXT_PUBLIC_WEB3FORMS_KEY=your-web3forms-access-key
```

The form displays a configuration message if the key is not set; visitors can still contact you using the direct email link. Because this is a `NEXT_PUBLIC_` variable in a static site, its value is included in the browser bundle. Use a Web3Forms access key intended for client-side use, and set it in your hosting provider's build environment before building.

## Customize the portfolio

- **Profile, projects, skills, and displayed text:** edit [`data/content.ts`](./data/content.ts).
- **CV:** replace [`public/cv.pdf`](./public/cv.pdf) with your PDF, keeping the same filename or updating the CV link in `data/content.ts`.
- **Featured project images:** add images to `public/projects/` named after each featured project's slug, for example `naqla-ai.webp`, `threads-clone.png`, or `meeting-scheduler.jpg`. Supported formats are PNG, JPG, JPEG, WebP, and AVIF. If an image is missing, the project section uses its chess-themed fallback.
- **Page title and description:** update the `metadata` values in `data/content.ts`.

## Build

Run the production build:

```bash
npm run build
```

Next.js exports the static site to the `out/` directory. Deploy the contents of that directory to any static hosting provider. If you use a provider such as Vercel, configure the `NEXT_PUBLIC_WEB3FORMS_KEY` environment variable in its project settings before the production build if you want the contact form enabled.

## Project structure

```text
app/                    Next.js app entry point, layout, and global styles
components/
  pieces/               Chess-piece visuals
  sections/             Portfolio page sections
  ui/                   Navigation, cursor, scroll, and interaction components
data/content.ts         Profile and portfolio content
public/                 Static assets, including the CV
```

## License and credits

This repository does not currently declare a project-wide license. Chess-piece icons in the site credit Font Awesome under [CC BY 4.0](https://fontawesome.com/license/free).
