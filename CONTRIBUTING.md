# Contributing to PilotHub

Thank you for your interest in contributing to PilotHub! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome differing opinions and perspectives
- Focus on constructive feedback
- Report unacceptable behavior to maintainers

## How to Contribute

### Reporting Bugs
1. Check if the issue already exists
2. Provide a clear, descriptive title
3. Include detailed steps to reproduce
4. Explain expected vs actual behavior
5. Add screenshots or error logs if relevant

### Suggesting Enhancements
1. Check if the suggestion already exists
2. Provide clear, detailed description
3. Explain the use case and benefits
4. List any additional context

### Pull Requests
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Add/update tests if applicable
5. Update documentation as needed
6. Commit with clear messages: `git commit -m 'Add feature: description'`
7. Push to your fork: `git push origin feature/my-feature`
8. Open a Pull Request with detailed description

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/pilothub.git
cd pilothub

# Install dependencies
npm install

# Start development server
npm run dev

# Make your changes...

# Build to test
npm run build

# Test locally
npm run preview
```

## Coding Standards

- Use clear, descriptive variable names
- Comment complex logic
- Keep functions small and focused
- Follow existing code style
- Use meaningful commit messages

## Component Guidelines

- One component per file
- Use functional components with hooks
- Include prop validation
- Add comments for complex logic
- Keep components reusable

## Commit Message Format

```
[type]: Brief description

Longer description explaining what and why (if needed)

Type: feat, fix, docs, style, refactor, test, chore
```

Examples:
- `feat: Add rating system to bookings`
- `fix: Fix payment validation error`
- `docs: Update setup instructions`
- `refactor: Simplify status badge component`

## Testing

Before submitting:
- Test your changes locally
- Verify all features still work
- Test on mobile if UI changes
- Check for console errors
- Verify data persistence works

## Documentation

Update documentation for:
- New features
- Changed functionality
- New components
- API changes
- Configuration changes

## Questions?

- Check existing issues and discussions
- Review the documentation
- Ask in GitHub Discussions
- Contact maintainers

## Review Process

1. Maintainer reviews your PR
2. Changes may be requested
3. Update your PR based on feedback
4. PR is merged once approved

## Recognition

Contributors are recognized in:
- CONTRIBUTORS.md file
- GitHub contributors page
- Release notes

---

Thank you for helping make PilotHub better! 🎉
