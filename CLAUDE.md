# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development server**: `npm run dev` - Launches Vite dev server with hot module reloading
- **Build for production**: `npm run build` - TypeScript compilation followed by Vite build
- **Lint code**: `npm run lint` - Run ESLint on all TypeScript/TSX files
- **Preview production build**: `npm run preview` - Preview the built application locally

## Project Architecture

This is a React + TypeScript + Vite application with the following key technologies:

### Tech Stack

- **Frontend Framework**: React 19.1.1 with TypeScript
- **Build Tool**: Vite 7.1.2 with fast HMR
- **Styling**: Tailwind CSS 4.1.13 with Vite plugin
- **Linting**: ESLint with TypeScript support and React hooks rules

### Project Structure

- `src/main.tsx` - Application entry point with React 19 createRoot
- `src/App.tsx` - Main application component
- `src/index.css` - Global styles
- `src/App.css` - Component-specific styles
- `public/` - Static assets
- TypeScript configuration split into `tsconfig.app.json` and `tsconfig.node.json`

### Development Configuration

- ESLint configured with TypeScript, React hooks, and React refresh plugins
- Vite configured with React and Tailwind CSS plugins
- Project uses ES modules (`"type": "module"`)
- Currently a basic React template with counter component

### Key Dependencies

- React 19 with modern patterns (createRoot, StrictMode)
- Tailwind CSS for utility-first styling
- TypeScript for type safety
- Vite for fast development and building

This appears to be a fresh React project setup, likely for building a mini seller console application.
