# Blue Wonderland · 16 chapters

Use a current Node.js LTS installation. In the folder containing package.json run npm ci and npm run dev to preview. Run npm run build for a production build.

## Publish to Vercel

Run these commands in this folder.

    npx vercel login
    npx vercel --prod

Select your account and link the existing birthday project if you have one. Otherwise create a new project. Use ./ for the root and Vite defaults (npm run build, dist). The CLI prints the deployment URL. Keep credentials private. A public site exposes the photos, letter and MP3 downloads to visitors. The noindex tag is not access control.

## Editing

- Chapter titles are in src/data/chapters.js. Navigation and background music are in src/main.jsx.
- Chapter 14 uses src/components/Mixtape.jsx and mixtape.css. Each title matches an MP3 and JPG in public/assets/music. The background loop is melody.wav.
- Browsers may require a tap to begin audible playback. Song playback pauses the loop until the song ends or the visitor leaves the mixtape.
- Edit src/letter.txt and public/assets/photos.json for the letter and gallery. Photos are in public/assets/images.
