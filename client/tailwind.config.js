/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vscode-bg': '#1e1e1e',
        'vscode-sidebar': '#252526',
        'vscode-editor': '#1e1e1e',
        'vscode-terminal': '#0c0c0c',
        'vscode-border': '#3e3e42',
        'vscode-text': '#cccccc',
        'vscode-text-dim': '#969696',
        'vscode-accent': '#007acc',
        'vscode-success': '#4ec9b0',
        'vscode-error': '#f48771',
        'vscode-warning': '#ffcc02',
      }
    },
  },
  plugins: [],
}
