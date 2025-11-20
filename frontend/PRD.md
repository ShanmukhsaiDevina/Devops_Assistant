# Planning Guide

A DevOps ChatOps assistant that analyzes failing GitHub Actions runs and provides AI-powered explanations and fixes to help developers quickly diagnose and resolve build failures.

**Experience Qualities**:
1. **Efficient** - Developers should quickly identify failure causes without reading hundreds of log lines
2. **Intelligent** - Smart pattern detection and AI analysis provide actionable insights, not generic errors
3. **Professional** - Clean, developer-focused interface that feels like a premium DevOps tool

**Complexity Level**: Light Application (multiple features with basic state)
  - Fetches GitHub Actions data, analyzes logs with rule-based + AI logic, persists user preferences, and presents insights in an organized dashboard

## Essential Features

### GitHub Actions Run Viewer
- **Functionality**: Display recent failed GitHub Actions runs with key metadata
- **Purpose**: Quick overview of build health and recent failures
- **Trigger**: App load or manual refresh
- **Progression**: Load app → Fetch runs from GitHub API → Display table with status/time/links → Click row for details
- **Success criteria**: Table shows run ID, name, status, timestamp, and links to GitHub; loads within 2s with skeleton states

### Log Analysis & Explanation
- **Functionality**: Fetch run logs, extract tail, analyze with rules + AI, show fixes with copy commands
- **Purpose**: Transform cryptic CI logs into actionable debugging steps with one-click command copying
- **Trigger**: Click "Explain" on a failed run or upload custom logs
- **Progression**: Select run → Fetch logs → Extract last 300 lines → Analyze patterns → Show title/explanation/fixes with backend badge and confidence indicator → Copy individual commands
- **Success criteria**: Detects common patterns (Python errors, npm failures, permission issues); AI fallback for complex cases; displays bulleted fixes with copy buttons for executable commands; shows confidence badge for generic AI detections

### Manual Log Upload
- **Functionality**: Upload GitHub Actions logs.zip file for offline analysis
- **Purpose**: Analyze logs without API access or for archived runs
- **Trigger**: Navigate to Upload tab in Run Detail view
- **Progression**: Drop/select logs.zip → Extract in browser → Combine 3 largest files → Take last 300 lines → Run explain flow → Display "Using uploaded logs" badge
- **Success criteria**: Accepts .zip files, extracts successfully, analyzes same as live logs, shows clear indicator of upload mode, allows reset to live run

### Run Comparison
- **Functionality**: Compare two failed runs side-by-side with diff view and dual explanations
- **Purpose**: Identify what changed between runs to pinpoint regression causes
- **Trigger**: Select two runs with checkboxes and click "Compare"
- **Progression**: Check run A → Check run B → Click Compare → Load both logs → Show side-by-side tails (scroll-synced) → Display line-level diff → Allow independent explain for each run
- **Success criteria**: Scroll synchronization works smoothly; diff highlights additions/removals; both runs can be analyzed independently; GitHub links accessible

### Advanced Run Filtering
- **Functionality**: Filter runs by workflow, branch, time range with debounced search
- **Purpose**: Quickly find specific runs in large lists
- **Trigger**: Interact with filter controls on Runs page
- **Progression**: Select workflow → Select branch → Choose time range (24h/7d/All) → Type search query → See filtered results update in real-time
- **Success criteria**: All filters combine with AND logic; search debounces at 250ms; dropdowns populate from visible runs; clear indication when no results match filters

### Settings & Configuration
- **Functionality**: Configure API base URL and toggle between mock/live data modes
- **Purpose**: Switch between demo mode and live API backend
- **Trigger**: Navigate to settings page
- **Progression**: Open settings → Toggle mock data mode → Enter API base URL → Test connection → Save to localStorage → Apply to all API calls
- **Success criteria**: Settings persist across sessions; test button validates API health endpoint; clear indication that GitHub fields are optional/informational

### Mock Data Mode
- **Functionality**: Fully functional UI without backend/API connection
- **Purpose**: Demo the app instantly without API setup
- **Trigger**: `useMockData === true` OR `apiBaseUrl` is empty
- **Progression**: Load app → Show sample failed runs → Allow explain clicks → Return realistic mock responses
- **Success criteria**: Entire app works with realistic data; no demo banner shown (clean UI in all modes)

