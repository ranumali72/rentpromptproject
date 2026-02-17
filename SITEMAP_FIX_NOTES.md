# Sitemap Dynamic URLs Fix

## Problem
The production sitemap at `https://rentprompts.com/sitemap.xml` was not showing dynamic URLs for:
- AI apps (from `/api/rapps`)
- Blog posts (from Blog.json)

## Root Cause
The sitemap was using `process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL` which points to `http://localhost:3001` in the `.env` file. This works in development but fails in production because:
1. The production server cannot access `localhost:3001`
2. The environment variable needs to be set to the production API URL

## Changes Made

### 1. Updated API URL Logic (lines 11-14)
```typescript
// Determine the API URL - use production URL in production
const apiUrl = process.env.NODE_ENV === 'production' 
  ? 'https://api.rentprompts.com'
  : (process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001');
```

**What this does:**
- In production: Uses `https://api.rentprompts.com`
- In development: Uses the env variable or falls back to `http://localhost:3001`

### 2. Added Comprehensive Logging (lines 16-17, 23, 29, 34, 36, 39, 243, 249)
Added console logs to help debug:
- Which API URL is being used
- The environment (development/production)
- The fetch URL for AI apps
- Response status from the API
- Number of AI apps fetched
- Each blog and AI app being added to the sitemap

### 3. Enhanced Error Handling (lines 35-37)
Added specific error logging when the API response is not OK.

## Blog URLs
Blog URLs are generated from the static JSON file at `/components/Blogs/Blog.json` which contains 10 blog posts:
1. getting-started-with-react
2. mastering-css-grid-layout
3. introduction-to-machine-learning
4. exploring-javascript-promises
5. learning-python-from-basics-to-advanced
6. the-art-of-ux-design
7. nodejs-fundamentals
8. artificial-intelligence-in-healthcare
9. responsive-web-design-best-practices
10. cybersecurity-essentials-for-businesses

These should now appear in the sitemap as:
- `https://rentprompts.com/blog/getting-started-with-react`
- `https://rentprompts.com/blog/mastering-css-grid-layout`
- etc.

## AI App URLs
AI app URLs are fetched dynamically from the API endpoint `/api/rapps?limit=1000` and will appear as:
- `https://rentprompts.com/ai-apps/{slug}`

## How to Verify

### Local Testing Results ✅
I've tested the sitemap locally at `http://localhost:3000/sitemap.xml` and confirmed:

**✅ Blog URLs are working correctly:**
```
[Sitemap] Adding blog: getting-started-with-react
[Sitemap] Adding blog: mastering-css-grid-layout
[Sitemap] Adding blog: introduction-to-machine-learning
... (all 10 blogs)
```

**❌ AI App URLs fail locally (EXPECTED):**
```
[Sitemap] Fetching AI apps from: http://localhost:3001/api/rapps?limit=1000
[Sitemap] Error fetching AI apps: TypeError: fetch failed
  [cause]: AggregateError [ECONNREFUSED]
```

**Why AI apps fail locally:** The backend API server at `localhost:3001` is not running. This is expected behavior and **will work in production** because the code now uses `https://api.rentprompts.com` when `NODE_ENV=production`.

### 1. Check Production Sitemap (AFTER DEPLOYMENT)

Visit: `https://rentprompts.com/sitemap.xml`

You should see:
- All 10 blog URLs under `https://rentprompts.com/blog/...`
- All AI app URLs under `https://rentprompts.com/ai-apps/...`

### 2. Check Server Logs
After deploying, check your production server logs for:
```
[Sitemap] Using API URL: https://api.rentprompts.com
[Sitemap] Environment: production
[Sitemap] Fetching AI apps from: https://api.rentprompts.com/api/rapps?limit=1000
[Sitemap] AI apps response status: 200
[Sitemap] Successfully fetched X AI apps
[Sitemap] Adding blog: getting-started-with-react
[Sitemap] Adding blog: mastering-css-grid-layout
...
[Sitemap] Adding AI app: {slug}
...
```

### 3. Test Locally
To test locally:
```bash
npm run dev
```
Then visit: `http://localhost:3000/sitemap.xml`

You should see the logs in your terminal and the sitemap should include all blog and AI app URLs.

## Next Steps

1. **Deploy to Production**: Deploy these changes to your production server
2. **Verify Environment**: Make sure `NODE_ENV=production` is set in your production environment
3. **Check API Endpoint**: Verify that `https://api.rentprompts.com/api/rapps?limit=1000` is accessible and returns data in the format:
   ```json
   {
     "docs": [
       { "slug": "app-slug-1" },
       { "slug": "app-slug-2" }
     ]
   }
   ```
4. **Monitor Logs**: Check the production logs after deployment to see if AI apps are being fetched successfully
5. **Revalidate Sitemap**: The sitemap is cached for 1 hour. After deployment, you may need to wait or manually trigger a revalidation

## Potential Issues to Check

If AI apps still don't appear after deployment:

1. **API Endpoint**: Verify the endpoint `/api/rapps?limit=1000` exists and returns the correct data structure
2. **CORS**: Ensure the API allows requests from the Next.js server
3. **Authentication**: Check if the API endpoint requires authentication
4. **Network**: Verify the production server can reach `https://api.rentprompts.com`

## Environment Variables

For production, ensure these are set:
- `NODE_ENV=production`
- `NEXT_PUBLIC_PAYLOAD_SERVER_URL` can remain as localhost (it won't be used in production anymore)

For development:
- `NODE_ENV=development` (or not set)
- `NEXT_PUBLIC_PAYLOAD_SERVER_URL=http://localhost:3001`
