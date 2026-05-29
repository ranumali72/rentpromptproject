# RentPrompts — Pricing Page Revamp Research Doc

> **Purpose:** Complete feature-by-feature breakdown of all tiers for the pricing page redesign.  
> **Reference style:** Yousign-style "Compare Plans" table — rows = features, columns = tiers.  
> **Source:** Live codebase exploration (frontend + backend + rentprompts.ai), May 2026.

---

## 1. Platform Currency — Joules

| Fact | Value |
|------|-------|
| What is a Joule? | Platform credit / internal currency |
| 1 Joule = | ₹1 INR |
| 1 USD = | 85 Joules |
| 0.012 USD = | 1 Joule |
| Joules on Signup (FREE) | **25 Joules** |
| Minimum Payout | **500 Joules** |
| Payment Gateways | Razorpay, PhonePe |

---

## 2. Plan Tiers — Overview

RentPrompts operates across **two platforms** that share the same user account and joule balance:

| Platform | URL | Plans Available |
|----------|-----|-----------------|
| Marketplace & Generate | rentprompts.com | Free → Starter → Creator → Enterprise |
| AI Studio & Bounties | rentprompts.ai | Free → Professionals → Enterprises |

> Both platforms share the same Joule wallet. Tiers are effectively the same — different naming on the two sites.

---

## 3. Tier Comparison Table — Core Plans

| Feature | 🆓 Free | 🟡 Starter / Professionals | 🔥 Creator *(Best)* | 🏢 Enterprise |
|---------|---------|---------------------------|----------------------|---------------|
| **Price** | ₹0 / $0 | Pay-as-you-go (Joule packs) | Pay-as-you-go (Joule packs, more value) | Custom / Contact Sales |
| **Joules on Signup** | **25 FREE** | — | — | — |
| **Joule Packages** | — | Starter-tier packs (lower amounts) | Creator-tier packs (mid–high amounts) | Enterprise-tier packs (large amounts) |
| **Credit Card Required** | ❌ No | ✅ Yes | ✅ Yes | ✅ Yes |
| **Button CTA** | Sign Up Now | Buy / Recharge | Buy / Recharge | Contact Sales |
| **Support** | Community (Discord) | Community | Priority Community | Dedicated |

---

## 4. Joule Top-Up Packs

Packages are dynamic (fetched from DB via `/api/prices`). Structured in 3 tiers of 4 packages each:

| Pack Tier | Package Index | Who it targets |
|-----------|--------------|----------------|
| Starter Packs | 0–3 | Light users, occasional generators |
| Creator Packs | 4–7 | Active creators, regular generators |
| Enterprise Packs | 8–11 | Heavy users, businesses |

**How price is calculated:**
```
basePriceINR   = numberOfJoules (1:1 ratio)
discountAmount = basePriceINR × (discount% / 100)
priceAfterDisc = basePriceINR − discountAmount
taxAmount      = priceAfterDisc × (tax% / 100)
totalPaid      = priceAfterDisc + taxAmount
joulesReceived = numberOfCoins + (numberOfCoins × discount% / 100)  [bonus joules included]
```

> **Note:** Discount gives **extra joules** (not just price reduction). Tax default ≈ 18%.

**Custom recharge also available:** User can type any amount in ₹ → converted to joules at 1:1.

---

## 5. Generation Types — What Can Be Generated

| Type | Route | Status | Description |
|------|-------|--------|-------------|
| **Text / Chat** | `/generate/chatgpt` | ✅ Available | LLM chat, code, narratives |
| **Image** | `/generate/image` | ✅ Available | Text-to-image, image-to-image |
| **Video** | `/generate/video` | ✅ Available | Text-to-video, image-to-video |
| **Music / Audio** | `/generate/audio` | ✅ Available | Music, speech, sound |
| **3D** | Coming Soon | 🔜 Planned | 3D object/scene generation |

---

## 6. Model Pricing Types — How Joules Are Deducted

Models are stored in the database (dynamic). Three pricing mechanisms exist:

### 6a. Fixed Cost Models
```
Joules deducted = model.cost (flat per generation)
```
- Most image, video, audio models use this
- Example: a model might cost 10 Joules per image