### Live API Mode
- **Functionality**: Fetch real data from backend API
- **Purpose**: Connect to actual GitHub Actions workflow run data
- **Trigger**: `useMockData === false` AND `apiBaseUrl` is non-empty
- **Progression**: Load app → Fetch runs from `${apiBaseUrl}/runs` → Fetch logs from `${apiBaseUrl}/runs/${runId}/logs` → POST to `${apiBaseUrl}/explain` → Display real results
- **Success criteria**: API calls work correctly; no fallback to mock data on errors; clear error messages when API fails

## Edge Case Handling
- **Empty States** - Show helpful "No failures found" message with illustration when repo is healthy
- **Invalid API Configuration** - Clear error message when API calls fail; prompt to check settings
- **Network Failures** - Show error toast with retry option; no automatic fallback to mock data
- **Huge Logs** - Truncate to last 300 lines with file size indicator; download full logs option
- **No Pattern Match** - Graceful fallback to AI stub with generic but helpful suggestions; show "Low Confidence" badge
- **Invalid Zip Files** - Clear error message when uploaded file is not a .zip or fails to parse
- **Multi-Select Limit** - Prevent selecting more than 2 runs for comparison with toast message
- **Empty Filter Results** - Show "No runs found - try adjusting filters" when all runs filtered out
- **API Errors** - Display clear error messages; no silent fallback to mock data

## Design Direction
The design should feel professional, technical, and trustworthy - like a tool built by senior DevOps engineers for developers. Interface should be information-dense but scannable, with monospace fonts for logs and clear visual hierarchy for status indicators. Modern and minimal, favoring clarity over decoration.

## Color Selection
Triadic color scheme (DevOps theme: blue for neutral, red for failures, green for success) with dark mode optimized for long reading sessions.

- **Primary Color**: Deep Blue (oklch(0.45 0.12 250)) - Communicates stability and technical professionalism
- **Secondary Colors**: Slate Gray (oklch(0.35 0.02 250)) for secondary actions; Charcoal (oklch(0.25 0.01 250)) for cards
- **Accent Color**: Cyan (oklch(0.65 0.15 200)) - Highlights important actions and status indicators
- **Foreground/Background Pairings**:
  - Background (Dark: oklch(0.15 0.01 250)): White text (oklch(0.98 0 0)) - Ratio 13.2:1 ✓
  - Card (oklch(0.2 0.015 250)): White text (oklch(0.98 0 0)) - Ratio 11.8:1 ✓
  - Primary (oklch(0.45 0.12 250)): White text (oklch(0.98 0 0)) - Ratio 5.2:1 ✓
  - Secondary (oklch(0.35 0.02 250)): White text (oklch(0.98 0 0)) - Ratio 7.1:1 ✓
  - Accent (oklch(0.65 0.15 200)): Dark text (oklch(0.15 0.01 250)) - Ratio 7.9:1 ✓
  - Destructive (Red: oklch(0.55 0.22 25)): White text (oklch(0.98 0 0)) - Ratio 4.9:1 ✓
  - Success (Green: oklch(0.6 0.15 145)): White text (oklch(0.98 0 0)) - Ratio 6.1:1 ✓

## Font Selection
Typefaces should be highly legible for code and technical content, with clear distinction between UI text and code blocks.

- **Typographic Hierarchy**:
  - H1 (Page Titles): Inter Bold / 32px / -0.02em letter spacing / 1.2 line height
  - H2 (Section Headers): Inter SemiBold / 24px / -0.01em / 1.3
  - H3 (Card Titles): Inter Medium / 18px / normal / 1.4
  - Body (General Text): Inter Regular / 14px / normal / 1.5
  - Code/Logs: JetBrains Mono Regular / 13px / normal / 1.6 (monospace for logs)
  - Labels: Inter Medium / 12px / 0.01em / 1.4
  - Captions: Inter Regular / 12px / normal / 1.4

## Animations
Subtle, performance-conscious animations that guide attention during state changes without slowing down the developer workflow.

