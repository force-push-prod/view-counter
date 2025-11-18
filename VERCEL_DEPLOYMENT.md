# Deploying to Vercel

This guide will help you deploy the view-counter project to Vercel with Vercel KV (Redis) as the database.

## Prerequisites

1. A [Vercel account](https://vercel.com/signup)
2. [Vercel CLI](https://vercel.com/download) installed (optional but recommended)

## Step 1: Install Vercel CLI (Optional)

```bash
npm i -g vercel
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install:
- `@vercel/kv` - Vercel's Redis database client
- `@vercel/node` - TypeScript types for Vercel serverless functions
- `canvas` - Image generation library

## Step 3: Set Up Vercel KV Database

### Option A: Using Vercel Dashboard (Recommended for beginners)

1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project (or create a new one by importing this repository)
3. Go to the **Storage** tab
4. Click **Create Database**
5. Select **KV** (Redis-compatible key-value store)
6. Name your database (e.g., "view-counter-db")
7. Choose a region close to your users
8. Click **Create**

The environment variables will be automatically added to your project.

### Option B: Using Vercel CLI

```bash
vercel link
vercel env pull .env.local
```

## Step 4: Deploy to Vercel

### Option A: Using Git (Recommended)

1. Push your code to GitHub/GitLab/Bitbucket:
```bash
git add .
git commit -m "Add Vercel deployment configuration"
git push
```

2. Import your repository on [Vercel](https://vercel.com/new)
3. Vercel will automatically detect the configuration and deploy

### Option B: Using Vercel CLI

```bash
vercel
```

For production deployment:
```bash
vercel --prod
```

## Step 5: Verify Deployment

After deployment, your view counter will be available at:
```
https://your-project.vercel.app/{tagId}?style={style}
```

Example usage:
```
https://your-project.vercel.app/my-page?style=nixie
https://your-project.vercel.app/my-page?style=chessType
https://your-project.vercel.app/my-page?style=brandon
```

## Usage in Markdown/HTML

### Markdown
```markdown
![View Count](https://your-project.vercel.app/my-project/readme)
```

### HTML
```html
<img src="https://your-project.vercel.app/my-project/readme" alt="View Count">
```

## Available Styles

- `nixie` - Vintage nixie tube display style
- `chessType` - Chess-themed font rendering (default)
- `brandon` - Brandon Grotesque Light font rendering

## Architecture Changes

### Before (Old Backend)
- Node.js HTTP server on custom VPS
- SQLite database (local file)
- Single server instance

### After (Vercel)
- Serverless functions (auto-scaling)
- Vercel KV (Redis) - distributed database
- Edge network deployment
- Zero maintenance

## Key Files

- `api/[tagId].ts` - Serverless function that handles view counting
- `vercel.json` - Vercel configuration (routing, function settings)
- `assets/` - Fonts and nixie tube images
- `package.json` - Dependencies and scripts

## Environment Variables

The following environment variables are automatically set by Vercel KV:
- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`
- `KV_REST_API_READ_ONLY_TOKEN`
- `KV_URL`

You don't need to configure these manually when using Vercel KV.

## Troubleshooting

### Issue: Fonts not loading
**Solution:** Ensure the `assets/` directory is included in your deployment. Check that paths in `api/[tagId].ts` correctly reference the assets.

### Issue: KV connection errors
**Solution:**
1. Verify Vercel KV database is created
2. Check environment variables are set in Vercel dashboard
3. Redeploy the project

### Issue: Canvas/Image generation errors
**Solution:** Vercel has built-in support for the `canvas` library. If issues persist, check that you're using compatible versions.

### Issue: Function timeout
**Solution:** The default timeout is 10 seconds (set in vercel.json). For most cases this is sufficient. If needed, upgrade your Vercel plan for longer timeouts.

## Monitoring

View your function logs and analytics:
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project
3. Go to **Logs** or **Analytics** tab

## Costs

- **Free tier includes:**
  - 100,000 serverless function invocations/month
  - Vercel KV: Limited storage and operations

- **For higher traffic:** Consider upgrading to Pro plan

## Migration from Old Backend

If you're migrating from the old SQLite backend and want to preserve view counts:

1. Export data from old SQLite database:
```sql
SELECT id, count FROM viewCount;
```

2. Import into Vercel KV using the Redis CLI or a migration script:
```typescript
import { kv } from '@vercel/kv';

async function migrate(data: Array<{id: string, count: number}>) {
  for (const row of data) {
    await kv.set(row.id, row.count);
  }
}
```

## Support

For issues or questions:
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel KV Documentation](https://vercel.com/docs/storage/vercel-kv)
- [Project Issues](https://github.com/force-push-prod/view-counter/issues)
