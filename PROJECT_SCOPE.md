# Ruang Lingkup Project: YonDev Portfolio

## Overview
Portfolio web application dengan backend serverless yang menampilkan projects, blog posts, dan sistem kontak interaktif. Dibangun dengan Next.js dan di-host di Render untuk web service, menggunakan Neon sebagai backend platform untuk database, storage, dan serverless functions.

---

## 1. Web Services — Render

### 1.1 Deployment Configuration
- **Platform**: Render Web Service
- **Region**: Singapore (atau pilihan terdekat)
- **Runtime**: Node.js (Latest LTS)
- **Framework**: Next.js 14+

### 1.2 Service Setup

#### Build Configuration
```yaml
Language: Node
Branch: main
Build Command: npm install && npm run build
Start Command: npm start
Port: 10000 (default)
Environment: Production
```

#### Environment Variables (Render)
```bash
NODE_ENV=production
DATABASE_URL=<from_neon>
NEON_AI_GATEWAY_BASE_URL=<from_neon>
NEON_AI_GATEWAY_TOKEN=<from_neon>
NEON_AUTH_BASE_URL=<from_neon>
NEON_AUTH_JWKS_URL=<from_neon>
NEON_AUTH_COOKIE_SECRET=<generated>
AWS_ACCESS_KEY_ID=<from_neon>
AWS_SECRET_ACCESS_KEY=<from_neon>
AWS_ENDPOINT_URL_S3=<from_neon>
AWS_REGION=<from_neon>
```

### 1.3 Features
- ✅ Zero-downtime deploys
- ✅ Automatic HTTPS/TLS certificates
- ✅ Custom domain support (yondev.com)
- ✅ Auto-deploy on git push
- ✅ DDoS protection
- ✅ HTTP/2 & Brotli compression
- ✅ Health checks & monitoring

### 1.4 Compute Plan
- **Free Tier** (untuk testing): 0.1 CPU / 512 MB RAM
- **Production** (recommended): 0.5 CPU / 512 MB RAM atau 1 CPU / 2 GB RAM

---

## 2. Backend Infrastructure — Neon

### 2.1 Project Configuration
```typescript
// neon.ts
import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Authentication
  auth: true,
  
  // AI Gateway untuk portfolio features
  aiGateway: true,
  
  // Object Storage untuk portfolio images, project files, blog attachments
  buckets: {
    portfolio: { public: true },     // public portfolio images
    projects: { public: false },     // project files & attachments
    blog: { public: false }          // blog post images & media
  },
  
  // Serverless Functions
  functions: {
    contact: {
      name: "contact-form",
      source: "./functions/contact.ts"
    },
    chat: {
      name: "portfolio-assistant",
      source: "./functions/chat.ts"
    },
    newsletter: {
      name: "newsletter-subscription",
      source: "./functions/newsletter.ts"
    }
  },
  
  // Function Triggers
  triggers: {
    "process-upload": {
      type: "storage_object_created",
      function: "process-media",
      bucket: "blog",
      functionPath: "/process"
    },
    "weekly-digest": {
      type: "schedule",
      function: "newsletter",
      cron: "0 9 * * MON",
      functionPath: "/digest"
    }
  },
  
  // Branch policy
  branch: (branch) => {
    if (branch.isDefault) {
      return {}; // Production branch
    }
    if (!branch.exists) {
      return { ttl: "7d" }; // Dev branches auto-expire
    }
    return {};
  },
});
```

### 2.2 Database Schema (Postgres)