- **Purposeful Meaning**: Quick micro-interactions reinforce actions (button press feedback, toast slides); skeleton loaders pulse to indicate loading
- **Hierarchy of Movement**: Status badge transitions (failed → explained) use color morphing; table row hover lifts slightly to indicate clickability; explain panel slides up with results

## Component Selection
- **Components**:
  - Cards: For dashboard sections (Recent Failures, Latest Explanation, Quick Actions)
  - Table: Sortable, searchable runs table with custom status badges and multi-select checkboxes
  - Dialog: For detailed log view, explanation results, and run comparison
  - Badge: Status indicators (failure, success, running), backend tags (rule-based, ai), confidence warnings, and upload indicators
  - Button: Primary (Explain, Fetch, Compare), Secondary (Download, Test API, Copy Command), Ghost (table actions)
  - Input: Search filter, Run ID entry, settings form fields
  - Select: Workflow and branch filter dropdowns
  - Checkbox: Run selection for comparison
  - Tabs: Switch between Logs / Upload / Explanation / Metadata on detail view; Side-by-side / Diff / Explanations on compare view
  - Skeleton: Loading states for table rows and log panels
  - Toaster (Sonner): Success/error/warning notifications for API calls, rate limits, and user actions
  - ScrollArea: Log viewer with copy-to-clipboard functionality and scroll synchronization
  - Separator: Visual breaks between dashboard sections
  - Segmented Control: Time range filter (24h/7d/All)
  - Dropzone: File upload area for logs.zip files

- **Customizations**:
  - Custom StatusBadge component with color coding (red=failed, yellow=in_progress, green=success)
  - Custom CodeBlock component with syntax highlighting hints and copy button
  - Custom ExplanationCard with backend badges, confidence indicators, and per-fix copy command buttons
  - Custom MetricCard for quick stats (Total Failures, Avg Time to Fix)
  - Custom BackendBadge showing "rule-based" or "ai" analysis source
  - Custom ConfidenceBadge for low-confidence AI detections
  - Custom CopyCommandButton for executable fix commands
  - Custom UploadPanel with drag-and-drop zone for logs.zip
  - Custom CompareRuns dialog with side-by-side views, diff highlighting, and dual explanations
  - Custom segmented control for time range selection

- **States**:
  - Buttons: Default → Hover (slight lift + brightness) → Active (scale 0.98) → Disabled (opacity 0.5)
  - Table Rows: Default → Hover (background accent + border highlight) → Selected (border primary)
  - Inputs: Empty → Focus (ring accent) → Filled → Error (ring destructive + error text)
  - Status Badges: Pulsing animation for "in_progress", static for completed states

- **Icon Selection**:
  - GitBranch: Repository/branch indicators, rule-based analysis
  - XCircle: Failed status
  - CheckCircle: Success status
  - Clock: Pending/running status
  - Sparkle: AI-powered features
  - Download: Download logs action
  - Copy: Copy to clipboard
  - Settings: Settings page navigation
  - RefreshCw: Retry/refresh actions
  - AlertCircle: Warnings and errors
  - Terminal: Code/log sections
  - Upload: File upload areas
  - GitDiff: Compare runs feature
  - Warning: Low confidence indicators
  - ArrowSquareOut: External links to GitHub

- **Spacing**:
  - Container padding: p-6 (24px)
  - Card padding: p-4 (16px)
  - Card gaps: gap-6 (24px) for major sections, gap-4 (16px) for related items
  - Button padding: px-4 py-2 (16px horizontal, 8px vertical)
  - Table cell padding: px-4 py-3
  - Section margins: mb-8 (32px) between major sections

- **Mobile**:
  - Dashboard: Single column stack on mobile (<768px), 2-column grid on tablet, 3-column on desktop
  - Table: Horizontal scroll with sticky first column on mobile; full table on desktop
  - Detail View: Stacked tabs on mobile, side-by-side panels on desktop (>1024px)
  - Navigation: Collapsible sidebar on mobile with hamburger menu, persistent on desktop
  - Font scaling: Base 14px on desktop, 16px on mobile for better readability
  - Touch targets: Minimum 44px height for all interactive elements on mobile
