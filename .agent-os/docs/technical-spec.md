# Technical Specification - Rent Prompts Platform

## Architecture Overview

### System Architecture
```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   App Dir   │  │  Components  │  │   Public     │  │
│  │   Routes    │  │   (Shadcn)   │  │   Assets     │  │
│  └─────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                  API Layer (Next.js API)                 │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Routes    │  │  Middleware  │  │   Services   │  │
│  └─────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                   Backend Services                       │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Payload CMS │  │   Express    │  │      AI      │  │
│  │             │  │    Server    │  │ Integrations │  │
│  └─────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                    Data Layer                            │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   MongoDB   │  │   AWS S3     │  │    Redis     │  │
│  │             │  │   (Media)    │  │   (Cache)    │  │
│  └─────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Core Features Implementation

### 1. Authentication System

#### Technical Approach
- **Library**: NextAuth.js v4
- **Providers**: Credentials, Google OAuth, GitHub OAuth
- **Session Storage**: JWT with secure httpOnly cookies
- **Password Hashing**: bcrypt with salt rounds = 10

#### Database Schema
```typescript
interface User {
  _id: ObjectId;
  email: string;
  password?: string; // Optional for OAuth users
  name: string;
  image?: string;
  provider: 'credentials' | 'google' | 'github';
  role: 'user' | 'creator' | 'admin';
  emailVerified?: Date;
  twoFactorEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. Prompt Management

#### Technical Approach
- **Storage**: MongoDB with Payload CMS
- **Search**: MongoDB text indexes + Fuse.js for client-side
- **Categories**: Hierarchical taxonomy system
- **Versioning**: Maintain prompt history with timestamps

#### Database Schema
```typescript
interface Prompt {
  _id: ObjectId;
  title: string;
  description: string;
  content: string;
  category: Category[];
  tags: string[];
  author: User;
  price: number;
  currency: 'USD' | 'INR';
  aiModel: 'gpt-4' | 'gpt-3.5' | 'claude' | 'custom';
  parameters?: {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
  };
  stats: {
    views: number;
    purchases: number;
    rating: number;
    reviews: number;
  };
  status: 'draft' | 'published' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}
```

### 3. Payment Processing

#### Stripe Integration
```typescript
// Payment flow
1. Create PaymentIntent on server
2. Confirm payment on client
3. Webhook handling for events
4. Update user purchases and credits
```

#### Razorpay Integration
```typescript
// Alternative payment for Indian users
1. Create Order via Razorpay API
2. Handle payment on client
3. Verify signature on server
4. Process webhook callbacks
```

### 4. AI Integration Layer

#### OpenAI Configuration
```typescript
const openaiConfig = {
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG,
  defaultModel: 'gpt-4-turbo-preview',
  timeout: 30000,
  maxRetries: 3,
  rateLimit: {
    requests: 100,
    period: 60000 // 1 minute
  }
};
```

#### Streaming Implementation
```typescript
// Server-sent events for streaming
export async function streamCompletion(prompt: string) {
  const stream = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });
  
  // Return readable stream
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });
}
```

## API Endpoints

### REST API Structure
```
/api/auth/
  - POST   /login
  - POST   /register
  - POST   /logout
  - GET    /session
  
/api/prompts/
  - GET    /           # List prompts
  - GET    /:id        # Get single prompt
  - POST   /           # Create prompt
  - PUT    /:id        # Update prompt
  - DELETE /:id        # Delete prompt
  - POST   /:id/purchase
  
/api/users/
  - GET    /profile
  - PUT    /profile
  - GET    /purchases
  - GET    /created-prompts
  
/api/ai/
  - POST   /generate
  - POST   /stream
  - POST   /analyze
  
/api/payments/
  - POST   /create-intent
  - POST   /confirm
  - POST   /webhook
```

## Performance Optimization

### Caching Strategy
1. **Static Pages**: ISR with 60s revalidation
2. **API Responses**: Redis cache with TTL
3. **Database Queries**: MongoDB query optimization
4. **Images**: Next.js Image optimization + CDN

### Code Splitting
```typescript
// Dynamic imports for heavy components
const EditorComponent = dynamic(
  () => import('@/components/Editor'),
  { 
    loading: () => <Skeleton />,
    ssr: false 
  }
);
```

### Database Indexing
```javascript
// MongoDB indexes
db.prompts.createIndex({ title: "text", description: "text" });
db.prompts.createIndex({ category: 1, status: 1 });
db.prompts.createIndex({ author: 1, createdAt: -1 });
db.users.createIndex({ email: 1 }, { unique: true });
```

## Security Measures

### Input Validation
```typescript
// Zod schemas for validation
const promptSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(500),
  content: z.string().min(20).max(10000),
  price: z.number().min(0).max(1000),
  category: z.array(z.string()),
});
```

### Rate Limiting
```typescript
// API rate limiting
const rateLimiter = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests
  standardHeaders: true,
  legacyHeaders: false,
};
```

### Content Security
- XSS protection via sanitization
- CSRF tokens for state-changing operations
- SQL injection prevention (using MongoDB)
- Environment variable validation

## Deployment Architecture

### Production Environment
```yaml
Services:
  - Next.js App: Vercel / AWS Amplify
  - Database: MongoDB Atlas
  - Media Storage: AWS S3
  - CDN: CloudFront / Vercel Edge
  - Monitoring: Sentry / LogRocket
```

### Scaling Considerations
1. Horizontal scaling for Next.js instances
2. MongoDB replica sets for high availability
3. Redis cluster for distributed caching
4. CDN for global content delivery
5. Queue system for background jobs

## Testing Strategy

### Unit Testing
```typescript
// Jest + React Testing Library
describe('PromptCard', () => {
  it('renders prompt information correctly', () => {
    // Test implementation
  });
});
```

### Integration Testing
```typescript
// API endpoint testing
describe('POST /api/prompts', () => {
  it('creates a new prompt with valid data', async () => {
    // Test implementation
  });
});
```

### E2E Testing
```typescript
// Playwright tests
test('user can purchase a prompt', async ({ page }) => {
  // E2E test flow
});
```

## Monitoring & Analytics

### Application Monitoring
- Error tracking: Sentry
- Performance: Web Vitals
- User analytics: Google Analytics / Mixpanel
- Custom metrics: Prometheus

### Logging Strategy
```typescript
const logger = {
  info: (message: string, meta?: any) => {},
  error: (message: string, error?: Error) => {},
  warn: (message: string, meta?: any) => {},
  debug: (message: string, meta?: any) => {},
};
```

## Future Enhancements

### Phase 2 Features
1. Real-time collaboration
2. Prompt marketplace
3. AI model fine-tuning
4. Advanced analytics dashboard
5. Mobile application

### Technical Debt
1. Migrate to Next.js 14 App Router fully
2. Implement GraphQL API
3. Add WebSocket support
4. Optimize bundle size
5. Implement micro-frontends