---
description: Instructions for setting up a new feature in rent-prompts-app
version: 1.0
---

# Setup New Feature

## Overview
Steps to implement a new feature following the project's architecture and standards.

<process_flow>

<step number="1" name="feature_planning">

### Step 1: Feature Planning

<planning_checklist>
  - [ ] Define feature requirements
  - [ ] Check technical-spec.md for relevant patterns
  - [ ] Identify affected components
  - [ ] Plan database schema changes
  - [ ] List API endpoints needed
  - [ ] Consider security implications
</planning_checklist>

</step>

<step number="2" name="create_structure">

### Step 2: Create File Structure

```bash
# For a new feature called "feature-name"

# Frontend structure
app/(mainapp)/feature-name/
├── page.tsx              # Main page component
├── layout.tsx            # Layout if needed
└── components/           # Feature-specific components

components/feature-name/
├── index.tsx            # Main component export
├── FeatureComponent.tsx # Feature components
└── types.ts            # TypeScript types

# Backend structure
app/api/feature-name/
├── route.ts            # API routes
└── [id]/
    └── route.ts        # Dynamic routes

lib/feature-name/
├── actions.ts          # Server actions
├── utils.ts           # Utility functions
└── types.ts          # Shared types
```

</step>

<step number="3" name="implement_tests">

### Step 3: Write Tests First (TDD)

<test_creation>
```typescript
// components/feature-name/__tests__/FeatureComponent.test.tsx
import { render, screen } from '@testing-library/react';
import { FeatureComponent } from '../FeatureComponent';

describe('FeatureComponent', () => {
  it('should render correctly', () => {
    render(<FeatureComponent />);
    expect(screen.getByRole('...')).toBeInTheDocument();
  });
  
  it('should handle user interaction', async () => {
    // Test user interactions
  });
});

// app/api/feature-name/__tests__/route.test.ts
describe('Feature API', () => {
  it('should handle GET requests', async () => {
    // Test GET endpoint
  });
  
  it('should validate POST data', async () => {
    // Test POST with validation
  });
});
```
</test_creation>

</step>

<step number="4" name="implement_backend">

### Step 4: Implement Backend

<backend_implementation>
1. **Define Payload Collection** (if needed):
```typescript
// payload/collections/FeatureName.ts
import { CollectionConfig } from 'payload/types';

export const FeatureName: CollectionConfig = {
  slug: 'feature-name',
  fields: [
    // Define fields
  ],
  access: {
    // Define access control
  },
};
```

2. **Create API Routes**:
```typescript
// app/api/feature-name/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Implementation
}

export async function POST(request: NextRequest) {
  // Implementation with validation
}
```

3. **Add Server Actions**:
```typescript
// lib/feature-name/actions.ts
'use server';

export async function createFeature(data: FormData) {
  // Server-side logic
}
```
</backend_implementation>

</step>

<step number="5" name="implement_frontend">

### Step 5: Implement Frontend

<frontend_implementation>
1. **Create Main Component**:
```typescript
// components/feature-name/FeatureComponent.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export const FeatureComponent = () => {
  // Component implementation
  return (
    <div className="container mx-auto p-4">
      {/* Component JSX */}
    </div>
  );
};
```

2. **Create Page Route**:
```typescript
// app/(mainapp)/feature-name/page.tsx
import { FeatureComponent } from '@/components/feature-name';

export default function FeaturePage() {
  return <FeatureComponent />;
}
```

3. **Add to Navigation** (if needed):
Update navigation components to include the new feature
</frontend_implementation>

</step>

<step number="6" name="integrate_ai">

### Step 6: AI Integration (if applicable)

<ai_integration>
```typescript
// lib/feature-name/ai-integration.ts
import { openai } from '@/lib/openai';

export async function processWithAI(input: string) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: input }],
  });
  
  return response.choices[0].message.content;
}
```
</ai_integration>

</step>

<step number="7" name="verify_tests">

### Step 7: Verify All Tests Pass

```bash
# Run all tests
yarn test

# Run specific feature tests
yarn test feature-name

# Run with coverage
yarn test --coverage
```

</step>

<step number="8" name="update_documentation">

### Step 8: Update Documentation

<documentation_updates>
  - [ ] Update technical-spec.md with new feature details
  - [ ] Add API documentation
  - [ ] Update README if needed
  - [ ] Add inline code comments
  - [ ] Update tasks.md to mark as complete
</documentation_updates>

</step>

</process_flow>

## Checklist

### Pre-Implementation
- [ ] Feature requirements defined
- [ ] Technical approach approved
- [ ] Database schema designed
- [ ] API contracts defined

### Implementation
- [ ] Tests written first
- [ ] Backend implemented
- [ ] Frontend implemented
- [ ] Integration complete
- [ ] All tests passing

### Post-Implementation
- [ ] Code reviewed
- [ ] Documentation updated
- [ ] Performance tested
- [ ] Security validated
- [ ] Deployed to staging