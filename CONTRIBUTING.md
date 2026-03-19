# Contributing to NeuroFold

Thanks for your interest in contributing. Here's how to get started.

## Development Setup

1. Fork and clone the repo
2. Run `npm install`
3. Set up Convex with `npx convex dev --once`
4. Start the dev server with `npm run dev`
5. Seed the database at `http://localhost:3000/seed`

## Making Changes

1. Create a branch from `main`:
   ```bash
   git checkout -b your-feature-name
   ```
2. Make your changes
3. Run tests: `npm test`
4. Run the build: `npm run build`
5. Commit with a clear message describing what and why
6. Open a pull request against `main`

## Code Style

- TypeScript throughout
- Tailwind CSS for styling
- Follow existing patterns in the codebase
- Keep components focused and small

## Reporting Issues

Open an issue with:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Browser/OS if relevant

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
