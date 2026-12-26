# mrn the trench | Marian Mindoro Portfolio

Personal engineering portfolio for **Marian Mindoro**, BS Computer Engineering student at Batangas State University, The National Engineering University. Built with Next.js App Router, React, TypeScript, Tailwind CSS v4, and Framer Motion.

## Features

- **Dark & Day Mode**: Full theme system with custom surface tokens, ambient lighting, and `prefers-reduced-motion` support.
- **Interactive Identity & Hero**: Animated chronometer lockup, 3D tilt lanyard ID card, and core engineering tech strip.
- **Playing-Card Project Decks**: Four categorized project decks with real multi-screen project galleries, interactive AgriGuard hardware + Blynk IoT preview, and Problem / Solution framing.
- **Credentials & Experience**: Track-filtered certificate showcase with PDF preview modal, plus Industry/OJT and Campus experience timeline with instant photo snapshots.
- **Ask Trench Assistant**: Persistent messaging-style portfolio assistant grounded in portfolio data.
- **Private Real Email Contact Form**: Visitors send inquiries directly through the in-page composer without exposing your email address publicly. Supports **Web3Forms** (1-variable free setup) or server-side **Resend** (`POST /api/contact`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Enable Real Email Locally

1. Copy `.env.example` to `.env.local`.
2. Add your free key from [Web3Forms](https://web3forms.com):
   ```env
   NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your-access-key-here
   ```
   *(Or configure `RESEND_API_KEY` + `CONTACT_TO_EMAIL` for server-side delivery via `/api/contact`.)*
3. Restart `npm run dev`.

## Deploying on Vercel

1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com), click **Add New... -> Project** and import the repository.
3. Under **Environment Variables**, add `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` (or `RESEND_API_KEY` + `CONTACT_TO_EMAIL`).
4. Click **Deploy**. Future `git push` commits to `main` redeploy automatically.

## Updating Portfolio Content

- **Profile, Projects, Credentials, Experience**: Edit `src/data/portfolio.ts`.
- **Images & Certificates**: Add files inside `public/images/projects/`, `public/images/certs/`, or `public/images/experience/`.
- **Resume PDF**: Place your PDF in `public/resume/` and update `PROFILE.resumeUrl` in `src/data/portfolio.ts`.

## Verification Scripts

```bash
npm test
npx tsc --noEmit --incremental false
npm run lint
npm run build
```
