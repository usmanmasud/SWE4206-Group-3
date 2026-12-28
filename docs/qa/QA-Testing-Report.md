QA Testing and DevOps Report

Project: Exam Assistant
Course: SWE4206 – Open-Source Software Development
Team: Group 3
QA Engineer: Abdussalam Muhammad Hassan
Subteam: QA Testing & DevOps
Date: 27 December 2026

------------------------------------------------------------------------

1. Introduction

This report documents my contributions to Quality Assurance (QA) Testing and DevOps activities for the Exam Assistant project.

My responsibilities included backend automated testing, API health-check testing, frontend testing, frontend-backend integration testing, and Continuous Integration (CI) implementation.

The objective was to verify application functionality, identify limitations, and improve the reliability of the software through automated and manual testing.

2. Testing Environment

| Component | Version / Tool |
|---|---|
| Operating System | Windows |
| Node.js | v24.12.0 |
| npm | 11.6.2 |
| Backend Framework | Express.js |
| Frontend Framework | React |
| Frontend Build Tool | Vite |
| Backend Testing | Node.js built-in test runner |
| Frontend Testing | Vitest |
| Database Testing | PGlite |
| CI Platform | GitHub Actions |
| CI Runtime | Node.js 22 |

3. Backend Automated Testing

The backend test suite was executed using:

npm ci
npm test

3.1 API Testing

The automated tests cover:

- Course examination lookup.
- Handling of unlisted courses.
- Requests for missing course codes.
- Study tips generation.
- Study plan generation.
- Validation of empty and excessively long messages.
- Invalid request handling.
- Model unavailability.
- Model timeout handling.
- Invalid model responses and retry behaviour.

3.2 Unit Testing

- Course code recognition across different letter cases and spacing.
- Prevention of ordinary words being interpreted as course codes.
- User intent recognition.
- Study plan duration validation.
- Date calculation and formatting.
- Study schedule generation and topic coverage.

3.3 Database Testing

- Reading course information from database tables.
- Handling unknown courses and courses without examination records.
- Generating study plans for courses without listed topics.

4. Additional Backend Test Implemented

I added an automated API health-check test to backend/test/api.test.js.

Test case: Health endpoint reports the model as offline when the model server responds with HTTP 503.

Expected behaviour:

- The API health endpoint should remain accessible.
- The HTTP response should be successful.
- The returned JSON should indicate that the model is offline.

Expected response:

{
  "status": "ok",
  "model": "offline"
}

Result: PASSED.

This improves coverage of backend health-check behaviour when the model service is unavailable.

5. Frontend Automated Testing

The frontend dependencies were installed using:

npm ci

The frontend automated test suite was executed using:

npm run test:run

Results:

| Result | Number |
|---|---:|
| Test files passed | 12 |
| Tests passed | 71 |
| Tests failed | 0 |

Additional frontend quality checks were performed:

| Check | Result |
|---|---|
| Production build (npm run build) | PASSED |
| Code lint (npm run lint) | PASSED |
| Lint warnings | 0 |
| Lint errors | 0 |

The production build completed successfully, and the lint check reported zero warnings and errors.

6. Manual API and Integration Testing

I performed additional manual testing using Windows Command Prompt and the curl utility.

The backend and frontend were started locally, and the frontend was connected to the backend API.

6.1 Backend API Tests

The following tests were performed:

| Test | Result |
|---|---|
| API health check | PASSED |
| SWE4206 examination lookup | PASSED |
| CSC301 examination lookup | PASSED |
| Unknown course SWE9999 | PASSED |
| Empty message validation | PASSED |
| Missing message field validation | PASSED |
| Study tips with unavailable model | PASSED - error handling |
| Study plan with unavailable model | PASSED - error handling |

The API returned the correct examination information for both available sample courses and rejected unknown course codes without generating false examination details.

6.2 Frontend-Backend Integration Tests

The frontend was launched locally and tested through its user interface.

The following behaviours were verified:

- Successful communication between frontend and backend.
- Correct display of SWE4206 examination information.
- Correct display of CSC301 examination information.
- Correct presentation of unknown-course errors.
- Proper display of AI model unavailability messages.
- Message-length validation.
- Successful message submission after correcting an oversized input.
- Successful application recovery after refreshing the browser.

Result: The tested examination lookup and error-handling workflows passed.

6.3 Additional Usability Observations

The following limitations were identified during manual testing:

1. Conversation history disappears after refreshing the browser.
2. No visible New Chat or Clear Chat option was available.
3. No settings interface or separate health dashboard was visible.
4. Examination topics were not verified through a database-backed frontend feature because the tested study-topic request was routed to the unavailable AI service.

These observations are documented as potential improvements and should be assessed against the final project requirements.

7. AI Model Integration Status

The project uses GRAFT-1B-Agentic for AI-powered study assistance.

During integration testing, the local model server was unavailable because the model runtime and model file were not installed in the testing environment.

Consequently:

- The backend's model-unavailable handling was verified.
- The frontend's model-unavailable message was verified.
- Actual AI-generated study tips were not verified.
- Actual AI-generated study plans were not verified.

Live AI functionality remains pending model integration and further testing.

8. Continuous Integration Implementation

I created a GitHub Actions workflow:

.github/workflows/backend-ci.yml

The workflow automatically:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs backend dependencies using npm ci.
4. Executes backend tests using npm test.

The workflow is triggered by pushes and Pull Requests.

The GitHub Actions versions were updated to Node.js 24-compatible releases to address the deprecation warning reported during the initial workflow execution.

CI verification: Two successful Backend CI runs were recorded during implementation.

9. GitHub Contribution History

All my contributions were submitted through my personal branch:

abdussalam-backend-qa

The following commits document my work:

| Commit | Contribution |
|---|---|
| 8427bc4 | Added HTTP 503 health-check test |
| df1b8f8 | Added automated backend CI workflow |
| 41341aa | Updated GitHub Actions versions |
| 0c56c38 | Added QA Testing Report |

Pull Request: 4

Destination repository: usmanmasud/SWE4206-Group-3

Target branch: auwalu-branch

Pull Request status: Open, awaiting review and merge at the time of this report.

10. Conclusion

My QA Testing and DevOps contributions covered backend automated testing, frontend automated testing, manual API testing, frontend-backend integration testing, and Continuous Integration.

The backend test suite completed successfully with all 21 tests passing. The frontend test suite also completed successfully with all 71 tests passing.

The frontend production build succeeded, and linting reported zero warnings and errors. Two successful GitHub Actions CI runs were also recorded.

Manual integration testing confirmed that the application correctly retrieves and displays available examination information, validates user input, handles unknown courses, and responds appropriately when the AI model is unavailable.

However, live AI generation remains unverified pending GRAFT-1B-Agentic model integration. Conversation persistence and the absence of a New Chat control were also identified as areas for possible improvement.

Overall, these activities contributed to improving the reliability, maintainability, and quality assurance process of the Exam Assistant project.

------------------------------------------------------------------------

Prepared by:
Abdussalam Muhammad Hassan
QA Testing & DevOps Subteam
SWE4206 – Group 3