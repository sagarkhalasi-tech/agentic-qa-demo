# 🎫 AI Ticket Triage - SDET Portfolio Demo

[![CI](https://github.com/username/ai-ticket-triage-sdet-demo/workflows/CI/badge.svg)](https://github.com/username/ai-ticket-triage-sdet-demo/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A production-quality demonstration of AI-native quality engineering practices. This repository showcases comprehensive testing strategies for LLM-powered applications, designed for Staff/Lead Quality Engineer roles.

## 🎯 What This Is

A minimal AI-powered support ticket classification service with **extensive, high-quality testing** that demonstrates modern QA practices for AI/LLM applications. The focus is not on the application itself, but on the testing methodology, observability, and quality assurance processes.

## 🏗️ Architecture

```mermaid
graph TB
    UI[Web UI] --> API[REST API /classify]
    API --> Classifier[Ticket Classifier]
    Classifier --> Factory[LLM Factory]
    Factory -->|No API Key| Mock[Mock Provider]
    Factory -->|API Key Present| OpenAI[OpenAI Provider]
    
    Mock --> Deterministic[Deterministic Logic + Seeded Random]
    OpenAI --> LLM[GPT-3.5 Turbo]
    
    Classifier --> Validator[Zod Schema Validator]
    Validator --> Response[Classification Result]
    
    style Mock fill:#90EE90
    style OpenAI fill:#ADD8E6
    style Validator fill:#FFD700
```

### Key Design Decisions

- **Provider Interface**: LLM implementation behind an interface for testability
- **Fail-Safe Design**: Works without external dependencies (mock provider)
- **Schema Validation**: Runtime validation with Zod ensures type safety
- **Error Handling**: Retries, timeouts, and graceful degradation
- **Test-Friendly**: Deterministic mock with seeded randomness for reproducible tests

## 🧪 Testing Strategy

### Test Pyramid

```
                    /\
                   /  \
                  / E2E \          Playwright UI Tests (13 tests)
                 /------\
                /        \
               / Contract \        OpenAPI Compliance (10 tests)
              /            \
             /--------------\
            /                \
           /   Unit + Eval    \   Unit Tests (30+) + LLM Eval (100 runs)
          /____________________\
```

### 1. **Unit Tests** (Vitest)
- **Coverage**: 80%+ lines, functions, statements; 75%+ branches
- **Scope**: Core services, validators, error handling, retry logic
- **Fast**: <100ms for full suite
- Located in: `src/tests/unit/`

### 2. **Contract Tests** (OpenAPI)
- **API Compliance**: All endpoints validated against OpenAPI 3.1 spec
- **Positive & Negative Cases**: Valid requests, missing fields, edge cases
- **Schema Validation**: Response structure matches documented contract
- Located in: `src/tests/contract/`

### 3. **LLM Evaluation Tests**
- **Golden Dataset**: 20 hand-labeled tickets spanning all categories/priorities
- **Multiple Runs**: Each test runs 5 times to handle nondeterminism
- **Accuracy Thresholds**: 
  - Category: ≥75%
  - Priority: ≥65%
  - Schema validity: 100%
- **Seeded Randomness**: Mock provider simulates real LLM variability
- Located in: `src/tests/eval/`

### 4. **E2E Tests** (Playwright)
- **Full User Flows**: UI interaction → API call → Result display
- **Cross-Browser**: Chromium in CI, all browsers locally
- **Automatic Retries**: 2 retries in CI for flaky test mitigation
- **Artifacts**: Screenshots and traces on failure
- Located in: `src/tests/e2e/`

### 5. **Agentic QA Scripts**

#### Test Generation (`npm run generate-tests`)
- Reads OpenAPI spec and golden dataset
- Generates additional test cases covering:
  - Edge cases (max length, special chars, unicode)
  - Ambiguous tickets
  - Conflicting signals
- Uses LLM if `OPENAI_API_KEY` present, otherwise rule-based
- Located in: `src/scripts/generate-tests.ts`

#### Failure Triage (`npm run triage`)
- Parses test results (Playwright JSON)
- Categorizes failures:
  - 🐛 **Product Bug**: Actual behavior differs from expected
  - 🌪️ **Flaky**: Timing/race conditions
  - 🔧 **Test Bug**: Test needs update
  - 🏗️ **Infrastructure**: Network/resource issues
- Generates markdown summary with recommendations
- Posts to GitHub Actions job summary
- Located in: `src/scripts/triage-failures.ts`

## 📊 Quality Observability

Every CI run publishes a comprehensive job summary:

- ✅ **Pass Rate**: All test suites with individual status
- 📈 **Code Coverage**: Lines, branches, functions, statements
- 🎯 **LLM Accuracy**: Category/priority accuracy across multiple runs
- 🔄 **Flaky Test Detection**: Retry counts and patterns
- 🔍 **Failure Triage**: Automated categorization and recommendations

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Running Locally

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit http://localhost:3000

### Running Tests

```bash
# All tests (lint + typecheck + coverage + contract + eval + e2e)
npm run test:all

# Individual test suites
npm run lint              # ESLint
npm run typecheck         # TypeScript
npm run test              # Unit tests (watch mode)
npm run test:coverage     # Unit tests with coverage report
npm run test:contract     # Contract/API tests
npm run test:eval         # LLM evaluation tests
npm run test:e2e          # Playwright E2E tests
npm run test:e2e:ui       # Playwright UI mode

# Agentic QA scripts
npm run generate-tests    # Generate additional test cases
npm run triage           # Analyze test failures
```

### Environment Variables

```bash
# Optional: Use real OpenAI for classification (not needed for tests)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-3.5-turbo  # Default

# Server config
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info
```

**Note**: CI runs use the mock provider by default (no secrets required for green pipeline).

## 🎓 Why This Matters

### For AI-Native QA Roles

This project demonstrates competencies critical for quality engineering in AI-driven products:

1. **Handling Nondeterminism**: LLM outputs vary; tests use thresholds, multiple runs, and statistical validation
2. **Contract Testing**: API contracts as a bridge between services and clients
3. **Golden Datasets**: Curated test data for accuracy baselines
4. **Observability**: Rich metrics and automated triage reduce MTTR
5. **Risk-Based Testing**: Test pyramid balanced for cost/confidence trade-offs
6. **Provider Abstraction**: Testability without external dependencies or costs
7. **Agentic QA**: AI-assisted test generation and failure analysis

### Testing Philosophy

- **Small App, Heavy Testing**: Application is intentionally minimal; testing is comprehensive
- **Production-Quality**: Not just "demo code" - follows best practices for real-world systems
- **CI-First**: Pipeline must be green; failures are triaged and categorized
- **Fast Feedback**: Unit tests in milliseconds, full suite in minutes
- **No Flaky Tests**: Retries, deterministic mocks, and proper wait conditions

## 📂 Project Structure

```
├── src/
│   ├── api/                   # REST API routes and OpenAPI spec
│   ├── services/              # Business logic (LLM providers, classifier)
│   ├── types/                 # TypeScript types and Zod schemas
│   ├── tests/
│   │   ├── unit/             # Unit tests (Vitest)
│   │   ├── contract/         # Contract tests (OpenAPI validation)
│   │   ├── eval/             # LLM evaluation with golden dataset
│   │   └── e2e/              # End-to-end tests (Playwright)
│   ├── scripts/              # Agentic QA scripts
│   └── server.ts             # Application entry point
├── public/                    # Static web UI
├── .github/workflows/         # CI/CD pipeline
├── vitest.config.ts          # Unit test configuration
├── vitest.contract.config.ts # Contract test configuration
├── playwright.config.ts      # E2E test configuration
└── package.json              # Dependencies and scripts
```

## 🤝 Contributing

This is a portfolio demo, but feedback and suggestions are welcome! Feel free to open issues or pull requests.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**Built with** TypeScript, Fastify, Vitest, Playwright, Zod, OpenAI SDK

**Demonstrates** AI-native testing, contract testing, evaluation frameworks, and quality observability
