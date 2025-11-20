import type { ExplanationResult } from './types'

interface Pattern {
  regex: RegExp
  title: string
  explanation: string
  fixes: string[]
  pattern: string
}

const LOG_PATTERNS: Pattern[] = [
  {
    regex: /ModuleNotFoundError: No module named ['"]([^'"]+)['"]/i,
    title: 'Python Module Not Found',
    explanation: 'A required Python module is missing from your environment. This typically happens when dependencies are not installed or the virtual environment is not activated.',
    fixes: [
      'Add the missing module to requirements.txt or pyproject.toml',
      'Run `pip install <module-name>` or `pip install -r requirements.txt`',
      'Ensure your CI pipeline has a step to install dependencies',
      'Check if the module name is spelled correctly'
    ],
    pattern: 'ModuleNotFoundError'
  },
  {
    regex: /npm ERR!.*code (E[A-Z]+)/i,
    title: 'npm Installation Error',
    explanation: 'npm encountered an error while installing dependencies. This could be due to network issues, package conflicts, or missing permissions.',
    fixes: [
      'Clear npm cache with `npm cache clean --force`',
      'Delete node_modules and package-lock.json, then run `npm install`',
      'Check for conflicting peer dependencies in package.json',
      'Ensure npm registry is accessible from your CI environment',
      'Try using `npm ci` instead of `npm install` for cleaner installs'
    ],
    pattern: 'npm ERR!'
  },
  {
    regex: /error TS\d+:/i,
    title: 'TypeScript Compilation Error',
    explanation: 'TypeScript found type errors in your code. These must be fixed before the build can succeed.',
    fixes: [
      'Review the specific TypeScript error messages in the logs',
      'Run `tsc --noEmit` locally to see all type errors',
      'Fix type mismatches or add proper type annotations',
      'Consider using `@ts-expect-error` with a comment for edge cases',
      'Update @types/* packages if using third-party libraries'
    ],
    pattern: 'TypeScript Error'
  },
  {
    regex: /permission denied|EACCES/i,
    title: 'Permission Denied',
    explanation: 'The process does not have sufficient permissions to access a file or directory.',
    fixes: [
      'Check file permissions in your repository',
      'Use `chmod +x` to make scripts executable',
      'Ensure CI runner has appropriate permissions',
      'Avoid writing to restricted directories',
      'Use sudo sparingly and only when necessary'
    ],
    pattern: 'Permission Error'
  },
  {
    regex: /fatal: .*Authentication failed/i,
    title: 'Git Authentication Failed',
    explanation: 'Git could not authenticate with the remote repository. This is usually a credential or token issue.',
    fixes: [
      'Verify GITHUB_TOKEN is set correctly in CI secrets',
      'Check if the token has the required scopes/permissions',
      'Ensure the repository URL uses HTTPS with token authentication',
      'Regenerate the token if it has expired',
      'Use actions/checkout with proper token configuration'
    ],
    pattern: 'Git Auth Error'
  },
  {
    regex: /Error: Process completed with exit code (\d+)/i,
    title: 'Command Failed with Exit Code',
    explanation: 'A command in your workflow exited with a non-zero status, indicating failure.',
    fixes: [
      'Check the command output above the exit code for specific errors',
      'Verify all required environment variables are set',
      'Test the failing command locally to reproduce the issue',
      'Add error handling or validation before the failing step',
      'Review recent changes that might have introduced the failure'
    ],
    pattern: 'Exit Code Error'
  },
  {
    regex: /ImportError: cannot import name ['"]([^'"]+)['"] from ['"]([^'"]+)['"]/i,
    title: 'Python Import Error',
    explanation: 'Python cannot import a specific name from a module. This could be due to circular imports, missing code, or API changes.',
    fixes: [
      'Verify the imported name exists in the source module',
      'Check for circular import dependencies',
      'Ensure the module is in the Python path',
      'Update import statements if the API has changed',
      'Review recent refactoring that may have moved or renamed the import'
    ],
    pattern: 'ImportError'
  },
  {
    regex: /FAIL.*test.*|AssertionError|Test.*failed/i,
    title: 'Test Failure',
    explanation: 'One or more tests failed during execution. The assertions did not match expected values.',
    fixes: [
      'Review the failing test output for assertion details',
      'Run tests locally to debug: `npm test` or `pytest`',
      'Check if recent code changes broke existing functionality',
      'Update test expectations if behavior intentionally changed',
      'Add debugging output to understand the actual vs expected values'
    ],
    pattern: 'Test Failure'
  },
  {
    regex: /SyntaxError:|unexpected token|parse error/i,
    title: 'Syntax Error',
    explanation: 'The code has a syntax error that prevents it from being parsed correctly.',
    fixes: [
      'Review the line number mentioned in the error',
      'Check for missing brackets, quotes, or semicolons',
      'Run a linter locally: `eslint` or `flake8`',
      'Ensure file encoding is UTF-8',
      'Check for unsupported language features in your target environment'
    ],
    pattern: 'Syntax Error'
  },
  {
    regex: /Error: ENOSPC|no space left on device/i,
    title: 'Disk Space Exhausted',
    explanation: 'The CI runner has run out of disk space during the build.',
    fixes: [
      'Clean up build artifacts and caches in previous steps',
      'Use `actions/cache` to manage dependencies efficiently',
      'Remove unnecessary files before heavy operations',
      'Increase runner disk space if using self-hosted runners',
      'Optimize Docker layers if building containers'
    ],
    pattern: 'Disk Space Error'
  },
  {
    regex: /error: pathspec .* did not match any file/i,
    title: 'Git Pathspec Error',
    explanation: 'Git could not find files matching the specified path or pattern.',
    fixes: [
      'Verify the file path or pattern exists in the repository',
      'Check if files were deleted or moved in recent commits',
      'Ensure correct branch is checked out',
      'Use `git ls-files` to list available files',
      'Check for case-sensitivity issues in file names'
    ],
    pattern: 'Git Pathspec Error'
  }
]

