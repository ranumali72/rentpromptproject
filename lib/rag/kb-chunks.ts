// lib/rag/kb-chunks.ts
// RentPrompts Knowledge Base — split into small, semantically focused chunks for RAG retrieval.
// Each chunk covers ONE topic so vector search finds the most relevant section.

export const KB_CHUNKS = [

  // ── PLATFORM OVERVIEW ──────────────────────────────────
  {
    id: "platform_overview",
    category: "platform",
    content: "RentPrompts is an AI marketplace where creators buy, sell, and earn with AI. Users can sell Prompts, AI Apps (Rapps), Datasets, Models, Assets, Courses, and Blogs. Platform currency is Joules (also called Coins). Creators earn 70% royalty on every sale or rental. Free plan available for all users.",
    metadata: { url: "/", btn: null }
  },
  {
    id: "joules_coins",
    category: "platform",
    content: "Joules and Coins are the same thing — the official RentPrompts platform currency. Used to run AI Apps, purchase Marketplace products, and use generation tools. Earn bonus Joules: Prompt Battle win gives +2 Joules, Community Remix gives original creator +2 Joules. To recharge: click profile avatar → Recharge → choose package on /pricing → instant.",
    metadata: { url: "/pricing", btn: "Recharge Now" }
  },
  {
    id: "earning_overview",
    category: "earn",
    content: "4 ways to earn on RentPrompts ranked easiest to hardest: 1. Refer and Earn — zero effort, share referral link, earn commission → /dashboard/refer-and-earn. 2. Sell Prompts or Assets — upload once, earn 70% royalty forever → /dashboard. 3. Complete Bounties — task-based paid work → rentprompts.ai/bounties. 4. Build AI Apps (Rapps) — highest passive income, earn Joules per run → /dashboard. All creators earn 70% royalty on every sale.",
    metadata: { url: "/dashboard/refer-and-earn", btn: "Start Earning" }
  },

  // ── HOW TO FLOWS ───────────────────────────────────────
  {
    id: "how_to_sell",
    category: "howto",
    content: "How to sell a product on RentPrompts. Step 1: Click the Sell button top-right of any page goes to /dashboard. Step 2: On Dashboard find the create or publish options. Step 3: Fill in product details title description category files price. Step 4: Click Publish. Step 5: Your product appears in /marketplace. Earn 70% royalty on every sale.",
    metadata: { url: "/dashboard", btn: "Start Selling" }
  },
  {
    id: "how_to_create_ai_app",
    category: "howto",
    content: "How to create and sell an AI App also called Rapp on RentPrompts. Step 1: Click the Sell button top-right goes to /dashboard. Step 2: On Dashboard choose to create a new AI App. Step 3: Add name description define inputs and outputs. Step 4: Set Joules per run how much users pay each time they run your app. Step 5: Click Publish and App appears in /ai-apps. Earn 70% royalty on every run.",
    metadata: { url: "/dashboard", btn: "Create AI App" }
  },
  {
    id: "how_to_payout",
    category: "howto",
    content: "How to withdraw earnings payout on RentPrompts. Desktop: Click profile avatar top-right then select Payout from dropdown. Mobile: Tap profile avatar then tap Payout. Step 1: Click or tap your profile avatar top-right. Step 2: Select Payout from the dropdown menu. Step 3: View your available earnings balance. Step 4: Select your preferred payment method. Step 5: Click Request Payout. Step 6: Confirmation sent to your registered email. Login required creators only.",
    metadata: { url: "/payout", btn: "Go to Payout" }
  },
  {
    id: "how_to_recharge",
    category: "howto",
    content: "How to recharge Joules or Coins wallet on RentPrompts. Step 1: Click or tap your profile avatar top-right. Step 2: Click or tap Recharge next to your current Joule balance. Step 3: Choose a Joule package on /pricing and complete payment. Step 4: Joules are added to your wallet instantly. Bonus ways to earn Joules: Prompt Battle win gives plus 2 Joules. Community Remix gives plus 2 Joules to original creator.",
    metadata: { url: "/pricing", btn: "Recharge Now" }
  },
  {
    id: "how_to_buy",
    category: "howto",
    content: "How to buy or purchase a product on RentPrompts marketplace. Step 1: Go to /marketplace. Step 2: Browse or search for what you want. Step 3: Click on an item to view its detail page. Step 4: Click the Buy button on the detail page. Step 5: Pay using your Joule balance. Step 6: Access your purchase from /purchases.",
    metadata: { url: "/marketplace", btn: "Browse Marketplace" }
  },
  {
    id: "how_to_find_bounty",
    category: "howto",
    content: "How to find and complete a bounty to earn money on RentPrompts. Step 1: Click AI Studio in the top navigation on Desktop or tap hamburger menu then AI Studio on Mobile. Step 2: Click Bounties in the top menu. Step 3: Browse open bounties and filter by category AI Blockchain Mobile ML or Web. Step 4: Click any bounty to read the full requirements. Step 5: Submit your work through the bounty page. Step 6: Get paid when the buyer accepts your submission.",
    metadata: { url: "https://rentprompts.ai/bounties", btn: "Browse Bounties" }
  },
  {
    id: "how_to_post_bounty",
    category: "howto",
    content: "How to post a bounty and hire someone on RentPrompts. Step 1: Click AI Studio in top navigation then click Bounties. Step 2: Click Create Bounty. Step 3: Select your category AI Blockchain Mobile ML or Web. Step 4: Describe your challenge clearly with requirements output format and deadline. Step 5: Set your reward amount. Step 6: Publish and the global AI community will see and solve your challenge.",
    metadata: { url: "https://rentprompts.ai/bounties", btn: "Post a Bounty" }
  },
  {
    id: "how_to_refer",
    category: "howto",
    content: "How to refer a friend and earn commission on RentPrompts. Desktop: Click profile avatar then Refer and Earn then copy your unique referral link and share with friends. Mobile: Tap profile avatar then Refer and Earn then copy referral link and share. Step 1: Click or tap profile avatar top-right. Step 2: Select Refer and Earn. Step 3: Copy your unique referral link. Step 4: Share via WhatsApp email or social media. Step 5: Earn commission when friend joins and transacts.",
    metadata: { url: "/dashboard/refer-and-earn", btn: "Refer & Earn" }
  },
  {
    id: "how_to_use_ai_chat",
    category: "howto",
    content: "How to use AI Chat on RentPrompts to generate text image audio video. Step 1: Click Generate on desktop sidebar or tap hamburger menu then GENERATE on mobile. Step 2: Select Ai-chat to open the assistant. Step 3: Type your question or paste a prompt. Step 4: Select your model and click Send. AI Chat can generate Text Image Audio and Video all from one interface. Also inside AI Chat are Remix Gallery and Prompt Battle features.",
    metadata: { url: "/generate/ai-chat", btn: "Open AI Chat" }
  },
  {
    id: "how_to_prompt_battle",
    category: "howto",
    content: "How to participate in Prompt Battle on RentPrompts. Step 1: Go to Generate then click Ai-chat. Step 2: Inside AI Chat click Prompt Battle in the sidebar. Step 3: See two AI generated images side by side. Step 4: Vote for the one that looks better. Step 5: Winners earn plus 2 Joules per win. Head to head AI generation battles where you vote for the best image.",
    metadata: { url: "/generate/ai-chat", btn: "Join Prompt Battle" }
  },
  {
    id: "how_to_remix",
    category: "howto",
    content: "How to remix a community creation on RentPrompts Remix Gallery. Step 1: Go to Generate then click Ai-chat. Step 2: Select Remix Gallery from the sidebar. Step 3: Browse community creations and click on any image. Step 4: Click Remix to load that prompt into your generator. Step 5: Generate your remixed version. Every remix rewards the original creator with plus 2 Joules.",
    metadata: { url: "/generate/ai-chat", btn: "Open Remix Gallery" }
  },
  {
    id: "how_to_compare_models",
    category: "howto",
    content: "How to compare AI models side by side on RentPrompts Text Arena. Step 1: Go to /generate/text-arena. Step 2: Select up to 4 AI models to compare. Step 3: Type your prompt once. Step 4: See responses from all selected models side by side simultaneously. Step 5: Pick the best model for your use case.",
    metadata: { url: "/generate/text-arena", btn: "Open Text Arena" }
  },
  {
    id: "how_to_sign_in",
    category: "howto",
    content: "How to sign in or login to RentPrompts. Step 1: Click or tap the Login button top-right visible when logged out. Step 2: Enter your email and password or use social login. Step 3: You will be redirected back to your previous page.",
    metadata: { url: "/sign-in", btn: "Sign In" }
  },
  {
    id: "how_to_sign_up",
    category: "howto",
    content: "How to sign up register and create a new account on RentPrompts. Step 1: Click or tap Sign Up top-right when logged out. Step 2: Fill in email username password. Step 3: Verify your email. Step 4: Complete profile setup and onboarding.",
    metadata: { url: "/sign-up", btn: "Sign Up" }
  },
  {
    id: "how_to_manage_assets",
    category: "howto",
    content: "How to manage published content and assets on RentPrompts. Desktop: Click profile avatar then My Assets goes to /dashboard/my-assets then manage each item. Mobile: Tap hamburger menu then MY ASSETS to manage each item. Or tap profile avatar then My Assets.",
    metadata: { url: "/dashboard/my-assets", btn: "My Assets" }
  },
  {
    id: "how_to_dashboard",
    category: "howto",
    content: "How to go to Dashboard on RentPrompts. Desktop: Click your profile avatar top-right then select Dashboard in the dropdown. Mobile: Tap the hamburger menu icon top-right then tap DASHBOARD. Do NOT use the Sell button for general dashboard access.",
    metadata: { url: "/dashboard", btn: "Go to Dashboard" }
  },
  {
    id: "how_to_download",
    category: "howto",
    content: "How to download a purchase on RentPrompts. Desktop: Click profile avatar then My Purchases then find item then click Download button. Mobile: Tap profile avatar then My Purchases then find item then tap Download button. Login required buyers only.",
    metadata: { url: "/purchases", btn: "My Purchases" }
  },
  {
    id: "how_to_generate",
    category: "howto",
    content: "How to generate AI content text image audio video on RentPrompts. Step 1: Go to /generate. Step 2: Select your output type Text Image Audio or Video. Step 3: Choose an AI model from the list. Step 4: Write your prompt in the input field. Step 5: Adjust settings if available. Step 6: Click Generate. Step 7: Download or share your result.",
    metadata: { url: "/generate", btn: "Open Generate" }
  },
  {
    id: "how_to_publish_blog",
    category: "howto",
    content: "How to write and publish a blog on RentPrompts. Step 1: Click the Sell button top-right goes to /dashboard. Step 2: On Dashboard choose to create a New Blog. Step 3: Write your content add tags and a featured image. Step 4: Click Publish and Blog appears in /blog.",
    metadata: { url: "/dashboard", btn: "Write a Blog" }
  },

  // ── PLATFORM FEATURES ──────────────────────────────────
  {
    id: "feature_ai_chat",
    category: "platform",
    content: "AI Chat is the main generation gateway on RentPrompts. Located at /generate/ai-chat. Handles text image audio and video generation all from one chat interface. Features inside AI Chat: Remix Gallery lets you browse community creations and remix any image giving original creator plus 2 Joules. Prompt Battle shows two AI images side by side for voting and winners earn plus 2 Joules. Also used for conversational AI assistance.",
    metadata: { url: "/generate/ai-chat", btn: "Open AI Chat" }
  },
  {
    id: "feature_marketplace",
    category: "platform",
    content: "RentPrompts Marketplace at /marketplace is the main store to browse and buy all AI products. Find Prompts AI Apps Models Datasets Assets Courses and Blogs. Search or browse by category. Click product to view details. Buy with Joules and access from /purchases.",
    metadata: { url: "/marketplace", btn: "Browse Marketplace" }
  },
  {
    id: "feature_ai_apps",
    category: "platform",
    content: "AI Apps also called Rapps are ready to use AI powered applications on RentPrompts. Browse at /ai-apps. Build your own AI App from Dashboard set a Joule price per run and earn 70% royalty passively. Categories include text generation image generation audio video and automation tools.",
    metadata: { url: "/ai-apps", btn: "Browse AI Apps" }
  },
  {
    id: "feature_bounties",
    category: "platform",
    content: "Bounties on RentPrompts Studio at rentprompts.ai/bounties let you post AI challenges or earn by solving them. Post a challenge set a reward and the global AI community solves it. Or browse open bounties and get paid for completing them. Categories: AI Blockchain Mobile ML Web. Part of RentPrompts AI Studio.",
    metadata: { url: "https://rentprompts.ai/bounties", btn: "Browse Bounties" }
  },
  {
    id: "feature_text_arena",
    category: "platform",
    content: "Text Arena at /generate/text-arena lets you compare up to 4 AI models side by side with one prompt. See responses simultaneously and find the best model for your use case. Compare quality accuracy style tone and relevance across models like GPT-4o Claude Gemini and others.",
    metadata: { url: "/generate/text-arena", btn: "Open Text Arena" }
  },
  {
    id: "feature_prompt_battle",
    category: "platform",
    content: "Prompt Battle is a feature inside AI Chat at /generate/ai-chat. Head to head AI image generation battles. Two AI generated images shown side by side. Vote for the better one. Winners earn plus 2 Joules per win. Your vote helps decide the champion creator.",
    metadata: { url: "/generate/ai-chat", btn: "Join Prompt Battle" }
  },
  {
    id: "feature_remix_gallery",
    category: "platform",
    content: "Remix Gallery is inside AI Chat at /generate/ai-chat. Browse community creations from other RentPrompts users. Click any image to see the prompt used. Click Remix to load that prompt into your own generator. Every remix rewards the original creator with plus 2 Joules automatically.",
    metadata: { url: "/generate/ai-chat", btn: "Open Remix Gallery" }
  },
  {
    id: "feature_ai_studio",
    category: "platform",
    content: "RentPrompts AI Studio at rentprompts.ai is the builder platform for advanced creators. No code AI agent and app builder. Team collaboration and role management. Bounties for posting challenges or earning. Models marketplace. API access for developers. Same login as rentprompts.com.",
    metadata: { url: "https://rentprompts.ai", btn: "Open AI Studio" }
  },
  {
    id: "feature_ai_academy",
    category: "platform",
    content: "AI Academy at /ai-academy is the learning hub on RentPrompts. Structured courses and resources to develop AI skills build prompts and grow as a creator. Free learning resources available.",
    metadata: { url: "/ai-academy", btn: "Open AI Academy" }
  },

  // ── AI MODELS ──────────────────────────────────────────
  {
    id: "models_video",
    category: "platform",
    content: "Video generation models on RentPrompts. Wan2.2 is the most affordable video model at /generate/video/wan-2-2-t2v-480p-fast good for quick clips and fast rendering. Veo-3-Fast is the premium cinematic quality video model at /generate/video/veo-3-fast. Both accessed through AI Chat at /generate/ai-chat.",
    metadata: { url: "/generate/ai-chat", btn: "Generate Video" }
  },
  {
    id: "models_image",
    category: "platform",
    content: "Image generation models on RentPrompts. Nano-Banana uses fewest Joules most affordable at /generate/image/nano-banana great for quick image generation. Gemini-2.5-Flash for higher quality images at /generate/image/gemini-25-flash. Flux-Kontext-Max for photorealistic and image editing at /generate/image/flux-kontext-max. All accessed through AI Chat.",
    metadata: { url: "/generate/ai-chat", btn: "Generate Image" }
  },
  {
    id: "models_text",
    category: "platform",
    content: "Text generation models on RentPrompts. GPT-4o is the primary text model at /generate/text?search=GPT-4o best for articles scripts captions emails and code. Most affordable for text generation. Access through AI Chat at /generate/ai-chat.",
    metadata: { url: "/generate/ai-chat", btn: "Generate Text" }
  },

  // ── NAVIGATION PAGES ───────────────────────────────────
  {
    id: "page_dashboard",
    category: "navigation",
    content: "Dashboard is the main hub for all creators at /dashboard. Shows stats and activity. Access: Desktop click profile avatar top-right then Dashboard in dropdown. Mobile tap hamburger menu icon then tap DASHBOARD. Contains My Assets Payout Refer and Earn and other creator tools.",
    metadata: { url: "/dashboard", btn: "Go to Dashboard" }
  },
  {
    id: "page_marketplace",
    category: "navigation",
    content: "Marketplace at /marketplace is where you browse and buy all AI products prompts assets models courses. Search or filter by category. Popular searches: best prompts at /marketplace?search=best-prompts, marketing agents at /marketplace?search=marketing-agents, AI art apps at /marketplace?search=ai-art-apps.",
    metadata: { url: "/marketplace", btn: "Browse Marketplace" }
  },
  {
    id: "page_profile",
    category: "navigation",
    content: "Profile page at /profile shows your public creator profile. Edit profile: Desktop click profile avatar then View Profile then edit on profile page. Mobile tap profile avatar then View Profile.",
    metadata: { url: "/profile", btn: "View Profile" }
  },
  {
    id: "page_notifications",
    category: "navigation",
    content: "Notifications page at /notifications shows all alerts and activity updates messages from the platform.",
    metadata: { url: "/notifications", btn: "Notifications" }
  },
  {
    id: "page_purchases",
    category: "navigation",
    content: "My Purchases page at /purchases shows all items you have bought downloaded or accessed. Access: Click or tap profile avatar then My Purchases.",
    metadata: { url: "/purchases", btn: "My Purchases" }
  },
  {
    id: "page_community",
    category: "navigation",
    content: "Community page at /community is the discussion forum for RentPrompts users. Also join Discord at discord.gg/kPkYbzMvN3 for real time community help and events.",
    metadata: { url: "/community", btn: "Join Community" }
  },
  {
    id: "page_blog",
    category: "navigation",
    content: "Blog at /blog has the latest AI articles news and updates from RentPrompts. Read about AI trends creator stories and platform updates.",
    metadata: { url: "/blog", btn: "Read Blog" }
  },
  {
    id: "page_pricing",
    category: "navigation",
    content: "Pricing page at /pricing shows all Joule packages subscription plans and pricing information. Check current Joule prices and recharge options here. Also shows payout thresholds.",
    metadata: { url: "/pricing", btn: "View Pricing" }
  },
  {
    id: "support",
    category: "platform",
    content: "RentPrompts support and contact. For account issues payments disputes product removal copyright or billing contact support at rentprompts.com/aboutus#write-to-us. Community help available on Discord at discord.gg/kPkYbzMvN3. Two platform domains: rentprompts.com for main platform and rentprompts.ai for AI Studio bounties and models.",
    metadata: { url: "/aboutus#write-to-us", btn: "Contact Support" }
  }
];
