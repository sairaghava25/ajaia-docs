# Ajaia Docs – AI-Assisted Development Workflow

## 1. Overview

AI tools were used as development assistants throughout the Ajaia Docs project. They helped accelerate implementation, explore technical approaches, troubleshoot issues, and improve documentation.

AI assistance supported development, but the application logic, integration, testing, and final verification were reviewed as part of the development process.

## 2. Areas Where AI Was Used

### Planning and Architecture
- Breaking down the assignment requirements into development tasks.
- Exploring the frontend and backend architecture.
- Planning REST API endpoints and database interactions.
- Identifying document ownership and sharing permission requirements.

### Frontend Development
- Assisting with React and Next.js implementation.
- Troubleshooting TypeScript and frontend integration issues.
- Improving document editor interactions.
- Reviewing UI behavior and error handling.

### Backend Development
- Assisting with FastAPI endpoint implementation.
- Exploring SQLAlchemy database models and relationships.
- Troubleshooting request validation and database connectivity.
- Reviewing document access and sharing logic.

### Debugging
- Investigating frontend-to-backend communication problems.
- Troubleshooting document loading and upload issues.
- Resolving configuration and deployment problems.
- Reviewing error messages and testing possible fixes.

### Testing and Documentation
- Helping identify useful API test cases.
- Assisting with test scenarios for document operations and permissions.
- Preparing setup instructions, architecture documentation, and project explanations.

## 3. AI-Assisted Development Process

The workflow followed these stages:

1. Understand the requirement.
2. Break the requirement into smaller tasks.
3. Explore implementation options with AI assistance.
4. Implement the solution in the project.
5. Review the generated or suggested code.
6. Run the application and test the behavior.
7. Investigate errors and refine the implementation.
8. Verify the final result before committing changes.

## 4. Validation and Human Review

AI-generated suggestions were not treated as automatically correct.

The implementation was checked through:

- Manual frontend testing.
- Backend API testing.
- Automated backend tests using pytest.
- Frontend linting.
- TypeScript checks.
- Production build validation.
- Deployed application testing.

## 5. Important Development Decisions

The project uses a relatively simple architecture to keep the application maintainable and easy to understand.

Key decisions include:

- Next.js for the user interface.
- FastAPI for REST API development.
- TipTap for rich text editing.
- SQLAlchemy for database operations.
- SQLite for local development.
- PostgreSQL for production persistence.
- Role-based document permissions for sharing.

## 6. Limitations

AI assistance can produce incorrect assumptions, incomplete code, or solutions that do not match the existing project structure.

To reduce these risks, suggestions were reviewed, tested, and adjusted before being incorporated.

AI assistance was used as a development productivity tool. The application does not depend on an embedded AI feature or an LLM at runtime.

## 7. Summary

AI-assisted development helped speed up planning, implementation, debugging, testing, and documentation. The final application was validated through automated checks and manual testing.

The goal was to use AI effectively while maintaining control over technical decisions and the quality of the delivered application.

---

**Project:** Ajaia Docs  
**Repository:** https://github.com/sairaghava25/ajaia-docs