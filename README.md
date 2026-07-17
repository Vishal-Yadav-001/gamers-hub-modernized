# GamersHub

Browse and search 500,000+ video games (ratings, screenshots, trailers, platforms) — powered by the [RAWG](https://rawg.io) API.

Rebuilt on the latest Angular: standalone components, signals, zoneless change detection, built-in control flow, SSR + hydration, and a custom Tailwind CSS v4 "HUD" design.

## Tech Stack

- **Framework**: Angular 22
- **Language**: TypeScript 6.0
- **Styling**: Tailwind CSS 4.3 + PostCSS
- **Server**: Express.js + Angular Universal (SSR)
- **Testing**: Vitest + JSDOM
- **Build Tool**: Angular CLI 22
- **Node.js**: 24 (or ≥ 22.22.3)

## Quick Start

### Prerequisites
- Node.js 24 or ≥ 22.22.3
- npm 10.9.7+

### Development

```bash
# Install dependencies
npm install

# Start dev server with SSR
npm start
# Visit http://localhost:4200
```

### Production Build & Serve

```bash
npm run build
node dist/gamers-hub/server/server.mjs   # SSR server at http://localhost:4000
```

### Other Commands

```bash
npm run watch      # Watch mode for development
npm test           # Run test suite with Vitest
```

## Project Structure

```
src/
├── app/                          # Application source code
│   ├── core/                     # Core configuration and interceptors
│   │   ├── http.interceptors.ts  # HTTP request/response interceptors
│   │   └── api.config.ts         # RAWG API configuration
│   │
│   ├── shared/                   # Reusable components and utilities
│   │   ├── game-card.ts          # Game card component
│   │   ├── score-badge.ts        # Score badge component
│   │   └── platform-icons.ts     # Platform icon mappings
│   │
│   ├── services/                 # Business logic and API integration
│   │   └── game.service.ts       # Game data service
│   │
│   ├── models/                   # TypeScript interfaces and types
│   │   └── game.models.ts        # Game data models
│   │
│   ├── layout/                   # Layout components
│   │   └── header/
│   │       └── header.ts         # Application header/navigation
│   │
│   ├── pages/                    # Page-level components
│   │   ├── home/
│   │   │   ├── home.ts           # Home page component
│   │   │   └── home.html         # Home page template
│   │   └── details/
│   │       ├── details.ts        # Game details page component
│   │       └── details.html      # Game details template
│   │
│   ├── app.ts                    # Root application component (AppShell)
│   ├── app.routes.ts             # Client-side routing configuration
│   ├── app.config.ts             # Application configuration and providers
│   ├── app.routes.server.ts      # Server-side routing
│   └── app.config.server.ts      # Server-side configuration
│
├── main.ts                       # Client-side bootstrap
├── main.server.ts                # Server-side bootstrap
├── server.ts                     # Express server setup for SSR
├── index.html                    # HTML template
└── styles.scss                   # Global styles

public/                           # Static assets
├── favicon.ico
└── ...

# Configuration Files
├── angular.json                  # Angular build configuration
├── tsconfig.json                 # TypeScript configuration
├── tsconfig.app.json             # App-specific TypeScript config
├── tsconfig.spec.json            # Test TypeScript config
├── tailwind.config.js            # Tailwind CSS configuration
├── postcss.config.json           # PostCSS plugins configuration
├── package.json                  # Dependencies and scripts
├── netlify.toml                  # Netlify deployment configuration
└── .prettierrc                   # Code formatting configuration
```

## Key Features

### Architecture
- **Standalone Components**: No NgModules, all components are standalone
- **Signal-based State**: Uses Angular signals for reactive state management
- **Zoneless Change Detection**: Optimized change detection strategy
- **Server-Side Rendering**: Full SSR support with Angular Universal
- **Type Safety**: Fully typed TypeScript with strict mode

### Pages
- **Home**: Browse games with search, filters, and pagination
- **Details**: View comprehensive game information including ratings, platforms, screenshots, and trailers

### Components
- **Header**: Navigation and branding
- **Game Card**: Reusable game display component with lazy-loaded images
- **Score Badge**: Visual representation of game ratings

## Configuration

### API Key
The public RAWG API key is in `src/app/core/api.config.ts`. Replace it with your own key from [RAWG API Docs](https://rawg.io/apidocs).

### Environment-specific Settings
- **Build**: Configure in `angular.json`
- **TypeScript**: Edit `tsconfig.json` and `tsconfig.app.json`
- **Tailwind**: Customize theme in `tailwind.config.js`

## Deployment

### Netlify (Recommended)
1. Push code to Git repository
2. Connect repo to Netlify
3. Netlify auto-detects Angular SSR configuration
4. Security whitelist in `angular.json → security.allowedHosts` allows `*.netlify.app`
5. Add custom domain in `allowedHosts` if needed

See `netlify.toml` for deployment settings.

## Development Guidelines

### Code Style
- Follow the `.prettierrc` formatting rules
- Use `.editorconfig` for consistent editor settings
- TypeScript strict mode is enabled

### Component Structure
- Use standalone components with explicit imports
- Keep components focused and testable
- Use signals for state management
- Follow reactive patterns with RxJS

### Testing
- Unit tests use Vitest
- Tests run in JSDOM environment
- Place specs alongside source files

## Performance Considerations

- **SSR**: All pages are server-rendered for better SEO and first-paint performance
- **Image Optimization**: Game images are lazy-loaded
- **Tailwind CSS v4**: Optimized CSS with minimal bundle size
- **Zoneless**: Reduced change detection overhead

## Browser Support

- Modern browsers with ES2022+ support
- Chrome, Firefox, Safari, Edge (latest versions)

## License

Created with Angular 22 and Tailwind CSS v4

## Additional Resources

- [Angular Documentation](https://angular.io)
- [RAWG API](https://rawg.io/apidocs)
- [Tailwind CSS](https://tailwindcss.com)
- [Angular SSR Guide](https://angular.io/guide/ssr)

---

See `CHANGES.md` for the full changelog from the original Angular 13 version.
