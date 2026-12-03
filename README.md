# projecTracker: frontend

The web app for projecTracker: projects, material estimates, project files, materials, labour, equipment and general expenses, all in one place. It can also be installed as an app on a phone or computer.

Built with Next.js (App Router), React Query and Tailwind CSS.

## Run it on your computer

1. Install the packages:
   ```
   npm install
   ```
2. Make a file called `.env.local` in this folder (see **Settings** below).
3. Start it:
   ```
   npm run dev
   ```
4. Open http://localhost:3000

The backend must be running too (see the backend README).

## Settings (`.env.local`)

| Name | What it is | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Where the backend is | `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | This app's own address, used for the link card on WhatsApp and Twitter | `https://projectracker.vercel.app` |
| `NEXT_PUBLIC_COMPANY_NAME` | Company name shown on the dashboard (optional) | `Street House` |

## Put it online

It is hosted on Vercel and deploys by itself when you push to GitHub. Add the same settings in Vercel under Project Settings › Environment Variables.

```
npm run build   # check it builds before pushing
```

## Where things are

| Folder | What is in it |
|---|---|
| `app/` | The pages: sign in, sign up, forgot password, dashboard, BOQ, admin |
| `components/workspace/` | A project and its tabs: Overview, Material estimate, Project files, Materials, Labour, Equipment, General |
| `components/boq/` | The BOQ editor and its print view |
| `components/admin/` | The admin page (who can do what) |
| `components/dashboard/` | The top bar, recent activity and the project tiles |
| `components/brand/` | The logo and the loading screen |
| `hooks/` | Data loading and saving (React Query) |
| `lib/` | Calls to the backend, and shared helpers |
| `public/` | The logo, app icons and the offline page |

## The installed app

`app/manifest.ts` and `public/sw.js` make it installable. Install it from the account menu (top right) › **Install app**.

After a deploy, an installed app picks up the new version the next time it is opened. Nothing is cached on `localhost`, so changes show straight away while you work.

## Developer contact

Abhishek Kumar: [abhishekkp1721@hotmail.com](mailto:abhishekkp1721@hotmail.com)