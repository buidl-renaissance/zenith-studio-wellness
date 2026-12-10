# Zenith Wellness Studio — Renaissance app block

A rebuilt website for [Zenith Wellness Studio](https://zenithstudiowellness.com), Michigan's first fully immersive sound bath & rest therapy spa at the Russell Industrial Center (1600 Clay St, Building 1, Suite 144, Detroit).

Built from the [Renaissance app block template](https://github.com/buidl-renaissance/renaissance-app-block-template) with Next.js (pages router) and styled-components.

## How it works

- Experiences, events and prices come from Zenith's live booking system (GoDaddy Online Appointments) at build time and are refreshed every 30 minutes with ISR. If the API is unreachable, `src/data/services-snapshot.json` is used.
- Every **Book** button links to the real booking page for that service on zenithstudiowellness.com.
- Inside the Renaissance app (React Native WebView), external links open in the same view instead of a new window.
- Brand content (contact, hours, group packages, testimonials) lives in `src/lib/zenith.ts`.

## Development

```bash
yarn install
yarn dev
```
