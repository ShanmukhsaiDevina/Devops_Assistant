import type { GitHubRun, LogData, ExplanationResult } from './types'

export const MOCK_RUNS: GitHubRun[] = [
  {
    id: 7891234567,
    name: 'CI/CD Pipeline',
    status: 'completed',
    conclusion: 'failure',
    html_url: 'https://github.com/example/repo/actions/runs/7891234567',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    run_number: 342,
    head_branch: 'main'
  },
  {
    id: 7891234566,
    name: 'Tests',
    status: 'completed',
    conclusion: 'failure',
    html_url: 'https://github.com/example/repo/actions/runs/7891234566',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    run_number: 341,
    head_branch: 'feature/new-auth'
  },
  {
    id: 7891234565,
    name: 'Build and Deploy',
    status: 'completed',
    conclusion: 'failure',
    html_url: 'https://github.com/example/repo/actions/runs/7891234565',
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    run_number: 340,
    head_branch: 'develop'
  },
  {
    id: 7891234564,
    name: 'Linting',
    status: 'completed',
    conclusion: 'failure',
    html_url: 'https://github.com/example/repo/actions/runs/7891234564',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    run_number: 339,
    head_branch: 'main'
  },
  {
    id: 7891234563,
    name: 'Security Scan',
    status: 'completed',
    conclusion: 'failure',
    html_url: 'https://github.com/example/repo/actions/runs/7891234563',
    created_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    run_number: 338,
    head_branch: 'main'
  }
]

const SAMPLE_LOG_PYTHON = `2024-01-15T10:23:45.123Z ##[group]Run pytest
2024-01-15T10:23:45.234Z shell: /usr/bin/bash -e {0}
2024-01-15T10:23:45.345Z ##[endgroup]
2024-01-15T10:23:46.456Z ============================= test session starts ==============================
2024-01-15T10:23:46.567Z platform linux -- Python 3.11.5, pytest-7.4.3, pluggy-1.3.0
2024-01-15T10:23:46.678Z rootdir: /home/runner/work/project
2024-01-15T10:23:46.789Z plugins: cov-4.1.0, asyncio-0.21.1
2024-01-15T10:23:46.890Z collected 45 items
2024-01-15T10:23:47.001Z 
2024-01-15T10:23:47.112Z tests/test_auth.py .....                                              [ 11%]
2024-01-15T10:23:47.223Z tests/test_models.py ........                                         [ 28%]
2024-01-15T10:23:47.334Z tests/test_api.py ....F                                               [ 39%]
2024-01-15T10:23:47.445Z 
2024-01-15T10:23:47.556Z =================================== FAILURES ===================================
2024-01-15T10:23:47.667Z _______________________________ test_user_creation _____________________________
2024-01-15T10:23:47.778Z 
2024-01-15T10:23:47.889Z     def test_user_creation():
2024-01-15T10:23:48.001Z         db = get_test_db()
2024-01-15T10:23:48.112Z >       from app.services import UserService
2024-01-15T10:23:48.223Z E       ModuleNotFoundError: No module named 'pydantic_settings'
2024-01-15T10:23:48.334Z 
2024-01-15T10:23:48.445Z tests/test_api.py:12: ModuleNotFoundError
2024-01-15T10:23:48.556Z =========================== short test summary info ============================
2024-01-15T10:23:48.667Z FAILED tests/test_api.py::test_user_creation - ModuleNotFoundError: No module named 'pydantic_settings'
2024-01-15T10:23:48.778Z ========================= 1 failed, 20 passed in 2.45s =========================
2024-01-15T10:23:48.889Z Error: Process completed with exit code 1.`

const SAMPLE_LOG_NPM = `2024-01-15T14:32:11.123Z Run npm ci
2024-01-15T14:32:11.234Z npm WARN deprecated stable@0.1.8: Modern JS already guarantees Array#sort() is a stable sort
2024-01-15T14:32:11.345Z npm WARN deprecated glob@7.2.3: Glob versions prior to v9 are no longer supported
2024-01-15T14:32:15.456Z 
2024-01-15T14:32:15.567Z added 1234 packages, and audited 1235 packages in 4s
2024-01-15T14:32:15.678Z 
2024-01-15T14:32:15.789Z 234 packages are looking for funding
2024-01-15T14:32:15.890Z   run \`npm fund\` for details
2024-01-15T14:32:15.901Z 
2024-01-15T14:32:15.912Z 3 vulnerabilities (1 moderate, 2 high)
2024-01-15T14:32:15.923Z 
2024-01-15T14:32:15.934Z To address all issues, run:
2024-01-15T14:32:15.945Z   npm audit fix
2024-01-15T14:32:16.001Z 
2024-01-15T14:32:16.112Z Run npm run build
2024-01-15T14:32:16.223Z 
2024-01-15T14:32:16.334Z > project@1.0.0 build
2024-01-15T14:32:16.445Z > vite build
2024-01-15T14:32:16.556Z 
2024-01-15T14:32:17.667Z vite v5.0.10 building for production...
2024-01-15T14:32:19.778Z transforming...
2024-01-15T14:32:22.889Z ✓ 342 modules transformed.
2024-01-15T14:32:22.901Z rendering chunks...
2024-01-15T14:32:23.012Z computing gzip size...
2024-01-15T14:32:23.123Z npm ERR! code ELIFECYCLE
2024-01-15T14:32:23.234Z npm ERR! errno 1
2024-01-15T14:32:23.345Z npm ERR! project@1.0.0 build: \`vite build\`
2024-01-15T14:32:23.456Z npm ERR! Exit status 1
2024-01-15T14:32:23.567Z npm ERR! 
2024-01-15T14:32:23.678Z npm ERR! Failed at the project@1.0.0 build script.
2024-01-15T14:32:23.789Z npm ERR! This is probably not a problem with npm. There is likely additional logging output above.
2024-01-15T14:32:23.890Z 
2024-01-15T14:32:23.901Z Error: Process completed with exit code 1.`

