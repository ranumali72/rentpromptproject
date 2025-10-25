# Rent Prompts Platform — Technical Specification

## 1. Purpose & Scope
- Provide an authoritative description of the current Rent Prompts platform, covering frontend, backend, data, and integrations.
- Align implementation work with project conventions, audit findings, and sprint tasks while highlighting desired target state improvements.
- Serve as a reference for onboarding, feature planning, and regression analysis.

## 2. System Overview
### 2.1 High-Level Architecture
1. **Client**: Next.js 13.5 App Router front-end with Tailwind, shadcn/ui primitives, React Query, and Zustand-managed state.
2. **Application Layer**: Express bootstrap (`expressServer.ts`) initializes Payload CMS, mounts REST routes under `/api2`, and proxies remaining requests to the Next.js handler.
3. **CMS & Data**: Payload CMS backed by MongoDB (Atlas) stores users, products, rapps, bounties, orders, wallet, notifications, chatrooms, and related collections defined in `server/payload-types.ts`.
4. **Integrations**: Authentication via NextAuth, payments through Stripe/Razorpay, AI interactions through OpenAI/Groq stacks, email via Resend, and realtime messaging with Pusher.
5. **Storage & Assets**: Payload media collection backed by S3-compatible storage; static assets served from Next.js `public/` and optimized via Next Image.

### 2.2 Execution Environments
- **Local Development**: `next dev` with optional Express bootstrap; environment variables managed via `dotenv-safe`.
- **Preview/Staging**: Same topology with feature branches; staging environment should mirror production integrations using sandbox credentials.
- **Production**: Express server hosts Payload + Next.js build; CDN (e.g., Vercel Edge or CloudFront) accelerates static delivery; secrets injected through managed environment.

## 3. Architecture Details
### 3.1 Request Lifecycle
1. Incoming HTTPS requests hit Express (`expressServer.ts`).
2. Payload initializes with Express, registering admin panel and CMS REST endpoints.
3. Custom routers in `routes/` and `webhooks/` serve under `/api2` for downloads, user operations, and payment webhooks.
4. Unmatched routes fall back to Next.js via `nextHandler`, executing server components/pages inside `app/`.
5. Client components call either `app/api/*` handlers (server actions) or `/api2/*` endpoints depending on capability needs.

### 3.2 Frontend Modules
- `app/(mainapp)/*`: Core marketplace flows (products, rapps, academy, dashboard, community, spaces).
- `app/(auth)/*` (when present): Authentication routes and verification workflows.
- `components/ui`: shadcn-based primitives constrained to a curated set; `components/{feature}`: feature-scoped UI grouped by domain; `components/shared`: reusable business widgets to be extracted during cleanup.
- Global styling in `app/globals.css`, theming via `next-themes`, layout shells in `app/layout.tsx` and feature-specific `layout.tsx` files.
- Hooks and contexts under `app/hooks`, `app/context`, with Zustand stores in `lib/store` to manage UI state (e.g., sidebar).

### 3.3 Backend & Services
- Express routers: `routes/getRoute.ts`, `routes/userRoute.ts`, download handlers, and webhook processors for Stripe/Razorpay/AI callbacks.
- Payload initialization helpers live in `server/get-payload.ts` and `server/server.ts`; `server/next-utils.ts` coordinates Next app preparation.
- Background logic (e.g., payouts, wallet updates) implemented through Payload collection hooks (`payload/hooks/*`) and service helpers in `services/*`.

### 3.4 Data Model Summary
- Users hold auth metadata, balances, followers, purchase history, and relationships to rapps/privateRapps.
- Products encapsulate sellable assets/prompts with price, media, categorization, rating, and Stripe linkage.
- Additional collections cover bounties, courses, workshops, notifications, chatrooms/messages, wallet, payout, and coupon systems.
- Payload-generated TypeScript types (`server/payload-types.ts`) must remain the source of truth; regenerate via `payload generate:types` after schema changes.

### 3.5 Integrations & External Services
- **Authentication**: NextAuth v4 with credential + OAuth providers; sessions stored as JWT in httpOnly cookies; bcrypt hashing for credentials; roadmap includes 2FA and session hardening.
- **Payments**: Stripe PaymentIntent and Razorpay Order flows with webhook verification; orders recorded in Payload collections and wallet balances adjusted accordingly.
- **AI Services**: OpenAI through `ai` SDK and Langchain/Ollama modules for generation, streaming, and analysis; request retries, timeouts, and token usage monitoring enforced via helpers in `lib`.
- **Messaging & Email**: Pusher channels support realtime notifications/chat; Resend + React Email components handle transactional email delivery.

