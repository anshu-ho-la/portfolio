# Software Portfolio

A responsive Next.js portfolio featuring Personal Hub, Taas: Nepali Card Games, and LoveLink. It uses TypeScript, Tailwind CSS, and Three.js for a scroll-controlled 3D journey through the projects, with inline feature maps and locally bundled fonts.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Install the locked dependencies with `npm ci`.
3. Start the development server with `npm run dev`.
4. Open the local address printed by Next.js.

## Portfolio content

Project descriptions, stacks, and status notes live in `lib/data.ts`. Personal Hub and Taas were checked against their Markdown and current source; LoveLink had no Markdown project guide, so its feature summary was checked against its PHP, JavaScript, and view files. The project visuals are feature and architecture maps, not screenshots of the apps. Add the public project URLs to each project's `link` field when available. Add a preferred display name, contact address, and social profiles before publishing the personalized portfolio.

LoveLink's source folder now has a project README with the verified feature summary and current limitations.

## Contact behavior

Set `NEXT_PUBLIC_CONTACT_EMAIL` to enable the contact form and direct email links. The note form builds a `mailto:` draft in the visitor's email app; it does not send or store messages. Without an email address, the page shows a clear contact-details placeholder instead of a nonworking form.

## Production build

Run `npm run build` to create the optimized production build, then `npm run start` to serve it locally. The app can be deployed to a Next.js hosting platform or a Node.js host that supports the standard Next.js build and start commands. Set `NEXT_PUBLIC_SITE_URL` to the final canonical site origin for metadata and social previews.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional address used by the direct email link and project note form |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical origin for metadata and social previews |