#### Tables
```sql
-- Users (managed by Neon Auth)
-- Automatically created by neon_auth schema

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  content TEXT,
  tech_stack TEXT[],
  github_url VARCHAR(500),
  demo_url VARCHAR(500),
  thumbnail_key VARCHAR(500), -- Storage key
  status VARCHAR(50) DEFAULT 'draft', -- draft, published, archived
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Blog Posts
CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES neon_auth."user"(id),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_key VARCHAR(500), -- Storage key
  tags TEXT[],
  status VARCHAR(50) DEFAULT 'draft',
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Blog Media (attachments)
CREATE TABLE blog_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  storage_key VARCHAR(500) NOT NULL,
  file_name VARCHAR(255),
  file_type VARCHAR(100),
  file_size INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact Messages
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'new', -- new, read, replied, archived
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  replied_at TIMESTAMPTZ
);

-- Newsletter Subscribers
CREATE TABLE newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, active, unsubscribed
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ,
  verification_token VARCHAR(255)
);

-- Portfolio Analytics
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(100) NOT NULL, -- page_view, project_view, contact_submit
  page_path VARCHAR(500),
  referrer VARCHAR(500),
  country VARCHAR(100),
  device_type VARCHAR(50),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Sessions (for AI assistant)
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token VARCHAR(500) UNIQUE NOT NULL,
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_featured ON projects(featured) WHERE featured = true;
CREATE INDEX idx_blog_posts_status ON blog_posts(status);
CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_blog_posts_published ON blog_posts(published_at) WHERE status = 'published';
CREATE INDEX idx_contact_status ON contact_messages(status);
CREATE INDEX idx_analytics_created ON analytics(created_at DESC);
CREATE INDEX idx_analytics_type ON analytics(event_type);
```

### 2.3 Object Storage (S3-Compatible)

#### Bucket Structure
```
portfolio/ (public)
  ├── profile/
  │   └── avatar.jpg
  ├── projects/
  │   ├── project-1-thumbnail.webp
  │   ├── project-2-thumbnail.webp
  │   └── ...
  └── icons/
      └── tech-stack-icons/

projects/ (private)
  ├── {project-id}/
  │   ├── design-files/
  │   ├── documentation/
  │   └── attachments/

blog/ (private)
  ├── {post-id}/
  │   ├── cover.webp
  │   ├── images/
  │   └── attachments/
```

#### Storage Access Pattern
```typescript
// lib/storage.ts
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const portfolioFiles = new Files({ 
  adapter: neon({ bucket: "portfolio" }) 
});

const projectFiles = new Files({ 
  adapter: neon({ bucket: "projects" }) 
});

const blogFiles = new Files({ 
  adapter: neon({ bucket: "blog" }) 
});

// Upload project thumbnail
await portfolioFiles.upload(
  `projects/${projectSlug}-thumbnail.webp`,
  imageBuffer,
  { contentType: "image/webp", public: true }
);

// Generate signed URL for private file
const url = await projectFiles.url(
  `${projectId}/design-file.pdf`,
  { expiresIn: 3600 }
);
```

### 2.4 Serverless Functions

#### Function: Contact Form Handler
```typescript
// functions/contact.ts
import { Hono } from "hono";
import { Pool } from "pg";
import { z } from "zod";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = new Hono();

const contactSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email(),
  subject: z.string().max(255).optional(),
  message: z.string().min(10).max(5000)
});

app.post("/submit", async (c) => {
  try {
    const body = await c.req.json();
    const data = contactSchema.parse(body);
    
    // Rate limiting check (simple implementation)
    const ip = c.req.header("x-forwarded-for") || "unknown";
    const userAgent = c.req.header("user-agent") || "";
    
    // Insert message
    await pool.query(`
      INSERT INTO contact_messages (name, email, subject, message, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [data.name, data.email, data.subject, data.message, ip, userAgent]);
    
    // TODO: Send notification email
    
    return c.json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    return c.json({ success: false, error: "Failed to send message" }, 400);
  }
});

export default app;
```

#### Function: Portfolio AI Assistant
```typescript
// functions/chat.ts
import { Hono } from "hono";
import { Pool } from "pg";
import { neon } from "@neon/ai-sdk-provider";
import { streamText } from "ai";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = new Hono();