### 6b. Token-Based Models (Text/LLM)
```
Joules = (inputTokens × inputTokenRate / 1000) + (outputTokens × outputTokenRate / 1000)
Rate stored in USD per 1000 tokens → converted to Joules at 85:1
```

### 6c. Time-Based Models (Audio / Video)
```
Joules = durationInSeconds × costPerSecond
```

### Free Trial Lock
- During free trial (freeGenerationsRemaining > 0): **only models costing ≤ 5 coins** are accessible
- Error shown if user tries higher-cost model: *"Only models costing 5 coins or less are available on free trial"*

---

## 7. Model Providers on Platform

| Provider | Model Types |
|----------|-------------|
| **OpenAI** | GPT text, DALL·E image |
| **Anthropic** | Claude text/vision |
| **Google** | Gemini text/vision |
| **Groq** | Fast inference text |
| **Meta** | Llama text |
| **Mistral** | Mistral text |
| **Qwen** | Qwen text |
| **DeepSeek** | DeepSeek text |
| **Cohere** | Cohere text |
| **Replicate** | Flux, Runway, SDXL image/video |
| **Fal AI** | Image generation |
| **Runway** | Video generation |
| **OpenRouter** | Multi-model aggregator |

---

## 8. Free Tier — Detailed Limits

| Limit | Value | Field tracked |
|-------|-------|---------------|
| Joules on signup | **25 Joules** | `users.coinBalance` |
| Max free text generations | **5 generations** | `MAX_FREE_COUNTS = 5` |
| Free text token allowance | **250,000 tokens** | `users.freeTextTokensUsed` |
| Free image generations | **2 images** | `users.freeImageGenerationsUsed` |
| Models accessible (free trial) | Only ≤ 5 coin models | `freeGenerationsRemaining` check |
| Guest session token limit | 250,000 tokens | `GUEST_TOKEN_LIMIT` |
| Guest cooldown between messages | 3 seconds | `GUEST_TURN_COOLDOWN_MS` |
| Guest max message length | 3,000 characters | `GUEST_MAX_MESSAGE_LENGTH` |
| Guest new sessions per IP/day | 3 | `GUEST_DAILY_IP_SESSION_LIMIT` |

---

## 9. Feature Comparison by Tier — Full Table

### 9a. Generate (AI Models)

| Feature | Free | Starter | Creator | Enterprise |
|---------|------|---------|---------|------------|
| Text Generation | ✅ (≤5J models only, 5 free gen) | ✅ All models | ✅ All models | ✅ All models |
| Image Generation | ✅ (≤5J models, 2 free) | ✅ All models | ✅ All models | ✅ All models |
| Video Generation | ✅ (≤5J models) | ✅ All models | ✅ All models | ✅ All models |
| Music/Audio Generation | ✅ (≤5J models) | ✅ All models | ✅ All models | ✅ All models |
| 3D Generation | 🔜 Coming Soon | 🔜 | 🔜 | 🔜 |
| Multi-model comparison (Arena) | ✅ | ✅ | ✅ | ✅ |
| Advanced model settings | ✅ | ✅ | ✅ | ✅ |
| Vision / Image input models | ✅ | ✅ | ✅ | ✅ |
| Video input models | ✅ | ✅ | ✅ | ✅ |
| Download generated output | ✅ | ✅ | ✅ | ✅ |
| Share generated output | ✅ | ✅ | ✅ | ✅ |

### 9b. Marketplace & Assets

| Feature | Free | Starter | Creator | Enterprise |
|---------|------|---------|---------|------------|
| Browse marketplace | ✅ | ✅ | ✅ | ✅ |
| Buy prompts & assets | ✅ (need Joules) | ✅ | ✅ | ✅ |
| List prompts & assets for sale | ✅ | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Sell digital products (bundles, e-books, code, datasets) | ✅ | ✅ | ✅ | ✅ |
| Priority listing & featured spots | ❌ | ❌ | ✅ | ✅ |
| Custom branding on listings | ❌ | ❌ | ✅ | ✅ |
| Bulk operations & automation | ❌ | ❌ | ✅ | ✅ |

### 9c. AI Apps (RAPPs)

