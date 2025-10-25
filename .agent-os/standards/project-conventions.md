# Project-Specific Conventions for rent-prompts-app

## File Organization

### Frontend Structure
```
app/
├── (mainapp)/        # Main application routes
├── (auth)/           # Authentication routes
├── api/              # API routes
└── layout.tsx        # Root layout
```

### Component Conventions
- Place reusable components in `/components`
- Use `/components/ui` for base UI components (Shadcn)
- Create feature-specific components in feature folders
- Follow component/index.tsx pattern for complex components

### Naming Conventions
- **Components**: PascalCase (e.g., `UserProfile.tsx`)
- **Utilities**: camelCase (e.g., `formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_ENDPOINTS`)
- **CSS Classes**: kebab-case with Tailwind utilities
- **API Routes**: kebab-case (e.g., `/api/user-profile`)

## Code Style Specific to This Project

### React Components
```typescript
// Use function components with TypeScript
export const ComponentName: FC<Props> = ({ prop1, prop2 }) => {
  // Hooks at the top
  const [state, setState] = useState<Type>(initial);
  
  // Effects after state
  useEffect(() => {
    // Effect logic
  }, [dependencies]);
  
  // Event handlers before return
  const handleEvent = () => {
    // Handler logic
  };
  
  return (
    <div className="tailwind-classes">
      {/* JSX */}
    </div>
  );
};
```

### Payload CMS Collections
- Define collections in `/payload/collections/`
- Use TypeScript interfaces for collection types
- Keep access control functions in separate files
- Use hooks for business logic

### API Integration Patterns
```typescript
// Use server actions when possible (Next.js 13+)
'use server';

export async function serverAction(data: FormData) {
  // Server-side logic
}

// For client-side API calls
const fetchData = async () => {
  try {
    const response = await fetch('/api/endpoint');
    if (!response.ok) throw new Error('Failed');
    return await response.json();
  } catch (error) {
    console.error('Error:', error);
    // Handle error appropriately
  }
};
```

## Testing Standards

### Test File Locations
- Unit tests: Same directory as component with `.test.tsx` suffix
- Integration tests: `/tests/integration/`
- E2E tests: `/tests/e2e/`

### Test Structure
```typescript
describe('ComponentName', () => {
  it('should render correctly', () => {
    // Test implementation
  });
  
  it('should handle user interaction', () => {
    // Test implementation
  });
});
```

## State Management

### Zustand Stores
- Define stores in `/lib/stores/`
- Use TypeScript interfaces for state shape
- Keep actions separate from state definition

### Context Usage
- Use Context for cross-cutting concerns only
- Prefer props drilling for 1-2 levels
- Consider Zustand for complex state

## Database Conventions

### MongoDB Collections
- Use plural names (e.g., `users`, `prompts`)
- Define schemas with TypeScript
- Use indexes for frequently queried fields

### Payload CMS Fields
- Use descriptive field names
- Group related fields
- Add proper validation rules
- Use localized fields where needed

## Performance Guidelines

### Image Optimization
- Use Next.js Image component
- Implement lazy loading
- Store images in S3 via Payload plugin

### Code Splitting
- Use dynamic imports for heavy components
- Implement route-based splitting
- Lazy load modal content

### Caching Strategy
- Use Next.js caching features
- Implement Redis for session management (if needed)
- Cache API responses appropriately

## Security Practices

### Environment Variables
- Never commit `.env` files
- Use `.env.example` for documentation
- Validate all environment variables on startup

### API Security
- Implement rate limiting
- Use proper authentication (NextAuth)
- Validate all inputs
- Sanitize user-generated content

## Git Workflow

### Branch Naming
- `feature/description` for new features
- `fix/description` for bug fixes
- `chore/description` for maintenance

### Commit Messages
- Use conventional commits format
- Start with type: feat, fix, docs, style, refactor, test, chore
- Keep messages concise but descriptive

### Pull Request Process
1. Create feature branch from `Platform-Revamp`
2. Make changes following these conventions
3. Test thoroughly
4. Create PR with description
5. Address review comments
6. Merge after approval

## AI Integration Guidelines

### Prompt Engineering
- Store prompts as constants
- Version control prompt changes
- Test prompts thoroughly
- Handle API failures gracefully

### API Usage
- Implement retry logic
- Cache responses when appropriate
- Monitor token usage
- Use streaming for long responses

## Deployment Considerations

### Environment-Specific Config
- Separate configs for dev/staging/prod
- Use environment variables for differences
- Test in staging before production

### Build Optimization
- Minimize bundle size
- Optimize images and assets
- Enable compression
- Use CDN for static assets