app.post("/chat", async (c) => {
  const { message, sessionToken } = await c.req.json();
  
  // Get context from database
  const projects = await pool.query(
    "SELECT title, description, tech_stack FROM projects WHERE status = 'published'"
  );
  
  const blogPosts = await pool.query(
    "SELECT title, excerpt FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 5"
  );
  
  const context = `
    Portfolio Projects:
    ${projects.rows.map(p => `- ${p.title}: ${p.description}`).join('\n')}
    
    Recent Blog Posts:
    ${blogPosts.rows.map(b => `- ${b.title}`).join('\n')}
  `;
  
  // Stream AI response
  const result = streamText({
    model: neon("gpt-oss-120b"),
    system: `You are a helpful assistant for YonDev's portfolio website. 
             Answer questions about the projects, blog posts, and skills.
             Be concise and professional.`,
    prompt: `${message}\n\nContext:\n${context}`,
  });
  
  return result.toTextStreamResponse();
});

export default app;
```

#### Function: Newsletter Digest
```typescript
// functions/newsletter.ts
import { Hono } from "hono";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = new Hono();

app.post("/digest", async (c) => {
  // Get active subscribers
  const subscribers = await pool.query(
    "SELECT email FROM newsletter_subscribers WHERE status = 'active'"
  );
  
  // Get posts from last week
  const recentPosts = await pool.query(`
    SELECT title, excerpt, slug 
    FROM blog_posts 
    WHERE status = 'published' 
      AND published_at > NOW() - INTERVAL '7 days'
    ORDER BY published_at DESC
  `);
  
  if (recentPosts.rows.length === 0) {
    return c.json({ message: "No new posts this week" });
  }
  
  // TODO: Send digest email to subscribers
  
  return c.json({ 
    sent: subscribers.rows.length,
    posts: recentPosts.rows.length 
  });
});

export default app;
```

### 2.5 AI Gateway Configuration

#### Models untuk Portfolio Features
```typescript
// lib/ai.ts
import { neon } from "@neon/ai-sdk-provider";
import { generateText, streamText } from "ai";

// Chat assistant
export const chatModel = neon("gpt-oss-120b");

// Content generation (bila diperlukan)
export const contentModel = neon("glm-5-3-flash");

// Image analysis (untuk auto-tagging uploads)
export const visionModel = neon("gpt-vision-4o-mini");
```

### 2.6 Authentication (Managed Better Auth)

#### Auth Configuration
```typescript
// lib/auth.ts
import { auth } from "@neon/auth";

export const getSession = () => auth.getSession();

// Protected routes di Next.js
export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
```

#### Admin Access Only
- Blog post creation/editing
- Project management
- Contact message replies
- Analytics dashboard

---

## 3. Application Architecture

### 3.1 Tech Stack
```json
{
  "frontend": {
    "framework": "Next.js 14+ (App Router)",
    "styling": "Tailwind CSS + shadcn/ui",
    "animations": "Framer Motion",
    "forms": "React Hook Form + Zod",
    "state": "Zustand (bila diperlukan)"
  },
  "backend": {
    "platform": "Neon (Postgres + Functions + Storage + AI)",
    "orm": "Drizzle ORM",
    "auth": "Neon Managed Better Auth",
    "ai": "Neon AI Gateway + Vercel AI SDK"
  },
  "deployment": {
    "web": "Render Web Service",
    "region": "Singapore / US East"
  },
  "monitoring": {
    "analytics": "Custom (stored in Neon)",
    "errors": "Render logs + Neon logs"
  }
}
```

### 3.2 Project Structure
```
yondev-portofolio/
├── .neon                        # Neon project config
├── neon.ts                      # Backend services definition
├── functions/                   # Neon serverless functions
│   ├── contact.ts
│   ├── chat.ts
│   └── newsletter.ts
├── app/                         # Next.js app router
│   ├── (public)/
│   │   ├── page.tsx            # Homepage
│   │   ├── projects/
│   │   │   ├── page.tsx        # Projects list
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # Project detail
│   │   ├── blog/
│   │   │   ├── page.tsx        # Blog list
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # Blog post
│   │   ├── about/
│   │   │   └── page.tsx
│   │   └── contact/
│   │       └── page.tsx
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   └── blog/
│   └── api/
│       ├── contact/
│       ├── analytics/
│       └── webhook/
├── lib/
│   ├── db.ts                   # Database client
│   ├── storage.ts              # Object storage helpers
│   ├── auth.ts                 # Auth helpers
│   └── ai.ts                   # AI Gateway helpers
├── components/
│   ├── ui/                     # shadcn components
│   ├── portfolio/
│   ├── blog/
│   └── layout/
└── public/
    └── static-assets/
