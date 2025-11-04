# Portfolio App - Frontend

A modern portfolio application built with React, TypeScript, Vite, and Auth0 authentication.

## Features

- **Modern React Stack**: Built with React 19, TypeScript, and Vite
- **Authentication**: Auth0 integration for secure login/signup
- **Dark/Light Mode**: Theme switching with system preference detection
- **PDF Viewer**: Integrated resume viewing
- **Chat Widget**: AI-powered chat assistant
- **Responsive Design**: Mobile-first design with Tailwind CSS

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and fill in your Auth0 credentials:

```bash
cp .env.example .env
```

Update the `.env` file with your Auth0 configuration:

```env
VITE_AUTH0_DOMAIN=your-auth0-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_AUTH0_AUDIENCE=your-api-audience (optional)
```

### 3. Auth0 Setup

1. Create an Auth0 account at [auth0.com](https://auth0.com)
2. Create a new Single Page Application
3. Configure the following settings in your Auth0 dashboard:
   - **Allowed Callback URLs**: `http://localhost:5173`
   - **Allowed Logout URLs**: `http://localhost:5173`
   - **Allowed Web Origins**: `http://localhost:5173`

### 4. Run the Development Server

```bash
npm run dev
```

## Authentication Features

The app includes a profile dropdown in the header with the following functionality:

- **Login**: Redirects to Auth0 login page
- **Signup**: Redirects to Auth0 signup page  
- **Profile**: View user profile information
- **Settings**: Access user settings (placeholder)
- **Logout**: Secure logout with redirect

## Project Structure

```
src/
├── components/
│   ├── Auth0ProviderWrapper.tsx  # Auth0 setup
│   ├── ProfileDropdown.tsx       # Profile menu
│   ├── chat/                     # Chat components
│   ├── layout/                   # Layout components
│   ├── sections/                 # Page sections
│   └── ui/                       # UI components
├── lib/                          # Utilities
└── types/                        # TypeScript types
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Technologies Used

- **React 19** with TypeScript
- **Vite** for build tooling
- **Auth0** for authentication
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons

## Styling Guidelines

### Theme-Aware Text Colors

When implementing components that need to work across light and dark themes, follow these patterns for optimal contrast:

**For general text in colored containers:**
```tsx
// Good: Uses semantic colors for proper contrast
<span className="text-primary dark:text-blue-300">Content</span>

// Avoid: Hard-coded colors may have poor contrast
<span className="text-blue-800 dark:text-blue-200">Content</span>
```

**Pattern explanation:**
- `text-primary`: Provides black text in light mode for maximum contrast
- `dark:text-[color]-300`: Provides colored text in dark mode for theme consistency
- This ensures readability while maintaining visual hierarchy

**Examples from codebase:**
- Technical expertise tags in About.tsx
- Form validation messages in Profile.tsx
- Notification components

### CSS Variables vs Utility Classes

The project uses both CSS variables and Tailwind utility classes:

**CSS Variables (preferred for dynamic theming):**
```tsx
style={{ backgroundColor: 'rgb(var(--input-bg))' }}
```

**Utility Classes (for standard patterns):**
```tsx
className="bg-card text-primary border-subtle"
```

Use CSS variables when you need precise theme integration, and utility classes for standard component patterns.
