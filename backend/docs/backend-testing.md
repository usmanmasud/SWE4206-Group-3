# Backend API Testing Report

## 1. Introduction

This document describes the testing carried out on the Exam Assistant backend API for the SWE4206 Group 3 project. The purpose is to verify that the backend handles examination queries, study assistance requests, invalid inputs, database operations and model-related errors as expected.

## 2. Testing Environment

The following tools and environment were used:

- Operating System: Windows
- Runtime: Node.js v22.22.1
- Package Manager: npm 10.9.4
- Backend Framework: Express.js
- Testing Framework: Node.js built-in test runner
- Database testing dependency: PGlite

## 3. Testing Procedure



1. Installed the backend dependencies using `npm install`.
2. Executed the existing automated tests using `npm test`.
3. Examined the test results to identify passed and failed tests.
4. Recorded the results for API, database and unit testing.

## 4. Test Coverage

The existing automated tests cover the following areas:

### 4.1 API Testing

- Examination lookup returns stored examination information without calling the AI model.
- Unknown courses do not return incorrect examination details.
- The API requests a course code when one is missing.
- Study tips are generated using available course topics.
- Study plans do not exceed the number of days remaining before an examination.
- Empty and excessively long messages are rejected.
- Invalid requests return JSON error responses.
- Model unavailability is handled with readable errors.
- Slow model responses trigger timeout handling.
- Invalid model responses are retried and reported appropriately.

### 4.2 Database Testing

- Examination records are retrieved from database tables.
- Unknown courses and courses without examination records are handled correctly.
- Courses without topics can still receive study plans based on their titles.

### 4.3 Unit Testing

- Course codes are recognised regardless of letter case and spacing.
- Ordinary words are not incorrectly identified as course codes.
- User intent is recognised from message wording.
- Requested study plan lengths are handled.
- Date calculations are checked.
- Study schedules cover the required topics and end before the examination date.

## 5. Test Results

The existing automated test suite was executed successfully.

| Test category | Result |
|---|---:|
| API tests | 11 passed |
| Database tests | 3 passed |
| Unit tests | 6 passed |
| Total tests | 20 passed |
| Failed tests | 0 |
| Skipped tests | 0 |

The total test execution time was approximately 5.8 seconds.

## 6. Observations

All 20 automated tests passed. The results indicate that the tested backend functions behave as expected, including examination lookup, input validation, database retrieval, study-plan generation and model error handling.

During the initial setup, dependency installation was interrupted by a network connection error. After retrying the installation, all 82 packages were installed successfully, and npm reported no vulnerabilities.

## 7. Conclusion

The automated testing exercise was successful. All 20 existing tests passed without failure. The testing results provide evidence that the examined backend components handle the tested requests and error conditions correctly.

Further manual testing of the running API can provide additional confirmation of its behaviour when accessed by the frontend.
