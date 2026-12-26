

This file is supplied as project instructions at the start of each task. Do not reread it before opening source.

## Development Server

This is a Next.js application. Check whether the preview server is already running before starting another one. Use the `dev` script in `package.json` when a development server needs to be started.

## Project Structure

Start with the task-relevant files below. Follow imports or inspect other files when required; do not assume a Vite scaffold.

- `src/app/` - Next.js App Router pages, layouts, and API route handlers
- `src/app/layout.tsx` - Root layout; imports `src/app/globals.css` and mounts shared providers
- `src/app/globals.css` - Global styles and Tailwind CSS v4 theme
- `src/components/` - Shared UI, auth, admin, and workspace components
- `src/lib/` - Authentication, database access, validation, and domain helpers
- `src/models/` - Shared application types and permission logic
- `prisma/schema.prisma` and `prisma/migrations/` - Database schema and migrations
- `scripts/` - One-off operational scripts
- `package.json` - Development, build, database, and formatting scripts

## Dependencies

- Runtime: Next.js 15, React 19, and React DOM 19
- Authentication: Better Auth
- Database: Prisma 7 with PostgreSQL
- Styling: Tailwind CSS v4
- TypeScript: 5.7; formatting: oxfmt

## Styling

Use Tailwind utility classes in JSX. Global styles and Tailwind v4 theme customization belong in `src/app/globals.css`, which is imported by `src/app/layout.tsx`. Keep CSS `@import` statements at the top. Put global element styles inside `@layer base` so Tailwind utilities can override them.

## Organization and access model

- `user.role` is still an active organizational role: `Member`, `Department head`, or `Top head`. It drives department hierarchy and messaging permissions.
- `user.isAdmin` is a separate permission that controls access to the admin dashboard. A person can be an IT member or department head and also have admin access.
- Keep the two fields independent when editing users. Granting or revoking admin access must not change their department or organizational role.
- Assigning a department head changes the selected person's `role` to `Department head`, or to `Top head` for a top-level department, and assigns them to that department. It does not change `isAdmin`.
- The legacy `Administrator` role appears only in historical database migrations. Do not add it to the Prisma schema or application logic; use `isAdmin` for dashboard authorization.
- Users sign in through the normal flow to `/workspace`; `/admin` is a separate dashboard route.

## Code quality

- Do not add barrel imports for App Router pages or route handlers.
- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.

## Product principles

- Cut taglines, helper text and secondary labels. If a screen needs them to make sense, fix the layout.
- Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX) always, without breaking anything.
