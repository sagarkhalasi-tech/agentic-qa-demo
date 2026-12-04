# 🎫 AI Ticket Triage - SDET Portfolio Demo

<div align="center">

[![CI](https://github.com/sagarkhalasi-tech/agentic-qa-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/sagarkhalasi-tech/agentic-qa-demo/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/coverage-85%25-brightgreen)](https://github.com/sagarkhalasi-tech/agentic-qa-demo)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**A production-quality demonstration of AI-native quality engineering practices**

[Features](#-features) •
[Architecture](#-architecture) •
[Testing Strategy](#-testing-strategy) •
[Getting Started](#-getting-started) •
[Documentation](#-documentation)

</div>

---

## 🎯 Overview

A minimal AI-powered support ticket classification service with **extensive, high-quality testing** that demonstrates modern QA practices for AI/LLM applications. 

**The focus is not on the application itself, but on the testing methodology, observability, and quality assurance processes.**

### What Makes This Special?

- ✅ **Small App, Heavy Testing**: 77 total tests across 4 test types
- ✅ **Production-Ready**: Real-world best practices, not demo code
- ✅ **CI-First**: Pipeline must be green; failures are auto-triaged
- ✅ **Nondeterminism Handling**: Statistical thresholds + documented approach
- ✅ **Quality Observability**: Rich metrics and automated failure analysis

## ✨ Features

### Application Layer
- 🚀 **REST API** with POST `/classify` endpoint using Fastify
- 🤖 **LLM Provider Interface**: OpenAI integration + deterministic mock
- 🎨 **Modern Web UI** for interactive testing
- 🛡️ **Schema Validation**: Runtime validation with Zod
- 🔄 **Error Handling**: Retries, timeouts, graceful degradation

### Testing Layer (The Star ⭐)
- 🧪 **Unit Tests**: 51 tests, 85%+ coverage
- 📋 **Contract Tests**: 11 OpenAPI compliance tests
- 🎯 **LLM Evaluation**: 100 runs with golden dataset
- 🎭 **E2E Tests**: 15 Playwright tests with auto-retries
- 🤖 **Agentic QA**: AI-powered test generation & failure triage

## 🏗️ Architecture

### System Overview

```mermaid
graph TB
    subgraph Client
        UI[Web UI<br/>HTML/JS]
    end
    
    subgraph "API Layer"
        API[REST API<br/>Fastify]
        Routes[Routes<br/>Handler]
        OAS[OpenAPI<br/>Spec]
    end
    
    subgraph "Business Logic"
        Classifier[Ticket<br/>Classifier]
        Validator[Zod Schema<br/>Validator]
    end
    
    subgraph "LLM Integration"
        Factory[LLM<br/>Factory]
        Mock[Mock Provider<br/>Deterministic]
        OpenAI[OpenAI Provider<br/>GPT-3.5]
    end
    
    UI -->|HTTP POST| API
    API --> Routes
    Routes --> OAS
    Routes --> Classifier
    Classifier --> Validator
    Classifier --> Factory
    Factory -->|No API Key| Mock
    Factory -->|With Key| OpenAI
    Mock -->|Keyword Rules| Validator
    OpenAI -->|LLM Call| Validator
    Validator -->|Valid| Routes
    Routes -->|JSON| UI
    
    style Mock fill:#90EE90
    style OpenAI fill:#ADD8E6
    style Validator fill:#FFD700
    style UI fill:#FFE4E1
```

### Key Design Decisions

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **API Framework** | Fastify | High performance, TypeScript-first, plugin ecosystem |
| **Validation** | Zod | Runtime + compile-time type safety, composable schemas |
| **Testing** | Vitest + Playwright | Fast, modern, excellent DX |
| **LLM Interface** | Provider pattern | Testability, no vendor lock-in, mock for CI |
| **Mock Strategy** | Deterministic keywords | Reproducible tests, no API costs, fast feedback |

## 🧪 Testing Strategy

### Test Pyramid

```mermaid
graph TB
    subgraph "Test Pyramid"
        E2E["🎭 E2E Tests<br/>15 Playwright Tests<br/>~2 min<br/>User Flows"]
        Contract["📋 Contract Tests<br/>11 OpenAPI Tests<br/>~15 sec<br/>API Compliance"]
        Unit["🧪 Unit + Eval Tests<br/>51 Unit + 100 Eval Runs<br/>~10 sec<br/>Fast Feedback"]
    end
    
    E2E --> Contract
    Contract --> Unit
    
    style E2E fill:#FFE4E1
    style Contract fill:#E6F3FF
    style Unit fill:#E8F5E9
```

### Test Coverage by Layer

| Layer | Tests | Coverage | Speed | Purpose |
|-------|-------|----------|-------|---------|
| **Unit** | 51 | 85%+ | <2s | Core logic, error paths, edge cases |
| **Contract** | 11 | 100% endpoints | ~15s | OpenAPI compliance, schema validation |
| **LLM Eval** | 100 runs | 75%/95% accuracy | ~10s | Classification quality, nondeterminism |
| **E2E** | 15 | Full UI flow | ~2min | User journeys, integration |

### LLM Evaluation Flow

```mermaid
graph LR
    subgraph "Golden Dataset"
        Tickets["20 Hand-Labeled<br/>Tickets"]
    end
    
    subgraph "Evaluation Loop"
        Run["Run Classification<br/>5 Iterations"]
        Compare["Compare vs<br/>Expected"]
        Metrics["Calculate<br/>Metrics"]
    end
    
    subgraph "Validation"
        Cat["Category ≥75%"]
        Pri["Priority ≥65%"]
        Schema["Schema 100%"]
    end
    
    subgraph "Result"
        Pass["✅ PASS"]
        Fail["❌ FAIL"]
    end
    
    Tickets --> Run
    Run --> Compare
    Compare --> Metrics
    Metrics --> Cat
    Metrics --> Pri
    Metrics --> Schema
    Cat & Pri & Schema -->|All Meet| Pass
    Cat & Pri & Schema -->|Any Miss| Fail
    
    style Pass fill:#90EE90
    style Fail fill:#FFB6C1
    style Tickets fill:#FFE4B5
```

**Why These Thresholds?**
- **Category 75%**: 3/4 correct acceptable for fuzzy classification; real LLMs achieve 80-95%
- **Priority 65%**: More subjective (high vs medium often debatable); reflects real ambiguity
- **Schema 100%**: Output structure non-negotiable; zero tolerance for malformed JSON

📖 See [LLM Testing Strategy](docs/LLM_TESTING_STRATEGY.md) for deep dive on handling nondeterminism.

## 🔄 CI Pipeline

```mermaid
graph TD
    subgraph "PR Opened/Updated"
        Trigger[GitHub Push]
    end
    
    subgraph "Parallel Jobs"
        Lint[Lint + TypeCheck<br/>~20s]
        Unit[Unit Tests + Coverage<br/>~15s]
        Contract[Contract Tests<br/>~15s]
        Eval[LLM Eval Tests<br/>~20s]
        E2E[E2E Playwright Tests<br/>~2min]
    end
    
    subgraph "Post-Jobs"
        Triage[Failure Triage<br/>~5s]
        Summary[Quality Summary<br/>~10s]
    end
    
    subgraph "Merge Gate"
        AllGreen{All Pass?}
        Merge[✅ Ready to Merge]
        Block[❌ Blocked]
    end
    
    Trigger --> Lint & Unit & Contract & Eval & E2E
    Lint & Unit & Contract & Eval & E2E --> Triage
    Triage --> Summary
    Summary --> AllGreen
    AllGreen -->|Yes| Merge
    AllGreen -->|No| Block
    
    style Merge fill:#90EE90
    style Block fill:#FFB6C1
    style Trigger fill:#E6F3FF
```

### CI Jobs Explained

| Job | Purpose | Duration | Threshold |
|-----|---------|----------|-----------|
| **Lint + TypeCheck** | Code quality, type safety | ~20s | Zero errors |
| **Unit + Coverage** | Core logic, 85%+ coverage | ~15s | All pass, 85% coverage |
| **Contract Tests** | OpenAPI compliance | ~15s | All pass |
| **LLM Eval** | Classification accuracy | ~20s | 75% category, 65% priority |
| **E2E (Playwright)** | Full user flows | ~2min | All pass, 2 retries |
| **Failure Triage** | Auto-categorize failures | ~5s | Always runs |
| **Quality Summary** | Metrics dashboard | ~10s | Always runs |

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥20.0.0
- **npm** (comes with Node)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/sagarkhalasi-tech/agentic-qa-demo.git
cd agentic-qa-demo

# Install dependencies
npm install

# Run all tests (recommended first step)
npm run test:all

# Start development server
npm run dev
```

Visit **http://localhost:3000** to try the UI.

### Available Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm start                # Start production server

# Testing
npm run test             # Unit tests (watch mode)
npm run test:coverage    # Unit tests with coverage report
npm run test:contract    # API contract tests
npm run test:eval        # LLM evaluation tests
npm run test:e2e         # Playwright E2E tests
npm run test:e2e:ui      # Playwright UI mode (interactive)
npm run test:all         # Run all test suites + lint + typecheck

# Quality
npm run lint             # ESLint
npm run lint:fix         # Auto-fix lint issues
npm run typecheck        # TypeScript type checking

# Agentic QA
npm run generate-tests   # Generate additional test cases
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

## 📊 Quality Metrics

Current status from latest CI run:

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| **Line Coverage** | 80% | 85.4% | ✅ |
| **Branch Coverage** | 75% | 86.8% | ✅ |
| **Function Coverage** | 75% | 76.2% | ✅ |
| **Category Accuracy** | 75% | 75.0% | ✅ |
| **Priority Accuracy** | 65% | 95.0% | ✅ |
| **Schema Validity** | 100% | 100% | ✅ |
| **E2E Tests** | - | 15/15 | ✅ |

## 🎓 Key Demonstrated Competencies

### For AI-Native QA Roles

| Competency | Demonstration |
|------------|---------------|
| **Handling LLM Nondeterminism** | Statistical thresholds, multiple runs, documented tolerance |
| **Golden Datasets** | 20 hand-labeled tickets with edge cases |
| **Contract Testing** | OpenAPI spec as single source of truth |
| **Provider Abstraction** | Testability without external dependencies |
| **Quality Observability** | Rich metrics, automated triage |
| **Risk-Based Testing** | Test pyramid balanced for cost/confidence |
| **Agentic QA** | AI-assisted test generation and failure analysis |

### Testing Philosophy

✅ **Small app, heavy testing**: Focus on quality processes, not app complexity  
✅ **Production-ready**: Real-world best practices, not just demo code  
✅ **CI-first**: Pipeline must be green; failures are auto-triaged  
✅ **Fast feedback**: Unit tests in milliseconds, full suite in minutes  
✅ **No flaky tests**: Proper wait conditions and deterministic mocks  
✅ **Documented trade-offs**: Every threshold has a rationale  

## 📂 Project Structure

```
├── src/
│   ├── api/                   # REST API routes + OpenAPI spec
│   │   ├── openapi-spec.ts   # OpenAPI 3.1 specification
│   │   └── routes.ts         # Fastify route handlers
│   ├── services/              # Business logic
│   │   ├── llm-factory.ts    # Provider factory
│   │   ├── llm-provider.ts   # Provider interface + utilities
│   │   ├── mock-llm-provider.ts      # Deterministic mock
│   │   ├── openai-llm-provider.ts    # OpenAI integration
│   │   └── ticket-classifier.ts      # Classification service
│   ├── types/                 # TypeScript types + Zod schemas
│   │   └── schemas.ts        # Request/response schemas
│   ├── tests/
│   │   ├── unit/             # Unit tests (51 tests)
│   │   ├── contract/         # API contract tests (11 tests)
│   │   ├── eval/             # LLM evaluation (100 runs)
│   │   └── e2e/              # Playwright E2E (15 tests)
│   ├── scripts/              # Agentic QA automation
│   │   ├── generate-tests.ts # AI-powered test generator
│   │   └── triage-failures.ts # Automated failure triage
│   └── server.ts             # Application entry point
├── public/                    # Static web UI
│   └── index.html            # Single-page application
├── docs/                      # Documentation
│   └── LLM_TESTING_STRATEGY.md # Deep dive on nondeterminism
├── .github/workflows/         # CI/CD pipeline
│   └── ci.yml                # GitHub Actions workflow
├── vitest.config.ts          # Unit test configuration
├── vitest.contract.config.ts # Contract test configuration
├── playwright.config.ts      # E2E test configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies + scripts
```

## 📖 Documentation

- **[LLM Testing Strategy](docs/LLM_TESTING_STRATEGY.md)** - Handling nondeterminism, threshold justification
- **[Contributing Guide](CONTRIBUTING.md)** - How to contribute
- **[Code of Conduct](CODE_OF_CONDUCT.md)** - Community guidelines

## 🎯 Why This Matters

### Real-World Applications

This project demonstrates patterns directly applicable to production AI systems:

1. **Provider Abstraction**: Swap LLM vendors without rewriting tests
2. **Mock-First Development**: Fast iteration without API costs
3. **Statistical Validation**: Thresholds > exact matches for fuzzy outputs
4. **Automated Triage**: Reduce MTTR with failure categorization
5. **Golden Datasets**: Regression detection for model updates
6. **Quality Observability**: Track accuracy trends over time

### Lessons for Production

✅ Never use exact matches for LLM outputs  
✅ Golden datasets are living documents  
✅ Separate mock from integration tests  
✅ Monitor production accuracy continuously  
✅ Document threshold justification  
✅ A/B test prompt changes  

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Quick links:
- 🐛 [Report a Bug](https://github.com/sagarkhalasi-tech/agentic-qa-demo/issues/new?template=bug_report.md)
- ✨ [Request a Feature](https://github.com/sagarkhalasi-tech/agentic-qa-demo/issues/new?template=feature_request.md)
- 💬 [Ask a Question](https://github.com/sagarkhalasi-tech/agentic-qa-demo/discussions)

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built with:
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Fastify](https://www.fastify.io/) - Fast web framework
- [Vitest](https://vitest.dev/) - Next-gen testing framework
- [Playwright](https://playwright.dev/) - E2E testing
- [Zod](https://zod.dev/) - Schema validation
- [OpenAI](https://openai.com/) - LLM provider

## 📞 Contact

**Purpose**: Staff/Lead Quality Engineer (SDET) portfolio for AI-native QA roles

**Author**: Portfolio Demo  
**Repository**: [github.com/sagarkhalasi-tech/agentic-qa-demo](https://github.com/sagarkhalasi-tech/agentic-qa-demo)

---

<div align="center">

**[⬆ Back to Top](#-ai-ticket-triage---sdet-portfolio-demo)**

Made with ❤️ for quality engineering

</div>
