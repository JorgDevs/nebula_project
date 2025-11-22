# Copilot AI Agent Instructions for Nebula Project

## Project Overview
- **Nebula** is a modern file storage and sharing platform built with Next.js 15, React 19, TypeScript, TailwindCSS, ShadCN UI, and Appwrite for backend services.
- The app enables users to upload, organize, share, and manage files (documents, images, videos, audio, others) with authentication and OTP-based login.
- The codebase is structured for modularity and reusability, with clear separation of UI, logic, and service integration.

## Key Architecture & Data Flow
- **Appwrite** is the backend for authentication, file storage, and database. All user and file operations go through Appwrite SDK (`lib/appwrite/`).
- **Authentication**: OTP-based sign-in/sign-up. See `components/AuthForm.tsx`, `components/OTPModal.tsx`, and `lib/actions/user.actions.ts` for the flow.
- **File Management**: File upload, type detection, icon mapping, and sharing are handled in `lib/utils.ts` and related UI components.
- **UI Layer**: Uses ShadCN UI primitives and custom utility classes (see `app/globals.css`). All forms use React Hook Form + Zod for validation.
- **Routing**: Next.js App Router (`app/` directory). Auth pages are in `app/(auth)/`.
- **Constants and Types**: Centralized in `constants/` and `types/` for navigation, actions, and file metadata.

## Developer Workflows
- **Start Dev Server**: `npm run dev` (uses Next.js with Turbopack)
- **Build for Production**: `npm run build`
- **Lint**: `npm run lint` (ESLint with Standard, Tailwind, Prettier)
- **Environment Setup**: Copy `.env.local` template from README and fill with Appwrite credentials.
- **Type Checking**: TypeScript strict mode is enabled; use `tsc --noEmit` for manual checks.
- **Styling**: TailwindCSS with custom theme in `tailwind.config.ts` and utility overrides in `app/globals.css`.

## Project-Specific Conventions
- **Component Aliases**: Use `@/components`, `@/lib/utils`, etc. (see `components.json` and `tsconfig.json` paths).
- **UI Patterns**: All forms use ShadCN UI and custom `.shad-*` utility classes. See `app/globals.css` for overrides.
- **File Types**: File type detection and icon mapping are standardized in `lib/utils.ts` (`getFileType`, `getFileIcon`).
- **Error Handling**: Centralized in `lib/actions/user.actions.ts` via `handleError`.
- **Max File Size**: 50MB per file (`constants/index.ts`).
- **Avatar Placeholder**: Default avatar URL in `constants/index.ts`.

## Integration Points
- **Appwrite**: All backend operations (auth, storage, DB) via `lib/appwrite/` and environment variables.
- **External Assets**: Images/icons in `public/assets/` and `public/readme/`.
- **Remote Images**: Next.js image config allows specific remote hosts (see `next.config.ts`).

## Examples & References
- **Auth Flow**: `components/AuthForm.tsx`, `components/OTPModal.tsx`, `lib/actions/user.actions.ts`
- **File Utilities**: `lib/utils.ts`
- **UI Patterns**: `components/ui/`, `app/globals.css`
- **Navigation/Constants**: `constants/index.ts`
- **Type Definitions**: `types/index.d.ts`

## Notes for AI Agents
- Always use provided utility functions and constants for file operations and UI patterns.
- Follow the established folder and alias structure for imports.
- When adding new features, match the modular, type-safe, and utility-driven style of the codebase.
- For new Appwrite integrations, extend `lib/appwrite/` and update types/constants as needed.

---
_Last updated: 2025-09-23_
