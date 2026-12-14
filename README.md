# ARSTOK — Short Video & Image Sharing Web App

A TikTok-style, neon-themed social app built with pure HTML, CSS and vanilla JavaScript. No frameworks, no backend — everything runs in the browser.

## Features
- Vertical full-screen feed with scroll-snap, autoplay on scroll, mute toggle, double-tap like with heart animation
- Like, comment (with replies + comment likes), share (Web Share API / clipboard), follow
- Discover page: search, trending hashtags, trending grid
- Upload: video/image file picker + drag & drop, validation (type/size), preview, progress bar; files stored in IndexedDB so they survive reload
- Profile: stats, My posts / Liked tabs, edit profile, delete post
- Demo auth (localStorage), guest browsing allowed
- Dark neon theme, responsive (mobile bottom nav, desktop sidebar), accessible (keyboard, ARIA, reduced-motion), SEO meta + JSON-LD

## Run
Just open `index.html` in a browser (or use any static server, e.g. `npx serve`).

## Notes
- This is a demo: passwords are stored in localStorage (never do this in production), and uploaded media lives only in this browser (IndexedDB).
- Demo videos use Google's public sample bucket; images use picsum.photos placeholders.