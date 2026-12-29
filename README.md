# Ankit & Pratiksha — A Royal Celebration of Love

A mobile-first, locally hosted wedding invitation for **Friday, 29 January 2027 at 2:02 PM IST** at **Shri Hari Mangal Karyalaya, Jintur Road, Parbhani, Maharashtra, India**. The experience includes a real-time Three.js invitation chest, an interactive save-the-date scroll, a four-part countdown, all nine original couple photographs, the wedding venue and the supplied MP3.

## Start locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The static site is built to `dist/`. Wedding details, ceremony time, venue and maps URL are kept together in `src/wedding.js`. The supplied couple photography, MP3 and locally bundled fonts are part of the project; the experience does not rely on an API or remote font service. The opening scene pairs a real-time Three.js invitation chest with a locally bundled palace photograph.

### Image attribution

The opening palace backdrop is adapted from [Jaipur city palace interior, Rajasthan](https://commons.wikimedia.org/wiki/File:Jaipur_city_palace_interior,_Rajasthan.jpg) by Snikrap, used under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The locally bundled image is cropped and resized for the cinematic scene.

## Render the separate wedding video

The project includes a deterministic FFmpeg-based vertical video renderer. After installing dependencies, run:

```sh
npm run render:video
```

It creates `deliverables/Ankit-and-Pratiksha-Wedding-Invitation.mp4` (1080 × 1920, 30 FPS, H.264 video and AAC audio), using all nine supplied photographs and the original MP3. The renderer adds gold framing, text overlays, gentle zooms and dissolves. FFmpeg is supplied as a local npm dependency; the output stays outside `public/` and is not added to the website deployment.

## Cloudflare Pages

Connect the repository to Cloudflare Pages with:

- **Build command:** `npm run build`
- **Build output directory:** `dist`

No server-side functions or secrets are required.

## Accessibility and controls

Open the invitation box to start the background music; the music control remains available throughout. The scroll, gallery arrows and navigation dots work with touch and keyboard, photographs open in a full-screen viewer, the countdown follows the exact Indian Standard Time wedding timestamp, and the calendar, venue, copy-address and share controls are functional. Reduced-motion preferences disable decorative continuous animations.