## 4. Feature Domains & Responsibilities
| Domain | Primary Modules | Key Collections | Notes |
| --- | --- | --- | --- |
| Authentication & Profiles | `app/(auth)`, `components/Auth`, `userStore` | `users` | Includes onboarding, profile editing, verification, and security flows. |
| Marketplace & Prompts | `app/(mainapp)/products`, `components/product*` | `products`, `category`, `tags`, `purchases` | Supports listing, filtering, preview, purchase, and ratings. |
| Rapps & AI Apps | `app/(mainapp)/rapps`, `components/Rapp*` | `rapps`, `privateRapps`, `rappsPurchases` | Handles app discovery, like/save, access control, and downloads. |
| Academy & Courses | `app/(mainapp)/academy`, `components/academy` | `courses`, `course-orders`, `workshops` | Tied to wallet balances, enrollments, and content delivery. |
| Community & Chat | `app/(mainapp)/community`, `components/commmunity`, `components/chat` | `chatrooms`, `messages`, `notifications` | Integrates Pusher for realtime updates. |
| Payments & Wallet | `components/PayoutForm`, `components/UserBalance`, `routes/webhooks` | `orders`, `wallet`, `payout` | Stripe/Razorpay settlement, payout tracking, credit consumption. |

## 5. Cross-Cutting Concerns
### 5.1 Security
- Validate all inputs with Zod schemas in `lib/validators` or route-local schemas; sanitize markdown rendering using `rehype-sanitize` and `escape-html`.
- Enforce rate limiting on public endpoints using middleware (planned central module) to mitigate abuse; align with audit recommendation for API hardening.
- Manage secrets with `dotenv-safe`; never commit `.env` files; verify required variables on boot.
- Apply RBAC through Payload access control rules; future work to consolidate role checks across Next.js server actions.

### 5.2 Performance & Observability
- Adopt audit remediation: remove unused/duplicate components, prioritize server components, lazy-load heavy UI (`dynamic()`), and enable ISR or caching layers for read-heavy pages.
- Use React Query caching for client data; plan Redis cache for API responses where applicable.
- Instrument the app with Sentry or equivalent for error tracking, and capture Web Vitals for performance baselines.

### 5.3 Internationalization & Localization
- `react-i18next` provides localized strings; ensure new features register namespaces, provide default translations, and respect language switcher state.

### 5.4 Accessibility & UX
- Leverage shadcn/ui primitives for accessible defaults; ensure keyboard navigation, ARIA labels, and color contrast compliance.
- Provide skeleton loaders and motion-reduced fallbacks consistent with audit performance guidance.

## 6. Testing & Quality Assurance
- Follow TDD workflow from `setup-feature.md`: author tests before feature implementation.
- **Unit Tests**: colocate `.test.ts(x)` files with components and utilities; cover UI behavior, validation logic, and store actions.
- **Integration Tests**: place under `app/api/**/__tests__` or `tests/integration`; use supertest/Next test utilities against mocked Payload services.
- **E2E Tests**: Playwright (preferred) to cover authentication, purchase, AI generation, and community interactions.
- CI should run `yarn lint` and the scoped test suite; establish coverage thresholds for critical modules.

## 7. Development Workflow & Standards
- Structure follows `project-conventions.md`: PascalCase components, camelCase utilities, plural Mongo collections, and feature-focused directories.
- Branch naming: `feature/*`, `fix/*`, `chore/*`; commits use Conventional Commit prefixes.
- Before merging, ensure tests pass, lint is clean, and relevant docs/tasks are updated.
- Component governance: limit `components/ui` to core primitives (≤20); relocate business-specific widgets into `components/{feature}` or `components/shared`; delete `components/rent copy` and other legacy dirs as part of cleanup epic.

## 8. Roadmap Alignment
- Sprint tasks in `.agent-os/docs/tasks.md` map to this spec: authentication enhancements, prompt management revamp, payment integration, AI optimization, and community features.
- Audit remediation runs in parallel, targeting bundle reduction, SSR adoption, and SEO improvements.
- Future phases include real-time collaboration, advanced analytics dashboards, and mobile extensions; these depend on stabilizing current architecture and reducing technical debt.

## 9. Open Items & Assumptions
- Confirm final production hosting model (Vercel vs self-managed Express) to finalize deployment checklist.
- Document Groq/Ollama usage patterns and fallback strategies when external AI providers rate-limit.
- Define monitoring stack (Sentry, LogRocket, Prometheus) and ensure observability budget is captured in infra planning.
- Establish automated bundle and dependency analysis to maintain component governance goals.

## 10. Appendices
### 10.1 Component Cleanup Plan
1. Remove 50 unused components outlined in the audit.
2. Consolidate duplicate implementations (cards, steps, rent components).
3. Extract shared primitives into `components/shared` and enforce lint rules preventing ad-hoc duplicates.
4. Introduce bundle analysis reporting in CI to monitor regressions.

### 10.2 Environment Matrix
| Tier | Domain | Key Differences |
| --- | --- | --- |
| Development | `localhost` | Uses local Mongo/Redis (optional), mock payment keys, verbose logging. |
| Staging | `<pending>` | Mirrors production integrations with sandbox keys; gated access for QA. |
| Production | `<pending>` | Hardened secrets, CDN-enabled asset delivery, monitoring and alerting enabled. |