const SAMPLE_LOG_TYPESCRIPT = `2024-01-15T09:15:22.123Z Run npm run type-check
2024-01-15T09:15:22.234Z 
2024-01-15T09:15:22.345Z > project@1.0.0 type-check
2024-01-15T09:15:22.456Z > tsc --noEmit
2024-01-15T09:15:22.567Z 
2024-01-15T09:15:25.678Z src/components/Dashboard.tsx:45:7 - error TS2322: Type 'string | undefined' is not assignable to type 'string'.
2024-01-15T09:15:25.789Z   Type 'undefined' is not assignable to type 'string'.
2024-01-15T09:15:25.890Z 
2024-01-15T09:15:25.901Z 45       const userId: string = user.id
2024-01-15T09:15:25.912Z          ~~~~~~
2024-01-15T09:15:25.923Z 
2024-01-15T09:15:25.934Z src/lib/api.ts:23:12 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.
2024-01-15T09:15:25.945Z 
2024-01-15T09:15:25.956Z 23           fetch(buildUrl(runId))
2024-01-15T09:15:25.967Z               ~~~~~~~~~
2024-01-15T09:15:25.978Z 
2024-01-15T09:15:25.989Z 
2024-01-15T09:15:26.001Z Found 2 errors in 2 files.
2024-01-15T09:15:26.012Z 
2024-01-15T09:15:26.023Z Errors  Files
2024-01-15T09:15:26.034Z      1  src/components/Dashboard.tsx:45
2024-01-15T09:15:26.045Z      1  src/lib/api.ts:23
2024-01-15T09:15:26.056Z Error: Process completed with exit code 2.`

const SAMPLE_LOG_PERMISSION = `2024-01-15T11:45:33.123Z Run ./scripts/deploy.sh
2024-01-15T11:45:33.234Z shell: /usr/bin/bash -e {0}
2024-01-15T11:45:33.345Z 
2024-01-15T11:45:33.456Z Starting deployment process...
2024-01-15T11:45:33.567Z Checking prerequisites...
2024-01-15T11:45:33.678Z /home/runner/work/_temp/a1b2c3d4.sh: line 5: ./scripts/deploy.sh: Permission denied
2024-01-15T11:45:33.789Z Error: Process completed with exit code 126.`

const SAMPLE_LOG_GENERIC = `2024-01-15T16:20:15.123Z Run npm test
2024-01-15T16:20:15.234Z 
2024-01-15T16:20:15.345Z > project@1.0.0 test
2024-01-15T16:20:15.456Z > jest --coverage
2024-01-15T16:20:15.567Z 
2024-01-15T16:20:18.678Z FAIL src/components/UserCard.test.tsx
2024-01-15T16:20:18.789Z   UserCard Component
2024-01-15T16:20:18.890Z     ✓ renders user name (45ms)
2024-01-15T16:20:18.901Z     ✓ renders user email (23ms)
2024-01-15T16:20:18.912Z     ✕ handles missing avatar gracefully (78ms)
2024-01-15T16:20:18.923Z 
2024-01-15T16:20:18.934Z   ● UserCard Component › handles missing avatar gracefully
2024-01-15T16:20:18.945Z 
2024-01-15T16:20:18.956Z     expect(element).toBeInTheDocument()
2024-01-15T16:20:18.967Z 
2024-01-15T16:20:18.978Z     Expected element to be present, but it was not found.
2024-01-15T16:20:18.989Z 
2024-01-15T16:20:19.001Z       52 |     const avatar = screen.queryByRole('img')
2024-01-15T16:20:19.012Z       53 |     const fallback = screen.getByTestId('avatar-fallback')
2024-01-15T16:20:19.023Z     > 54 |     expect(fallback).toBeInTheDocument()
2024-01-15T16:20:19.034Z          |                      ^
2024-01-15T16:20:19.045Z       55 |   })
2024-01-15T16:20:19.056Z 
2024-01-15T16:20:19.067Z Test Suites: 1 failed, 12 passed, 13 total
2024-01-15T16:20:19.078Z Tests:       1 failed, 87 passed, 88 total
2024-01-15T16:20:19.089Z Error: Process completed with exit code 1.`

export const MOCK_LOGS: Record<number, LogData> = {
  7891234567: {
    tail: SAMPLE_LOG_PYTHON,
    fullSizeBytes: 45678,
    runId: 7891234567
  },
  7891234566: {
    tail: SAMPLE_LOG_NPM,
    fullSizeBytes: 32145,
    runId: 7891234566
  },
  7891234565: {
    tail: SAMPLE_LOG_TYPESCRIPT,
    fullSizeBytes: 28934,
    runId: 7891234565
  },
  7891234564: {
    tail: SAMPLE_LOG_PERMISSION,
    fullSizeBytes: 12456,
    runId: 7891234564
  },
  7891234563: {
    tail: SAMPLE_LOG_GENERIC,
    fullSizeBytes: 38721,
    runId: 7891234563
  }
}

export const MOCK_EXPLANATION: ExplanationResult = {
  title: 'Python Module Not Found',
  explanation: 'A required Python module is missing from your environment. This typically happens when dependencies are not installed or the virtual environment is not activated.',
  fixes: [
    'Add the missing module to requirements.txt or pyproject.toml',
    'Run `pip install <module-name>` or `pip install -r requirements.txt`',
    'Ensure your CI pipeline has a step to install dependencies',
    'Check if the module name is spelled correctly'
  ],
  backend: 'rule-based',
  pattern: 'ModuleNotFoundError'
}