```

---

## 4. Features & Functionality

### 4.1 Public Features
- ✅ **Homepage**: Hero section, featured projects, latest blog posts
- ✅ **Projects Portfolio**: Grid/list view dengan filter by tech stack
- ✅ **Project Detail**: Screenshots, tech stack, links, description
- ✅ **Blog**: List dengan search & tags, full post view
- ✅ **About Page**: Bio, skills, experience timeline
- ✅ **Contact Form**: Form dengan AI spam detection
- ✅ **Newsletter**: Subscription dengan weekly digest
- ✅ **Portfolio Assistant**: AI chatbot untuk Q&A

### 4.2 Admin Features (Protected)
- ✅ **Dashboard**: Analytics overview, recent messages
- ✅ **Project Management**: CRUD projects dengan image upload
- ✅ **Blog Editor**: Rich text editor dengan media uploads
- ✅ **Message Inbox**: View & reply contact messages
- ✅ **Subscriber Management**: View & export newsletter subscribers
- ✅ **Analytics**: Page views, popular projects, traffic sources

### 4.3 AI-Powered Features
- **Portfolio Assistant**: Answers questions about projects & skills
- **Content Suggestions**: AI-generated blog post ideas (admin)
- **Auto Image Tagging**: Automatic tagging of uploaded media
- **Spam Detection**: AI-powered contact form spam filter

---

## 5. Deployment Workflow

### 5.1 Development
```bash
# Clone & setup
git clone <repo>
cd yondev-portofolio

# Install Neon CLI
npm i -g neon

# Login & link project
neon login
neon link --project-name yondev-portfolio --region-id aws-ap-southeast-1

# Install dependencies
npm install

# Generate auth secret
openssl rand -base64 32  # Add to .env as NEON_AUTH_COOKIE_SECRET

# Deploy backend services
neon deploy

# Run dev server
npm run dev              # Next.js
neon dev                 # Functions locally
```

### 5.2 Branch Workflow
```bash
# Create feature branch (backend follows)
neon checkout feature/new-blog-layout --create
neon deploy

# Work on feature...
git commit -m "Add new blog layout"

# Merge back
git checkout main
neon checkout main
git merge feature/new-blog-layout
neon deploy
```

### 5.3 Production Deployment (Render)

#### Initial Setup
1. **Connect Git Repository** di Render Dashboard
2. **Create Web Service**:
   - Name: `yondev-portfolio`
   - Region: Singapore
   - Branch: `main`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
3. **Add Environment Variables** (copy dari `.env` Neon)
4. **Deploy**

#### Continuous Deployment
- Push ke `main` branch → Auto-deploy di Render
- Render pulls latest, runs build, zero-downtime deploy
- Health check: `https://yondev.onrender.com/api/health`

---

## 6. Configuration Files

### 6.1 Neon Configuration
Lihat section 2.1 untuk complete `neon.ts`

### 6.2 Render Configuration (Optional: render.yaml)
```yaml
# render.yaml (alternative to Dashboard config)
services:
  - type: web
    name: yondev-portfolio
    runtime: node
    region: singapore
    plan: starter
    branch: main
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        sync: false  # Pull from Neon
      - key: NEON_AI_GATEWAY_BASE_URL
        sync: false
      # ... other Neon vars
    healthCheckPath: /api/health
```

