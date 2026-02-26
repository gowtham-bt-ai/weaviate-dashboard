# Weaviate Dashboard

A modern React dashboard for managing Weaviate vector database instances.

## Features

- 🔌 Direct connection to Weaviate instances (no backend required)
- 📊 View and manage collections
- 📝 Create, read, and delete objects
- 🎨 Modern UI built with shadcn/ui components
- 🌐 GraphQL query support

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A running Weaviate instance

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (usually http://localhost:5173)

### Connecting to Weaviate

1. Enter your Weaviate server IP address (e.g., `172.188.121.127`)
2. Enter the port (e.g., `8080`)
3. Click "Connect"

The app will automatically append `/v1` to construct the full Weaviate API URL.

**Note:** Your Weaviate instance must have CORS enabled to allow connections from the browser. Add the following to your Weaviate configuration:

```yaml
ORIGIN: '*'  # or specify your dashboard URL
```

### Default Connection

The app remembers your last connection details in localStorage. The default is set to:
- Host: `172.188.121.127`
- Port: `8080`

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## CORS Configuration

If you encounter CORS errors, ensure your Weaviate instance is configured to allow browser connections:

### Docker Compose Example:
```yaml
services:
  weaviate:
    environment:
      ORIGIN: '*'
      # ... other config
```

### Kubernetes Example:
```yaml
env:
  - name: ORIGIN
    value: '*'
```

## Tech Stack

- React 18
- TypeScript
- Vite
- TanStack Query (React Query)
- shadcn/ui
- Tailwind CSS
- Lucide Icons

## Project Structure

```
src/
├── components/          # UI components
│   ├── ui/             # shadcn/ui components
│   ├── ConnectionForm.tsx
│   ├── CollectionsList.tsx
│   ├── ObjectsViewer.tsx
│   └── ...
├── pages/              # Page components
│   └── Index.tsx       # Main dashboard page
└── lib/                # Utilities
```

## License

MIT
