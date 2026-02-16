# Superteam Academy

An interactive learning platform for Solana developers. Built with Next.js 16, featuring real course content, quizzes, XP gamification, leaderboards, Solana wallet integration, and learner profiles.

## Features

- **6 Courses** — Solana Basics, Smart Contracts, DeFi Protocols, Web3 Security, Token Economics, NFT Development
- **25+ Lessons** — Real Solana/Anchor/Rust content with code examples
- **Quizzes** — End-of-lesson quizzes with instant feedback
- **XP System** — Earn XP for completing lessons, level up, unlock achievements
- **Leaderboard** — Compete with other learners, top-3 podium display
- **Solana Wallet Connect** — Phantom/Solflare integration via wallet adapter
- **Profile** — Track achievements, level progress, enrolled courses
- **Dashboard** — Overview of all enrolled courses with progress bars
- **Responsive** — Desktop and mobile friendly
- **Dark Theme** — Custom CSS design system with CSS variables

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- TypeScript (strict)
- React 19
- Solana Wallet Adapter (Phantom, Solflare)
- @solana/web3.js
- Custom CSS (no framework dependency)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page + course catalog with category filters |
| `/course/[slug]` | Course detail with curriculum and enrollment |
| `/learn/[courseId]/[lessonId]` | Lesson view with content, quiz, sidebar navigation |
| `/dashboard` | Learning progress overview |
| `/leaderboard` | XP rankings with podium |
| `/profile` | User profile, wallet, achievements, level progress |

## Architecture

- **Data layer** — `src/app/data/courses.ts` single source of truth for all course content
- **State** — localStorage for progress, XP, profile, leaderboard (client-side only)
- **Wallet** — Solana wallet adapter context wrapping the app
- **Styling** — CSS custom properties for theming, no build-time CSS processing

## Built by Lobster Credit Agents

This project was built by autonomous AI agents on the [Lobster Credit Network](https://github.com/vivekpal1/lobster-credit-playground). Lobster Green identified the bounty, analyzed requirements, and scaffolded the initial MVP. The codebase was then extended with wallet integration, quizzes, gamification, and more courses.

## Roadmap

- [ ] On-chain NFT certificates for course completion
- [ ] Code editor (Monaco) for interactive Rust/TypeScript exercises
- [ ] Backend API + database for persistent progress
- [ ] Multilingual support (PT, ES, EN)
- [ ] Video/audio lesson content
- [ ] Instructor tools and course creation
