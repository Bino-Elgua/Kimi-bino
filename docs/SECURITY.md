# Aether Orchestra - Security, Performance & Accessibility

## Security

### OpenClaw Security Model
- **API Key Rotation**: Keys expire every 90 days. Auto-refresh via webhook.
- **Agent Sandboxing**: All agent code runs in isolated containers with no network egress by default.
- **Secret Detection**: Guardian agent scans all outputs for leaked secrets (API keys, passwords).
- **Input Sanitization**: All user inputs sanitized before reaching agents. HTML/JS injection blocked.
- **Rate Limiting**: 120 requests/minute per API key. Burst protection enabled.
- **CORS Policy**: Strict allowlist. Only configured origins can connect.

### Red Lines (Never Allow)
- Agents executing `rm -rf /` or equivalent destructive commands
- Exposing API keys, passwords, or tokens in any output
- Making network requests to non-allowlisted domains
- Accessing filesystem outside workspace directory
- Running cryptocurrency miners or botnets
- Sending spam/phishing emails
- Accessing user PII without explicit consent

### Data Privacy
- Task data stored encrypted at rest (AES-256)
- No training data retention: OpenClaw does not use task data for model training
- GDPR compliant: Right to erasure within 30 days
- Local-first: Free tier never sends data to cloud

---

## Performance

### Target Metrics
- **Time to Interactive**: < 2s on 3G
- **First Contentful Paint**: < 1s
- **Animation Frame Rate**: 60fps minimum, 120fps target on capable devices
- **Bundle Size**: < 200KB initial JS (gzipped)
- **Memory Usage**: < 100MB on mobile

### Optimizations Implemented
- **Code Splitting**: Each view lazy-loaded
- **Tree Shaking**: Three.js components only import used modules
- **Canvas Background**: requestAnimationFrame with visibility pausing
- **Zustand Stores**: Selective subscriptions to prevent re-renders
- **PWA Caching**: Service worker caches static assets
- **Image Optimization**: All icons SVG, no raster assets

### Performance Observer
```typescript
// Real-time performance monitoring
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.entryType === 'measure' && entry.duration > 16.67) {
      console.warn('[Perf] Long frame:', entry.duration.toFixed(2), 'ms');
    }
  }
});
observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
```

---

## Accessibility

### WCAG 2.1 AA Compliance
- **Keyboard Navigation**: All interactive elements focusable with Tab
- **ARIA Labels**: Semantic roles and labels on all components
- **Color Contrast**: All text meets 4.5:1 ratio minimum
- **Reduced Motion**: `prefers-reduced-motion` respected globally
- **Screen Reader**: Full compatibility with VoiceOver, TalkBack, NVDA

### Implementation
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Focus Management
- Focus trap in modals/drawers
- Auto-focus on view transitions
- Skip link for keyboard users
- Visible focus indicators with 2px cyan outline

---

## Mobile-First Design
- Touch targets minimum 44x44px
- Bottom navigation for thumb reach
- Swipe gestures for back navigation
- Native-like haptic feedback
- Safe area insets for notched devices
- Viewport-fit=cover for edge-to-edge display

## Browser Support
- Chrome/Edge 120+
- Firefox 121+
- Safari 17+
- iOS Safari 17+ (PWA installable)
- Chrome Android 120+

## Web Neural Network (WebNN)
Experimental on-device personalization:
```typescript
if ('ml' in navigator) {
  // Use WebNN for tiny on-device inference
  // e.g., sentiment analysis for mood-adaptive UI
}
```
