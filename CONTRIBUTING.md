# Contributing to AI Ticket Triage - SDET Portfolio Demo

Thank you for your interest in contributing! This guide will help you get started.

## 🎯 Project Goals

This is a **portfolio demonstration project** focused on showcasing:
- AI-native quality engineering practices
- Comprehensive testing strategies
- Production-ready QA processes

While this is primarily a demonstration, we welcome contributions that enhance the educational value or showcase additional QA best practices.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Workflow](#development-workflow)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Code Style](#code-style)

## 📜 Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## 🚀 Getting Started

### Prerequisites

- Node.js ≥20.0.0
- npm
- Git

### Setup

```bash
# Fork and clone the repository
git clone https://github.com/YOUR-USERNAME/agentic-qa-demo.git
cd agentic-qa-demo

# Install dependencies
npm install

# Run tests to verify setup
npm run test:all

# Start development server
npm run dev
```

## 🤝 How Can I Contribute?

### 1. Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the issue
- **Expected vs actual behavior**
- **Environment details** (Node version, OS)
- **Test output** if applicable

Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md).

### 2. Suggesting Enhancements

Enhancement suggestions are welcome! Include:

- **Clear use case** - Why is this valuable?
- **Implementation approach** - How might it work?
- **Impact on testing** - How would tests change?

Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md).

### 3. Code Contributions

Great ways to contribute:

- 🐛 **Fix bugs** in existing tests
- 📚 **Improve documentation** and examples
- 🧪 **Add test cases** to golden dataset
- 🔧 **Enhance testing utilities** and scripts
- 🎨 **Improve UI/UX** of demo application

## 🔨 Development Workflow

### Branch Strategy

- `main` - Production-ready code
- `feature/your-feature` - New features
- `fix/bug-description` - Bug fixes
- `docs/documentation-update` - Documentation only

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add golden dataset ticket for emoji handling
fix: stabilize flaky E2E test for classification flow
docs: update LLM testing strategy with examples
test: add edge cases for schema validation
chore: upgrade dependencies
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `test`: Adding or updating tests
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `chore`: Maintenance tasks

## 🧪 Testing Guidelines

### Test Requirements

**All contributions must maintain or improve test quality:**

✅ **Unit Tests**
- Coverage ≥85% for new code
- Fast (<2s total runtime)
- No external dependencies

✅ **Contract Tests**
- Update OpenAPI spec for API changes
- Verify schema compliance

✅ **LLM Evaluation**
- Update golden dataset if adding categories
- Maintain ≥75% category accuracy
- Document threshold changes

✅ **E2E Tests**
- Add for new user-facing features
- Include positive and negative cases
- Must pass with 2 retries

### Running Tests

```bash
# Quick validation
npm run lint
npm run typecheck
npm run test

# Full test suite
npm run test:all

# Specific test types
npm run test:coverage     # With coverage report
npm run test:contract     # API contract tests
npm run test:eval         # LLM evaluation
npm run test:e2e          # E2E tests
```

### Writing Good Tests

**Unit Tests:**
```typescript
describe('TicketClassifier', () => {
  it('should classify billing tickets correctly', async () => {
    // Arrange
    const classifier = new TicketClassifier(mockProvider);
    
    // Act
    const result = await classifier.classify({ text: 'Billing issue' });
    
    // Assert
    expect(result.category).toBe('billing');
  });
});
```

**Contract Tests:**
```typescript
it('should return 400 for invalid request', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/classify',
    payload: {} // Missing 'text' field
  });
  
  expect(response.statusCode).toBe(400);
  expect(response.json()).toHaveProperty('error');
});
```

**E2E Tests:**
```typescript
test('should classify ticket end-to-end', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('ticket-input').fill('Login issue');
  await page.getByTestId('classify-button').click();
  
  await expect(page.getByTestId('result-category'))
    .toContainText('account', { timeout: 10000 });
});
```

## 🔄 Pull Request Process

### Before Submitting

1. **Run full test suite**: `npm run test:all`
2. **Check code quality**: `npm run lint && npm run typecheck`
3. **Update documentation** if needed
4. **Add tests** for new functionality
5. **Update CHANGELOG.md** with notable changes

### PR Checklist

- [ ] Tests pass locally (`npm run test:all`)
- [ ] No linting errors (`npm run lint`)
- [ ] No type errors (`npm run typecheck`)
- [ ] Documentation updated
- [ ] Commit messages follow conventions
- [ ] PR description explains changes clearly

### PR Template

Use the [pull request template](.github/PULL_REQUEST_TEMPLATE.md):

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Test improvement

## Testing
How was this tested?

## Checklist
- [ ] Tests pass
- [ ] Lint passes
- [ ] Documentation updated
```

### Review Process

1. **Automated checks** must pass (CI pipeline)
2. **Code review** by maintainer
3. **Testing verification** - all tests green
4. **Approval and merge** - squash commits

## 🎨 Code Style

### TypeScript Guidelines

✅ **Type Safety**
```typescript
// Good - explicit types
function classify(text: string): Promise<ClassifyResponse> {
  // ...
}

// Bad - implicit any
function classify(text) {
  // ...
}
```

✅ **Error Handling**
```typescript
// Good - typed errors
try {
  await provider.classify(text);
} catch (error) {
  if (error instanceof LLMError) {
    // Handle LLM-specific error
  }
  throw error;
}
```

✅ **Validation**
```typescript
// Good - schema validation
const request = ClassifyRequestSchema.parse(body);

// Bad - manual validation
if (!body.text || typeof body.text !== 'string') {
  // ...
}
```

### Testing Best Practices

✅ **Descriptive test names**
```typescript
// Good
test('should return 400 when text field is missing')

// Bad
test('validation test')
```

✅ **Arrange-Act-Assert pattern**
```typescript
test('should classify correctly', async () => {
  // Arrange
  const provider = new MockLLMProvider();
  
  // Act
  const result = await provider.classify('test');
  
  // Assert
  expect(result.category).toBe('other');
});
```

✅ **No test interdependencies**
```typescript
// Good - isolated tests
test('test 1', () => { /* independent */ });
test('test 2', () => { /* independent */ });

// Bad - dependent tests
let sharedState;
test('test 1', () => { sharedState = ...; });
test('test 2', () => { /* uses sharedState */ });
```

## 📚 Additional Resources

- [LLM Testing Strategy](docs/LLM_TESTING_STRATEGY.md)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vitest Documentation](https://vitest.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)

## ❓ Questions?

- 💬 [Open a Discussion](https://github.com/sagarkhalasi-tech/agentic-qa-demo/discussions)
- 📧 Contact via GitHub issues

## 🙏 Thank You!

Your contributions help make this portfolio piece more valuable as an educational resource. Every improvement, no matter how small, is appreciated!

---

**Happy Contributing! 🚀**