| Feature | Free | Starter | Creator | Enterprise |
|---------|------|---------|---------|------------|
| Browse & use public AI Apps | ✅ | ✅ | ✅ | ✅ |
| Create public AI Apps | ✅ | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Create private AI Apps | ✅ | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Sell AI Apps (earn Joules per run) | ✅ | ✅ | ✅ | ✅ |
| WhatsApp Bot Apps | ✅ | ✅ | ✅ | ✅ |
| API access for AI App integrations | ❌ | ❌ | ✅ | ✅ |
| Custom AI Models & Apps | ❌ | ❌ | ❌ | ✅ |
| Fine-tune your models | ❌ | ❌ | ❌ | ✅ |
| Business process automation | ❌ | ❌ | ❌ | ✅ |

### 9d. Bounties (rentprompts.ai)

| Feature | Free | Starter/Professionals | Creator | Enterprise |
|---------|------|----------------------|---------|------------|
| Browse bounties | ✅ | ✅ | ✅ | ✅ |
| Apply to bounties | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Create bounties | ✅ | ✅ | ✅ Unlimited | ✅ Unlimited |
| Bounty AI Agent (free sessions) | **3 free sessions** | 3 free | 3 free | 3 free |
| Earn Joules by winning bounties | ✅ | ✅ | ✅ | ✅ |
| Min bounty budget to post | 500 Joules | 500 Joules | 500 Joules | 500 Joules |
| Bounty AI Agent — buy extra sessions | ❌ (buy needed) | ✅ (buy packs) | ✅ (buy packs) | ✅ (buy packs) |

#### Bounty Agent Session Packages (Paid)
| Package | Sessions | Cost (Joules) | Cost (INR) |
|---------|----------|--------------|------------|
| Starter | 3 sessions | **50 Joules** | ₹50 |
| Pro | 5 sessions | **75 Joules** | ₹75 |
| Elite | 10 sessions | **100 Joules** | ₹100 |

#### Bounty Types
- Artificial Intelligence (AI)
- Blockchain
- Mobile Application
- Machine Learning (ML)
- Web Application

#### Bounty Tags
AI/ML · Assets · Blockchain · Backend · Bug · Chatbot · Design · Finetuning · Frontend · Fullstack · Prompt · Testing · UI/UX

### 9e. Analytics & Insights

| Feature | Free | Starter | Creator | Enterprise |
|---------|------|---------|---------|------------|
| Basic usage stats | ✅ | ✅ | ✅ | ✅ |
| Advanced analytics dashboard | ❌ | ❌ | ✅ | ✅ |
| Early access to new features | ❌ | ❌ | ✅ | ✅ |
| AI Consulting Services | ❌ | ❌ | ❌ | ✅ |
| Branding assets creation | ❌ | ❌ | ❌ | ✅ |
| Lead generation support | ❌ | ❌ | ❌ | ✅ |
| Onboard & collaborate with team | ❌ | ❌ | ❌ | ✅ |
| Dedicated support | ❌ | ❌ | ❌ | ✅ |

### 9f. Community & Learning

| Feature | Free | Starter | Creator | Enterprise |
|---------|------|---------|---------|------------|
| Access all blogs | ✅ | ✅ | ✅ | ✅ |
| Create & publish blogs | ✅ | ✅ | ✅ | ✅ |
| Browse courses | ✅ | ✅ | ✅ | ✅ |
| Create & sell courses | ✅ | ✅ | ✅ | ✅ |
| Discord community | ✅ | ✅ | ✅ | ✅ |
| Ad-free experience | ✅ | ✅ | ✅ | ✅ |

---

## 10. AI Games — "Say What You See"

Users earn Joules by matching AI-generated images to prompts.

### Free vs Paid Credits in Games
| User Type | Daily Game Credits | Notes |
|-----------|-------------------|-------|
| Guest | 5 credits (one-time) | No daily reset |
| Free (logged in) | **15 credits/day** | Resets daily |
| Premium (paid Joules) | **9,999 credits** | Effectively unlimited |

### Game Difficulty & Credit Cost
| Difficulty | Credits per Round |
|------------|-----------------|
| Easy | 1 credit |
| Medium | 2 credits |
| Hard | 5 credits |

