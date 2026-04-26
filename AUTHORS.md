# Authors

## Primary Developer

**Christian Hennigan** &lt;cmhennigan@gmail.com&gt;

Named author of the commits introducing the foundational native cross-platform infrastructure and architectural design for this project.

## Tools and Collaborators

This codebase has been developed with the assistance of the following AI tools, recorded in commit metadata:

- **Lovable.dev** (`gpt-engineer-app[bot]`) — UI iteration, React component scaffolding, and incremental feature development. Project URL: https://lovable.dev/projects/325412b1-bf2f-4b89-b2b8-9a24b50b3c9f
- **Claude** (Anthropic, via Claude Code) — pair-programming partner on architecture decisions, codebase audits, and code review. Recorded via `Co-Authored-By` trailers on commits where used.

## Authoritative Record

Git commit metadata is the canonical record of authorship for this project. The following commands produce verifiable views of who contributed what:

```sh
# Commit count by author (across all branches):
git shortlog -s -n -e --all

# All commits authored directly by Christian Hennigan:
git log --author="Hennigan"

# All commits with AI co-authorship trailers:
git log --grep="Co-Authored"

# Files originally introduced by a specific author:
git log --author="Hennigan" --diff-filter=A --name-only --pretty=format:
```

Authorship claims that cannot be reconciled with the output of these commands are not authoritative.