export function analyzeLogWithRules(logContent: string): ExplanationResult | null {
  for (const pattern of LOG_PATTERNS) {
    const match = logContent.match(pattern.regex)
    if (match) {
      return {
        title: pattern.title,
        explanation: pattern.explanation,
        fixes: pattern.fixes,
        backend: 'rule-based',
        pattern: pattern.pattern
      }
    }
  }
  return null
}

export function analyzeLogWithAI(logContent: string): ExplanationResult {
  const hasError = /error|fail|exception/i.test(logContent)
  const hasWarning = /warn|warning/i.test(logContent)
  
  if (!hasError && !hasWarning) {
    return {
      title: 'Build Completed with Warnings',
      explanation: 'The build process completed but may have encountered minor issues or warnings that should be reviewed.',
      fixes: [
        'Review the full logs for any warning messages',
        'Check if all expected outputs were generated',
        'Verify the build artifacts are correct',
        'Consider adding stricter error checking in your workflow'
      ],
      backend: 'ai-stub'
    }
  }

  return {
    title: 'Auto-detect: Generic Build Failure',
    explanation: 'The build failed but no specific pattern was detected. This could be a unique error or a combination of issues. Review the logs carefully for context clues.',
    fixes: [
      'Search the logs for ERROR or FAIL keywords to locate the problem',
      'Compare with the last successful build to identify changes',
      'Check environment variables and secrets configuration',
      'Try running the workflow locally if possible',
      'Review recent commits for introduced bugs',
      'Check GitHub Actions status page for platform issues'
    ],
    backend: 'ai-stub'
  }
}

export function explainLog(logContent: string): ExplanationResult {
  const ruleBasedResult = analyzeLogWithRules(logContent)
  if (ruleBasedResult) {
    return ruleBasedResult
  }
  
  return analyzeLogWithAI(logContent)
}
