// This file is a thin compatibility wrapper to the canonical app under `src/att`.
// Keep it so imports like `import App from './App'` still work in case other tooling
// or editors reference the root-level module. It re-exports the default App from
// the namespaced location.

export { default } from './src/att/App';
