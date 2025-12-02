# DevOps Assistant – AI‑Driven CI/CD Failure Explanation Platform

## Overview
DevOps Assistant is a full‑stack web application designed to retrieve GitHub Actions workflow failures and generate clear, AI‑powered explanations for developers.  
The system automates the process of fetching CI/CD logs, preprocessing them, and providing developer‑friendly summaries that make debugging significantly faster and easier.

Originally started as a ChatOps bot using Opsdroid, the project evolved into a full web application to provide better usability, visual workflow navigation, and a more intuitive debugging experience.

---

## Key Features
- **AI‑Generated Explanations**  
  Uses Claude 3.5 Sonnet via OpenRouter to interpret CI/CD logs and summarize root causes.

- **Rule‑Based Fallback Engine**  
  Provides predictable explanations for known error patterns when AI is unavailable.

- **GitHub Actions Integration**  
  Retrieves real failed workflow runs using the GitHub REST API.

- **Workflow Runs Dashboard**  
  Browse all CI/CD failures visually without remembering or typing run IDs.

- **Detailed Explanation View**  
  Presents clear, concise summaries of what caused the failure and how to fix it.

- **Settings Page**  
  Configure GitHub username, repository, and personal access token.  
  Includes *Demo Mode* for testing without real API keys.

- **Demo Failure Scenarios Workflow**  
  A GitHub Actions workflow created to intentionally produce failure logs for testing.

---

## System Architecture
```
GitHub Actions → FastAPI Backend → AI Layer (Claude via OpenRouter) → React Frontend
```

### Components:
- **Frontend:** React, deployed on Vercel  
- **Backend:** FastAPI, deployed on Render  
- **AI Layer:** Claude 3.5 Sonnet via OpenRouter  
- **Log Handling:** ZIP extraction, preprocessing, consolidation  
- **GitHub Integration:** REST API for runs & logs  

---

## Project Structure
```
.
├── backend
│   ├── app
│   ├── services
│   ├── routers
│   └── utils
├── frontend
│   ├── src
│   └── components
├── .github
│   └── workflows
└── README.md
```

---

## How to Run the Backend Locally
1. Create a virtual environment  
2. Install Python dependencies  
3. Set environment variables:
   - `GITHUB_TOKEN`
   - `GH_OWNER`
   - `GH_REPO`
   - `OPENROUTER_API_KEY`
4. Start FastAPI:
```
uvicorn app.main:app --reload
```

---

## How to Run the Frontend Locally
1. Install dependencies:
```
npm install
```
2. Start the development server:
```
npm run dev
```
3. Open http://localhost:3000

---

## Using Demo Mode
- Demo Mode allows the system to operate without real GitHub credentials  
- Preloaded sample logs simulate real GitHub Actions failures  
- Ideal for demonstrations or quick testing

---

## Testing Real Failure Scenarios
This project includes a custom GitHub Actions workflow called **Demo Failure Scenarios**.  
Each job in this workflow intentionally fails (e.g., missing dependency, syntax error, test failure).  

Steps:
1. Open GitHub → Actions → Demo Failure Scenarios  
2. Select a scenario  
3. Trigger the workflow manually  
4. The failed run will appear in the DevOps Assistant dashboard  
5. Click **Explain** to view the AI‑generated explanation

---

## Deployment
- **Frontend:** Vercel  
- **Backend:** Render  
- Includes full CORS configuration, environment variable management, and secure API request handling.

---

## Future Improvements
- Support for multiple repositories  
- Log caching for faster explanations  
- Benchmarking and analytics dashboard  
- Enhanced rule-based detection  
- Multi‑user authentication

---

## License
This project is for academic and educational purposes as part of the University of New Hampshire – Master’s program.

