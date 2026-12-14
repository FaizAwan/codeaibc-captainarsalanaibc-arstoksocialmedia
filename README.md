# ARSTOK — Premium Short-Video Social Platform (Frontend Prototype)

ARSTOK is a dark, neon-accented short-video social website built with **HTML5, CSS3 and vanilla JavaScript only**. All data (accounts, posts, likes, follows, comments, messages, notifications) is simulated with **LocalStorage** in your browser — there is no backend, no cloud storage and no secure authentication.

## Run it

No build step is needed:

1. Open `index.html` in a browser (or use the CodeAIBC Studio preview / Publish button).
2. Log in with the demo account **username `demo`, password `demo1234`**, or create your own account on the Sign Up page.
3. Internet access is needed once for the Google Fonts, sample avatar/video/image CDNs.

## Pages

| File | Purpose |
|---|---|
| index.html | Vertical video/image feed, right rail with trends |
| explore.html | Trending posts, creators, hashtags, category filters, search |
| upload.html | Drag & drop upload for videos/images with preview and publish |
| profile.html | Profile with Posts / Liked / Saved tabs (`?u=username` views others) |
| messages.html | Demo conversations and chat |
| notifications.html | Likes, comments, follows, mentions feed |
| settings.html | Edit account, avatar, bio, preferences, logout |
| login.html | Login + Forgot password + Reset password views |
| signup.html | Account creation with validation and avatar |
| about / contact / privacy / terms / guidelines | Public pages |

## Structure

```
ARSTOK/
├── *.html            (14 pages)
├── css/  style.css · components.css · responsive.css · auth.css
├── js/   storage.js · app.js · auth.js · feed.js · social.js · upload.js · profile.js
└── assets/logo/      logo.svg · favicon.svg
```

## Notes & limits

- Demo authentication only — do **not** reuse a real password.
- Uploaded **images** (≤5 MB) persist in LocalStorage; uploaded **videos** play via temporary object URLs and disappear when the tab closes (browsers cap LocalStorage, so large videos are not stored).
- Sample media is loaded from public CDNs and labelled placeholders; replace with your own assets in `assets/`.
- Architecture is modular so a real backend (API + database + object storage + real auth) can replace `storage.js` later.

Status: PARTIALLY COMPLETED — all pages, styles, JS modules and assets are delivered; dynamic container ids in messages/notifications/explore were written to match the existing JS modules and should be confirmed in the live preview.