### Game Joule Earning Multiplier
- Base coins earned per correct round
- **Logged-in users: 1.5× bonus** on base coins
- Guest users: base only (no multiplier)

### Paid Game Packs (Buy More Credits)
| Pack | Price (INR/Joules) | Credits | Max Earnable Joules |
|------|--------------------|---------|---------------------|
| Starter Pack | ₹29 (29J) | 10 credits | 70J (10 rounds × 7) |
| Pro Pack | ₹99 (99J) | 40 credits | 280J (40 × 7) |
| Elite Pack | ₹199 (199J) | 100 credits | 700J (100 × 7) |

---

## 11. Earning Joules — All Ways to Earn

| Method | How | Amount |
|--------|-----|--------|
| **Sign up bonus** | Create account | **25 Joules FREE** |
| **Sell on marketplace** | Prompts, assets, products, AI apps | Varies (you set price) |
| **AI App (RAPP) runs** | Others use your app | `appPrice` per run (you set) |
| **WhatsApp bot revenue** | Products synced via WhatsApp | **100%** to creator (2% platform fee) |
| **Win a bounty** | Complete bounty task | Bounty reward amount (min 500J) |
| **Referral program** | Friend makes a purchase | Fixed or 10% of purchase |
| **Milestone bonuses** | Hit referral milestones | 25J / 50J / 100J |
| **Referee bonus** | Use someone's referral code | 25J fixed or 10% of your purchase |
| **AI Games** | Play "Say What You See" | Variable (based on performance) |

---

## 12. Referral & Earn — Full Details

### Referrer Rewards (You referring others)
| Config | Value |
|--------|-------|
| Reward type | Fixed OR Percentage |
| Fixed reward | ~25 Joules per qualifying referral |
| Percentage reward | ~10% of friend's purchase (max 500J cap) |
| Minimum friend purchase to trigger | ~50 Joules |
| Max rewards per referee | Configurable (prevents abuse) |
| Daily reward limit | Configurable (anti-fraud) |

### Referee Bonuses (You joining via referral link)
| Config | Value |
|--------|-------|
| Bonus type | Fixed OR Percentage |
| Fixed bonus | ~25 Joules |
| Percentage bonus | ~10% of your purchase |
| Applied on | First purchase / Every purchase / First N purchases |
| Minimum purchase to get bonus | ~20 Joules |

### Milestone Bonuses (Referrer)
| Milestone | Bonus Joules |
|-----------|-------------|
| 3 successful referrals | **+25 Joules** |
| 5 successful referrals | **+50 Joules** |
| 10 successful referrals | **+100 Joules** |

> Milestone bonuses credited on signup of referred user, not on purchase.

---

## 13. RAPP (AI App) Economics — How Creator Earns

When someone runs your AI App:

```
Customer pays = modelCost + modelCommission + appPrice (you set appPrice)
Creator earns = appPrice (credited instantly to coinBalance)
Platform earns = modelCommission
```

When creator runs their own app:
```
Creator pays = modelCost + modelCommission only
```

**WhatsApp Bot Apps:**
- App usage: Creator gets `appPrice` per run
- Synced product sales: Creator gets **100%**, Platform takes **2% commission**
- Admin product sales: **100% to Platform**

---

## 14. Bounty Budget Planning — AI Agent Intelligence

The Bounty AI Agent helps create scoped project plans. Budget tiers it suggests:

| Budget Option | Calculation |
|--------------|-------------|
| Lean | 75% of target (minimum viable) |
| Standard *(recommended)* | 100% of target |
| Premium | 120% of target (faster/senior delivery) |

**Smart rounding:**
- Budget < 5,000J → rounds to nearest 250
- Budget 5,000–20,000J → rounds to nearest 500
- Budget > 20,000J → rounds to nearest 1,000

**AI collaboration score by task type (reduces estimated hours → reduces cost):**
| Task | AI-assisted hours reduction |
|------|-----------------------------|
| LLM/Prompt work | 75–88% |
| Code generation | 60–75% |
| REST APIs | 45–65% |
| Agent UI/Dashboard | 12–20 hrs total |
| RAG/Vector DB | 18–28 hrs total |
| DevOps | 35–55% |

