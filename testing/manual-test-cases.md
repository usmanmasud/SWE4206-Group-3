# SWE4206 – EXAM ASSISTANT PROJECT

## MANUAL TEST CASES

**Team:** QA Testing & DevOps  
**Team Member:** Yasir Isiaka Sallau  
**Role:** Manual Testing & Quality Assurance

### 1. Introduction

This document contains manual test cases designed to evaluate the functionality and reliability of the Exam Assistant application. Testing will cover the three major features: Exam Lookup, Study Tips, and Study Plans.

### 2. Exam Lookup Testing

| Test ID | Test Scenario | Test Input | Expected Result |
|---|---|---|---|
| TC001 | Search using a valid course code | Valid course code | Correct exam information is displayed. |
| TC002 | Search using an unknown course code | Unknown course code | Appropriate message is displayed. |
| TC003 | Submit an empty course code | Empty input | Application displays a validation message. |
| TC004 | Enter an invalid course code format | Invalid characters | Application handles the input appropriately. |
| TC005 | Verify exam information | Valid course code | Exam date, time and venue agree with the official exam data file. |

### 3. Study Tips Testing

| Test ID | Test Scenario | Test Input | Expected Result |
|---|---|---|---|
| TC006 | Request study tips | Valid study request | Relevant study tips are provided. |
| TC007 | Submit an empty request | Empty input | Appropriate validation message is displayed. |
| TC008 | Enter an unclear request | Unclear input | Application responds appropriately without crashing. |
| TC009 | Test an unusual request | Unexpected input | Application handles the request appropriately. |

### 4. Study Plans Testing

| Test ID | Test Scenario | Test Input | Expected Result |
|---|---|---|---|
| TC010 | Generate a study plan | Valid study information | An appropriate study plan is generated. |
| TC011 | Submit incomplete information | Missing required fields | Application requests the missing information. |
| TC012 | Submit an empty request | Empty input | Appropriate validation message is displayed. |
| TC013 | Enter invalid study information | Invalid input | Application handles the input appropriately. |

### 5. General Application Testing

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| TC014 | Check application responsiveness | Application responds without unexpected errors. |
| TC015 | Check navigation between features | Users can navigate between available features. |
| TC016 | Test unexpected inputs | Application handles unexpected inputs without crashing. |

### 6. Testing Status

All test cases will initially remain unexecuted until the application is available for testing.

Testing status will be recorded as:

- PASS – Actual result matches expected result.
- FAIL – Actual result does not match expected result.
- BLOCKED – Testing cannot proceed because of an external issue.
- NOT RUN – Test has not yet been executed.

### 7. Conclusion

These test cases provide an initial testing plan for evaluating the Exam Assistant application. Additional test cases may be introduced as the application develops and more requirements become available.