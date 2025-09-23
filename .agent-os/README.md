# 🤖 Agent OS - Project Integration

Agent OS is now integrated into your rent-prompts-app project, providing structured development workflows and standards.

## 📁 Structure

```
.agent-os/
├── config.yaml              # Project configuration
├── instructions/            # Project-specific workflows
│   └── setup-feature.md    # Feature implementation guide
├── standards/              # Coding standards
│   └── project-conventions.md  # Project conventions
├── docs/                   # Documentation
│   ├── tasks.md           # Task tracking
│   └── technical-spec.md  # Technical specifications
└── templates/             # Code templates (future)
```

## 🚀 Quick Start

### Using with Warp Agent

1. **Reference project standards:**
   ```
   "Follow the project conventions in .agent-os/standards/project-conventions.md"
   ```

2. **Execute a task:**
   ```
   "Execute Task 1 from .agent-os/docs/tasks.md following Agent OS methodology"
   ```

3. **Set up a new feature:**
   ```
   "Set up a new feature following .agent-os/instructions/setup-feature.md"
   ```

### Available Commands

From any terminal in this project:

```bash
# View project tasks
cat .agent-os/docs/tasks.md

# View technical spec
cat .agent-os/docs/technical-spec.md

# View project conventions
cat .agent-os/standards/project-conventions.md

# View feature setup guide
cat .agent-os/instructions/setup-feature.md
```

## 📋 Task Management

Tasks are tracked in `.agent-os/docs/tasks.md`:
- Current sprint tasks with subtasks
- Backlog items
- Completed work
- Blocked items with descriptions

### Task Execution Flow
1. First subtask: Write comprehensive tests
2. Middle subtasks: Implement features
3. Final subtask: Verify all tests pass
4. Update task status in tasks.md

## 🏗️ Technical Architecture

Detailed in `.agent-os/docs/technical-spec.md`:
- System architecture diagram
- Database schemas
- API endpoints
- Performance optimization strategies
- Security measures
- Deployment architecture

## 📝 Project Standards

Defined in `.agent-os/standards/project-conventions.md`:
- File organization patterns
- Naming conventions
- Code style guidelines
- Testing standards
- Git workflow
- AI integration patterns

## 🔧 Configuration

Project settings in `.agent-os/config.yaml`:
- Tech stack definition
- Development scripts
- Standard references
- Instruction mappings

## 🎯 Workflow Examples

### Adding a New Feature

1. **Plan the feature:**
   - Review technical-spec.md
   - Update tasks.md with subtasks

2. **Follow TDD approach:**
   ```typescript
   // Write tests first
   // Then implement
   // Verify tests pass
   ```

3. **Use project patterns:**
   - Component structure from conventions
   - API patterns from technical spec
   - Testing approach from standards

### Fixing a Bug

1. **Write failing test:**
   - Reproduce the bug in test
   - Define expected behavior

2. **Fix implementation:**
   - Follow code style guidelines
   - Update related tests

3. **Update documentation:**
   - Note fix in relevant docs
   - Update task status

## 🔗 Integration with Global Agent OS

This project Agent OS extends the global installation at `~/.agent-os/`:
- Uses global best practices
- Uses global code style standards
- Adds project-specific conventions
- Maintains consistent methodology

## 💡 Tips

1. **Always check tasks.md** before starting work
2. **Reference technical-spec.md** for implementation details
3. **Follow project-conventions.md** for consistency
4. **Update documentation** as you work
5. **Use TDD approach** for all features

## 📚 Resources

- Global Agent OS: `~/.agent-os/`
- Project Agent OS: `.agent-os/`
- Warp Agent Guide: `~/AGENT_OS_WARP_GUIDE.md`

## 🤝 Contributing

When contributing to this project:
1. Follow all conventions in `.agent-os/standards/`
2. Update `.agent-os/docs/tasks.md` for task tracking
3. Keep `.agent-os/docs/technical-spec.md` current
4. Write tests before implementation
5. Ensure all tests pass before committing