---

## 15. Payout System

| Rule | Value |
|------|-------|
| Minimum payout threshold | **500 Joules (= ₹500)** |
| How to withdraw | Profile → Payout → Enter payment details |
| Payment timeline | Per selected payment method |
| Available methods | Bank transfer / UPI (configured by user) |

---

## 16. Product Types Available to Sell

| Category | Description |
|----------|-------------|
| Bundle | Collection of assets/prompts |
| Course or Guide | Educational content |
| E-book | Written digital content |
| Code (Agents, Workflows) | AI agent code, automation |
| Dataset | Training or reference data |
| Other Digital Products | Misc digital files |

---

## 17. AI App (RAPP) Categories

3D · Animal · Art · Avatar · Business · Cartoon · Chatbot · Code · Drawing · Fashion · Finance · Food · Games · Graphic Design · Health · Logo · Music · Nature · Pattern · Photography · Prompts · SEO · Sport · Study · Translate · Travel · Vehicle · Wallpaper · Writing

---

## 18. Key Numbers Summary Cheat Sheet

| Metric | Value |
|--------|-------|
| 1 Joule | ₹1 INR |
| 85 Joules | $1 USD |
| Free signup joules | **25J** |
| Free text token limit | **250K tokens** |
| Free image generations | **2 images** |
| Free gen limit (count) | **5 generations** |
| Free model cost cap | **≤ 5 coins/model** |
| Free game credits/day | **15 credits** |
| Free bounty agent sessions | **3 sessions** |
| Min bounty budget | **500J** |
| Min payout | **500J** |
| Referral milestone 1 | 3 refs → **+25J** |
| Referral milestone 2 | 5 refs → **+50J** |
| Referral milestone 3 | 10 refs → **+100J** |
| WhatsApp product commission | **2%** platform, **98%** creator |
| RAPP customer pays | modelCost + commission + appPrice |
| RAPP creator pays | modelCost + commission only |

---

## 19. Enterprise Features (Unique to Enterprise)

| Feature |
|---------|
| AI Consulting Services |
| Branding Assets Creation |
| Lead Generation |
| Create Unlimited Bounties |
| AI App APIs & UI Integrations |
| Unlimited Private AI Apps |
| **Custom AI Models & Apps** |
| **Fine-tune Your Own Models** |
| **Business Process Automation** |
| Dedicated Support |
| Custom Workflows |
| Team Onboarding & Collaboration |
| Secure / Enterprise-grade Models |

---

## 20. File Reference (for Implementation)

| What | File Path |
|------|-----------|
| Tier features (main pricing) | `components/Price/pricingPage.tsx` |
| Pricing tabs UI | `components/PricingTabs.tsx` |
| AI platform pricing page | `rent-prompts-ai/src/app/(frontend)/pricing/pricingComponent.tsx` |
| Checkout flow | `app/(mainapp)/checkout/page.tsx` |
| Joule balance display | `components/UserBalance.tsx` |
| Model dropdown + costs | `components/generate/ModelDropdown.tsx` |
| Image generation page | `components/generate/imagemodelpage.tsx` |
| Video generation page | `components/generate/videomodelpage.tsx` |
| Audio generation page | `components/generate/audiomodelpage.tsx` |
| Refer & earn page | `app/dashboard/refer-and-earn/page.tsx` |
| Bounty package modal | `rent-prompts-ai/src/components/bountysteps/bountybot/BountyPackageModal.tsx` |
| Free tier limits | `payload-backend/src/endpoints/user/freeTier.ts` |
| Game plans + credits | `payload-backend/src/endpoints/game/gamePlans.ts` |
| RAPP joule deduction | `payload-backend/src/endpoints/Purchases/deduct-joules.ts` |
| Referral rewards logic | `payload-backend/src/utilities/referralRewards.ts` |
| Model schema | `payload-backend/src/collections/Models.ts` |
| Model pricing (token rates) | `payload-backend/src/collections/ModelPricing.ts` |
| Platform constants | `constants.ts` (frontend) |
| Backend constants | `payload-backend/src/libs/constants.ts` |
