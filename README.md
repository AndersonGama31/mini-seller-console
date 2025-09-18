- **Start development server**: `npm run dev` - Launches Vite dev server with hot module reloading
- **Build for production**: `npm run build` - TypeScript compilation followed by Vite build
- **Lint code**: `npm run lint` - Run ESLint on all TypeScript/TSX files
- **Format code**: `npm run format` - Auto-fix formatting and linting issues
- **Preview production build**: `npm run preview` - Preview the built application locally
- **Run tests**: `npm run test` - Run tests in watch mode
- **Run tests once**: `npm run test:run` - Run all tests once and exit
- **Test UI**: `npm run test:ui` - Launch Vitest UI for interactive testing

## Project Architecture

This is a React + TypeScript + Vite application with the following key technologies:

### Tech Stack

- **Frontend Framework**: React 19.1.1 with TypeScript
- **Build Tool**: Vite 7.1.2 with fast HMR
- **Styling**: Tailwind CSS 4.1.13 with Vite plugin
- **Linting**: ESLint with TypeScript support and React hooks rules
- **Testing**: Vitest with @testing-library/react for unit and integration tests

### Project Structure

- `src/main.tsx` - Application entry point with React 19 createRoot
- `src/App.tsx` - Main application component
- `src/shared/utils/` - Utility functions (API, validation, storage)
- `src/modules/lead/hooks/` - Custom React hooks for lead management
- `src/shared/components/` - Reusable UI components
- `src/test/setup.ts` - Test configuration and setup
- `**/*.test.ts` - Test files co-located with source files
- TypeScript configuration split into `tsconfig.app.json` and `tsconfig.node.json`

### Development Configuration

- ESLint configured with TypeScript, React hooks, and React refresh plugins
- Vite configured with React and Tailwind CSS plugins
- Vitest configured for testing with jsdom environment
- Project uses ES modules (`"type": "module"`)
- Testing setup with mocks for localStorage and API calls

### Key Dependencies

- React 19 with modern patterns (createRoot, StrictMode)
- Tailwind CSS for utility-first styling
- TypeScript for type safety
- Vite for fast development and building
- Vitest + @testing-library/react for testing

### Testing Coverage

The project includes comprehensive tests for:

- **Utility functions**: API calls, validation, and localStorage operations
- **Custom hooks**: useLeads and useOpportunities with complete state management testing
- **Error handling**: Network failures, validation errors, and edge cases
- **Business logic**: Lead filtering, pagination, and conversion workflows

All tests use proper mocking for external dependencies and focus on testing logical behavior rather than UI rendering.
