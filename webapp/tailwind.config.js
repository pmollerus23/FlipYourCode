/** Tailwind CSS v4 config
 * Enables class-based dark mode so `dark:` utilities react to adding/removing the `dark` class
 * on <html>. Also sets content globs for JIT scanning.
 */
export default {
  darkMode: 'class', // use the `dark` class instead of prefers-color-scheme media query
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  // You can extend theme here if needed
  theme: {
    extend: {}
  }
};
