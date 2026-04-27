# Aether Orchestra - Monetization Strategy

## Freemium Tier Model

### Free Tier (Local Mode)
- **Price**: $0
- **Agents**: Up to 3 agents per task
- **Tasks**: 10 per month
- **Features**:
  - Local OpenClaw instance (self-hosted)
  - Basic agent team (Researcher, Coder, Writer)
  - Community support
  - Standard Ralph Loop
- **Limitations**:
  - No hosted gateway
  - No persistent cloud history
  - No advanced QA automation
  - 30-minute timeout per task

### Pro Tier ($19/month)
- **Agents**: Up to 5 agents per task
- **Tasks**: Unlimited
- **Features**:
  - Hosted OpenClaw gateway (99.9% uptime SLA)
  - Full specialist team (8 agent types)
  - Advanced Ralph Loop with memory
  - Cloud-synced history
  - Priority WebSocket updates
  - 2-hour timeout per task
  - Email support

### Enterprise Tier ($49/month per seat)
- **Agents**: Unlimited
- **Tasks**: Unlimited
- **Features**:
  - Dedicated OpenClaw instance
  - Custom agent personalities (SOUL.md editing)
  - SSO / SAML authentication
  - Audit logs & compliance reports
  - On-premise deployment option
  - Custom skill development
  - 24/7 priority support
  - 6-hour timeout per task

---

## Revenue Streams

### 1. Subscription Revenue
Primary model. Monthly recurring revenue from Pro and Enterprise tiers.

### 2. Usage-Based Overage
- $0.05 per agent-minute beyond plan limits
- $0.10 per artifact stored beyond 1GB
- API access: $0.001 per call for external integrations

### 3. Marketplace (Future)
- Premium agent templates
- Industry-specific skill packs (legal, medical, finance)
- Custom orchestration workflows
- Agent personality packs

### 4. Managed OpenClaw Hosting
- White-label deployments for agencies
- Multi-tenant workspace management
- Custom domain + branding

---

## Implementation

### Stripe Integration
```typescript
// In your backend or edge function
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create checkout session
const session = await stripe.checkout.sessions.create({
  mode: 'subscription',
  line_items: [{
    price: 'price_pro_monthly', // from Stripe dashboard
    quantity: 1,
  }],
  success_url: `${origin}/settings?checkout=success`,
  cancel_url: `${origin}/settings?checkout=cancel`,
});
```

### Tier Enforcement
```typescript
// Middleware / edge function
function checkTierLimit(user: UserProfile, action: string) {
  const tiers = {
    free: { maxAgents: 3, maxTasksPerMonth: 10 },
    pro: { maxAgents: 5, maxTasksPerMonth: Infinity },
    enterprise: { maxAgents: Infinity, maxTasksPerMonth: Infinity },
  };

  const limit = tiers[user.tier];
  if (action === 'spawn_agent' && user.activeAgents >= limit.maxAgents) {
    throw new Error(`Upgrade to Pro for more agents (${limit.maxAgents} max)`);
  }
}
```

### Conversion Funnel
1. User installs PWA (free)
2. Runs 2-3 tasks locally (free)
3. Hits agent/task limit
4. Sees upgrade prompt in-app
5. One-click Stripe checkout
6. Immediate feature unlock

---

## Pricing Psychology
- **Anchoring**: Enterprise at $49 makes Pro at $19 feel affordable
- **Decoy**: Free tier is intentionally limited to push Pro conversion
- **Progressive disclosure**: More features unlock as user invests time
- **Social proof**: "Join 10,000+ orchestras" on upgrade screen