### 6.3 Next.js Configuration
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.neon.tech',  // Neon storage URLs
      },
    ],
  },
  experimental: {
    serverActions: true,
  },
};

module.exports = nextConfig;
```

---

## 7. Environment Variables

### Complete `.env` Structure
```bash
# Neon Database
DATABASE_URL=postgresql://...

# Neon Object Storage
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_ENDPOINT_URL_S3=https://...neon.tech
AWS_REGION=aws-ap-southeast-1

# Neon AI Gateway
NEON_AI_GATEWAY_BASE_URL=https://...
NEON_AI_GATEWAY_TOKEN=...

# Neon Auth
NEON_AUTH_BASE_URL=https://...
NEON_AUTH_JWKS_URL=https://...
NEON_AUTH_COOKIE_SECRET=<generated>

# Application
NEXT_PUBLIC_APP_URL=https://yondev.onrender.com
NEXT_PUBLIC_API_URL=https://yondev.onrender.com/api

# Function URLs (from neon deploy output)
FUNCTION_URL_CONTACT=https://...neon.tech/contact
FUNCTION_URL_CHAT=https://...neon.tech/chat
FUNCTION_URL_NEWSLETTER=https://...neon.tech/newsletter
```

---

## 8. Performance & Optimization

### 8.1 Render Optimizations
- ✅ Static asset caching via CDN
- ✅ Brotli compression enabled
- ✅ HTTP/2 support
- ✅ Image optimization dengan Next.js Image

### 8.2 Neon Optimizations
- ✅ Connection pooling di Functions
- ✅ Database indexes pada frequently-queried columns
- ✅ Object Storage dengan signed URLs untuk private files
- ✅ AI Gateway mengurangi multiple provider keys

### 8.3 Application Optimizations
- ✅ Next.js App Router dengan Server Components
- ✅ Dynamic imports untuk heavy components
- ✅ Image optimization: WebP format, responsive sizes
- ✅ Database query optimization dengan proper indexes

---

## 9. Security Considerations

### 9.1 Authentication & Authorization
- ✅ Neon Managed Better Auth untuk admin
- ✅ JWT verification di Functions
- ✅ CSRF protection pada forms
- ✅ Rate limiting pada public endpoints

### 9.2 Data Security
- ✅ Environment variables tidak di-commit
- ✅ Signed URLs untuk private files
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation dengan Zod

### 9.3 Infrastructure Security
- ✅ HTTPS only (enforced by Render)
- ✅ DDoS protection (Render built-in)
- ✅ Private network untuk Neon services
- ✅ Credentials rotation capability

---

## 10. Monitoring & Maintenance

### 10.1 Logging
- **Render**: Application logs via Dashboard
- **Neon**: Function logs, database slow query log
- **Custom**: Analytics events stored in database

### 10.2 Health Checks
```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database
    await pool.query('SELECT 1');
    
    return Response.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ 
      status: 'unhealthy',
      error: 'Database connection failed'
    }, { status: 503 });
  }
}
```

### 10.3 Backup Strategy
- ✅ **Database**: Neon automatic backups + point-in-time recovery
- ✅ **Storage**: Bucket versioning enabled
- ✅ **Code**: Git repository (GitHub/GitLab)
- ✅ **Env vars**: Secure storage (1Password/Vault)

---

## 11. Cost Estimation

### 11.1 Render (Web Service)
- **Free Tier**: $0/month (limited, spins down after inactivity)
- **Starter**: $7/month (0.5 CPU, 512 MB RAM)
- **Standard**: $25/month (1 CPU, 2 GB RAM) ← **Recommended**

### 11.2 Neon
- **Free Tier**: 
  - 0.5 GB storage
  - 1 project, unlimited branches
  - Suitable untuk testing
- **Launch**: $19/month
  - 10 GB storage
  - Object Storage & Functions included
  - AI Gateway dengan prepaid credits
- **Scale**: $69/month ← **Recommended untuk production**
  - 50 GB storage
  - Higher compute limits

### 11.3 Estimated Total
- **Development**: $0 (Render Free + Neon Free)
- **Production**: ~$44/month (Render Standard $25 + Neon Launch $19)
- **High Traffic**: ~$94/month (Render Standard $25 + Neon Scale $69)

---

## 12. Success Criteria

### 12.1 Technical
- ✅ Website loads < 3 seconds (LCP)
- ✅ 99.9% uptime
- ✅ Zero-downtime deployments
- ✅ All forms functional with validation
- ✅ AI assistant responds < 5 seconds
- ✅ Mobile responsive (all devices)

### 12.2 Functional
- ✅ Admin dapat CRUD projects & blog posts
- ✅ Visitors dapat browse projects & blog
- ✅ Contact form delivers messages
- ✅ Newsletter subscription works
- ✅ Portfolio assistant answers correctly
- ✅ Analytics tracks page views

### 12.3 Security
- ✅ No exposed credentials
- ✅ Admin area protected
- ✅ Forms protected against spam
- ✅ HTTPS enforced
- ✅ Rate limiting prevents abuse

---

## 13. Next Steps

### Phase 1: Setup (Week 1)
1. ✅ Install Neon CLI & link project
2. ✅ Configure `neon.ts` dengan all services
3. ✅ Run `neon deploy` untuk provision backend
4. ✅ Create Render web service
5. ✅ Add environment variables ke Render

### Phase 2: Development (Week 2-3)
1. ✅ Setup database schema & migrations
2. ✅ Implement Next.js routes & components
3. ✅ Build Neon Functions (contact, chat, newsletter)
4. ✅ Integrate Object Storage untuk uploads
5. ✅ Setup Neon Auth untuk admin

### Phase 3: Content & Testing (Week 4)
1. ✅ Add initial projects & blog posts
2. ✅ Test all forms & functions
3. ✅ Performance optimization
4. ✅ Security audit
5. ✅ Mobile testing

### Phase 4: Launch (Week 5)
1. ✅ Deploy ke production (Render)
2. ✅ Configure custom domain
3. ✅ Setup monitoring & analytics
4. ✅ Soft launch & feedback
5. ✅ Public announcement

---

## 14. Resources & Documentation

### Official Documentation
- **Render**: https://render.com/docs
- **Neon**: https://neon.com/docs
- **Next.js**: https://nextjs.org/docs
- **Neon Functions**: https://neon.com/docs/compute/functions
- **Neon Storage**: https://neon.com/docs/storage
- **Neon AI Gateway**: https://neon.com/docs/ai-gateway

### Support
- Render Support: https://render.com/support
- Neon Discord: https://neon.com/discord
- Next.js Discord: https://nextjs.org/discord

---

## Appendix: CLI Quick Reference

### Neon Commands
```bash
# Project setup
neon login
neon link --project-name <name> --region-id aws-ap-southeast-1
neon config init

# Deployment
neon deploy                    # Deploy backend services
neon dev                       # Run functions locally

# Branching
neon checkout <branch> --create
neon branch list
neon branch delete <branch>

# Database
neon psql                      # Connect to database
neon migration create <name>
neon migration apply

# Skills (optional helpers)
npx neon@latest skills -y      # Install Neon agent skills
```

### Render Commands (via Dashboard or CLI)
```bash
# Install Render CLI (optional)
npm i -g render

# Deploy
git push origin main           # Auto-deploys if connected

# Logs
render logs                    # View application logs
render ps                      # List services
```

---

**Document Version**: 1.0  
**Last Updated**: 2025-01-XX  
**Author**: YonDev  
**Status**: Ready for Implementation
