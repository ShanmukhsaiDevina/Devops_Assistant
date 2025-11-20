# ChatOps Bot - DevOps Assistant

A polished, student-budget web app that provides a UI for a DevOps ChatOps assistant. Analyze failing GitHub Actions runs with AI-powered explanations and rule-based fallback detection.

![ChatOps Bot](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4.1-blue)

## ✨ Features

- 📊 **Dashboard Overview** - Quick glance at recent failures and latest analysis
- 🔍 **Run Analysis** - Fetch and analyze GitHub Actions logs with intelligent pattern detection
- 🤖 **Smart Explanations** - Rule-based detection for common errors + AI fallback for complex cases
- 📝 **Actionable Fixes** - Get bulleted lists of suggested solutions
- ⚙️ **Easy Configuration** - Simple settings panel for GitHub integration
- 🎭 **Demo Mode** - Fully functional with mock data (no GitHub token required)
- 🌙 **Beautiful UI** - Dark theme optimized for developers with shadcn/ui components

## 🚀 First Run in 5 Minutes

### Prerequisites
- Node.js 18+ and npm
- (Optional) GitHub Personal Access Token for live data

### Quick Start

1. **Clone and install dependencies**
```bash
npm install
```

2. **Start the development server**
```bash
npm run dev
```

3. **Open your browser**
Navigate to the URL shown in the terminal (typically `http://localhost:5173`)

4. **Demo mode is ready!**
The app works immediately with realistic mock data. No configuration needed.

### Connect to GitHub (Optional)

1. Create a Personal Access Token:
   - Go to https://github.com/settings/tokens/new
   - Select `repo` scope (or `actions:read` for read-only)
   - Generate and copy the token

2. In the app:
   - Click **Settings** in the navigation
   - Enter your GitHub username/org in **Repository Owner**
   - Enter your repository name in **Repository Name**
   - Paste your token in **GitHub Personal Access Token**
   - Turn off **Use Mock Data**
   - Click **Save Settings** then **Test Connection**

3. Return to **Dashboard** to see your real GitHub Actions runs!

## 🎯 How to Use

### Analyze a Failed Run

**Method 1: From Dashboard**
1. View recent failures in the "Recent Failures" card
2. Click **Explain** on any run
3. See the analysis appear in "Latest Analysis" section below

**Method 2: Quick Actions**
1. Find a run ID from GitHub Actions (or use a mock ID like `7891234567`)
2. Enter it in the "Quick Actions" card
3. Click **Fetch & Explain**

**Method 3: From Runs List**
1. Navigate to **Runs** tab
2. Search/filter runs as needed
3. Click on a run to open detailed view
4. Click **Explain** in the logs tab
5. Switch to **Explanation** tab to see results

### Understanding Results

Each explanation includes:
- **Title**: Quick description of the error type
- **Explanation**: What went wrong and why
- **Suggested Fixes**: Bulleted list of actionable solutions
- **Backend Badge**: Shows if detected by rules or AI
- **Pattern**: The specific pattern detected (for rule-based)

### Download Logs

In the run detail view:
1. Go to the **Logs** tab
2. Click **Download** button
3. Logs are saved as `run-{id}-logs.txt`

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 4 + shadcn/ui v4
- **Icons**: Phosphor Icons
- **State**: React hooks + localStorage persistence
- **Notifications**: Sonner

### Key Components

```
src/
├── components/
│   ├── Dashboard.tsx          # Main dashboard view
│   ├── RunsList.tsx           # Searchable runs table
│   ├── RunDetail.tsx          # Detailed run view with tabs
│   ├── Settings.tsx           # Configuration panel
│   ├── StatusBadge.tsx        # Status indicator component
│   ├── BackendBadge.tsx       # Analysis backend indicator
│   ├── CodeBlock.tsx          # Log viewer with copy
│   ├── ExplanationCard.tsx    # Results display
│   └── ui/                    # shadcn components (40+)
├── lib/
│   ├── api.ts                 # GitHub API client
│   ├── log-analyzer.ts        # Rule-based + AI detection
│   ├── mock-data.ts           # Demo mode data
│   ├── types.ts               # TypeScript definitions
│   └── utils.ts               # Utility functions
└── App.tsx                    # Main app with routing
```

### Rule-Based Detection

The log analyzer includes patterns for:
- Python errors (ModuleNotFoundError, ImportError, etc.)
- npm/Node.js failures (ELIFECYCLE, installation errors)
- TypeScript compilation errors
- Permission denied / EACCES
- Git authentication failures
- Test failures
- Syntax errors
- Disk space issues
- Git pathspec errors
- Generic exit code failures

### AI Fallback

When no rule matches, the AI stub provides:
- Generic but helpful troubleshooting steps
- Encouragement to review logs manually
- Common debugging approaches

## 🎨 Design Philosophy

- **Developer-Focused**: Information-dense but scannable interface
- **Professional**: Clean, modern design that feels like a premium tool
- **Efficient**: Quick access to common tasks, minimal clicks
- **Accessible**: Keyboard navigation, semantic HTML, WCAG AA contrast
- **Responsive**: Works on mobile, tablet, and desktop

### Color Palette (Dark Mode)
- **Background**: Deep blue-black (oklch(0.15 0.01 250))
- **Primary**: Deep blue (oklch(0.45 0.12 250))
- **Accent**: Cyan (oklch(0.65 0.15 200))
- **Success**: Green (oklch(0.6 0.15 145))
- **Destructive**: Red (oklch(0.55 0.22 25))

### Typography
- **UI Text**: Inter (400, 500, 600, 700)
- **Code/Logs**: JetBrains Mono (400, 500)

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🔒 Privacy & Security

- **No Backend**: All processing happens in your browser
- **Local Storage**: Settings stored locally (not sent anywhere)
- **GitHub Token**: Stored in browser localStorage only
- **API Calls**: Direct to GitHub API (no proxy/logging)
- **Mock Mode**: Fully offline capable

## 💡 Tips & Tricks

1. **Quick Pattern Test**: Use the mock run IDs to see different error patterns:
   - `7891234567`: Python ModuleNotFoundError
   - `7891234566`: npm build failure
   - `7891234565`: TypeScript errors
   - `7891234564`: Permission denied
   - `7891234563`: Test failure

2. **Search Runs**: Use the search box in Runs view to filter by name, branch, or number

3. **Keyboard Shortcuts**: Tab through the interface, Enter to submit forms

4. **Copy Logs**: Use the Copy button in code blocks for quick sharing

5. **Responsive Design**: Works great on tablets for on-the-go debugging

## 🐛 Troubleshooting

### "Failed to load runs"
- Check your GitHub token has correct permissions
- Verify owner/repo names are correct
- Ensure repository has Actions enabled
- Check GitHub API status page

### "Connection failed"
- Token may be expired - generate a new one
- Repository might be private - ensure token has `repo` scope
- Check for typos in owner/repo names

### "Rate limit exceeded"
- GitHub API has rate limits (5,000/hour authenticated, 60/hour anonymous)
- Wait for the reset time shown in error message
- Switch to mock mode temporarily

## 🤝 Contributing

This is a demo/student project. Feel free to:
- Fork and modify for your needs
- Use as a learning resource
- Extend with additional features
- Share feedback and suggestions

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [shadcn/ui](https://ui.shadcn.com/) components
- Icons by [Phosphor Icons](https://phosphoricons.com/)
- Powered by [GitHub Actions API](https://docs.github.com/en/rest/actions)

---

**Built for students, by students. Keep DevOps simple.** 🚀
