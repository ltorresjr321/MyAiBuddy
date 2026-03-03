# LifeCoach AI - User Stories & Development Tickets

**Format:** Organized by feature epic, then broken into user stories and technical tickets  
**Priority:** P0 (Critical) → P1 (High) → P2 (Medium) → P3 (Nice-to-have)

---

## Epic 1: User Authentication & Account Management

### User Stories

**US-001:** As a new user, I want to create an account so I can start using LifeCoach AI.
- **Priority:** P0
- **Acceptance Criteria:**
  - Email/password sign-up form
  - Email validation
  - Password strength requirements
  - Confirmation email sent
  - User redirected to chat after verification

**US-002:** As a returning user, I want to log in so I can access my conversation history.
- **Priority:** P0
- **Acceptance Criteria:**
  - Email/password login form
  - "Remember me" option
  - Error messages for invalid credentials
  - Redirect to last conversation or new chat

**US-003:** As a user, I want to reset my password if I forget it.
- **Priority:** P1
- **Acceptance Criteria:**
  - "Forgot password" link on login
  - Email with reset link sent
  - Secure reset form
  - Success confirmation

**US-004:** As a user, I want to update my profile information.
- **Priority:** P2
- **Acceptance Criteria:**
  - Edit name, email
  - Change password
  - Set preferences (theme, AI personality)
  - Save changes persistently

### Development Tickets

**AUTH-001:** Set up Supabase Auth integration
- Configure Supabase project
- Install Supabase client SDK
- Set up environment variables
- **Estimate:** 3 hours

**AUTH-002:** Create auth context/provider
- Build React context for auth state
- Implement useAuth hook
- Handle session persistence
- **Estimate:** 2 hours

**AUTH-003:** Build signup page UI
- Create form with email + password fields
- Add client-side validation
- Add loading states
- Style with shadcn/ui components
- **Estimate:** 4 hours

**AUTH-004:** Implement signup logic
- Connect form to Supabase signup
- Handle errors gracefully
- Send verification email
- Create user record in database
- **Estimate:** 3 hours

**AUTH-005:** Build login page UI
- Create login form
- Add "Remember me" checkbox
- Add "Forgot password" link
- **Estimate:** 3 hours

**AUTH-006:** Implement login logic
- Connect to Supabase login
- Store session token
- Redirect logic
- **Estimate:** 2 hours

**AUTH-007:** Create protected route middleware
- Check auth state on route change
- Redirect unauthenticated users
- **Estimate:** 2 hours

**AUTH-008:** Build password reset flow
- Create reset request page
- Create reset confirmation page
- Send reset emails via Supabase
- **Estimate:** 4 hours

**AUTH-009:** Build profile settings page
- Create settings UI
- Add form for profile updates
- Implement save logic
- **Estimate:** 4 hours

**AUTH-010:** Set up Row Level Security (RLS)
- Define RLS policies for users table
- Test data access controls
- Document policies
- **Estimate:** 3 hours

---

## Epic 2: Chat Interface & Conversations

### User Stories

**US-005:** As a user, I want to send messages to LifeCoach AI and get responses.
- **Priority:** P0
- **Acceptance Criteria:**
  - Text input for messages
  - Send button (or Enter key)
  - Messages appear in conversation
  - AI responses stream in real-time

**US-006:** As a user, I want to view my conversation history.
- **Priority:** P0
- **Acceptance Criteria:**
  - List of past conversations
  - Click to open conversation
  - Scroll through message history
  - Timestamps visible

**US-007:** As a user, I want to start a new conversation.
- **Priority:** P0
- **Acceptance Criteria:**
  - "New Chat" button visible
  - Creates fresh conversation
  - Previous chat saved

**US-008:** As a user, I want to delete or archive conversations.
- **Priority:** P2
- **Acceptance Criteria:**
  - Delete option per conversation
  - Confirmation before deletion
  - Archive option (hide but keep)

### Development Tickets

**CHAT-001:** Design chat UI layout
- Sidebar for conversations
- Main chat area
- Message input at bottom
- Responsive layout
- **Estimate:** 4 hours

**CHAT-002:** Build message list component
- Display user and AI messages
- Style differently (user vs AI)
- Auto-scroll to latest
- **Estimate:** 3 hours

**CHAT-003:** Build message input component
- Textarea with auto-resize
- Send button
- Character count (optional)
- Disable while sending
- **Estimate:** 3 hours

**CHAT-004:** Create conversations database table
- Migration file
- Add indexes
- Set up RLS
- **Estimate:** 1 hour

**CHAT-005:** Create messages database table
- Migration file
- Foreign key to conversations
- Indexes for performance
- **Estimate:** 1 hour

**CHAT-006:** Build conversation API endpoints
- GET /api/conversations (list)
- POST /api/conversations (create)
- DELETE /api/conversations/:id
- **Estimate:** 3 hours

**CHAT-007:** Build conversation list component
- Fetch user's conversations
- Display with titles and timestamps
- Click to switch conversation
- **Estimate:** 4 hours

**CHAT-008:** Implement message sending logic
- Optimistic UI update
- POST to API
- Handle errors
- **Estimate:** 3 hours

**CHAT-009:** Set up real-time subscriptions
- Subscribe to new messages
- Update UI when AI responds
- Handle connection issues
- **Estimate:** 4 hours

**CHAT-010:** Add conversation CRUD operations
- New chat button
- Delete confirmation modal
- Archive functionality
- **Estimate:** 4 hours

---

## Epic 3: AI Integration & Intelligence

### User Stories

**US-009:** As a user, I want AI responses that understand my context.
- **Priority:** P0
- **Acceptance Criteria:**
  - AI responds relevantly to my questions
  - Responses feel natural and helpful
  - AI maintains context within conversation

**US-010:** As a user, I want the AI to have different personality modes.
- **Priority:** P1
- **Acceptance Criteria:**
  - Can choose: Coach, Calm, or Direct mode
  - AI's tone matches selected mode
  - Mode persists across sessions

**US-011:** As a user, I want fast AI responses.
- **Priority:** P1
- **Acceptance Criteria:**
  - Response starts streaming within 2 seconds
  - No blocking UI
  - Loading indicator while waiting

### Development Tickets

**AI-001:** Set up OpenAI API integration
- Create OpenAI account
- Get API key
- Install OpenAI SDK
- **Estimate:** 1 hour

**AI-002:** Create chat API route
- POST /api/chat endpoint
- Accept message + conversation_id
- Return AI response
- **Estimate:** 2 hours

**AI-003:** Implement system prompt engineering
- Write base system prompt
- Add personality variations
- Include context formatting
- **Estimate:** 3 hours

**AI-004:** Add conversation context loading
- Fetch recent messages from DB
- Format for OpenAI API
- Limit context window (cost optimization)
- **Estimate:** 3 hours

**AI-005:** Implement streaming responses
- Set up Server-Sent Events (SSE)
- Stream OpenAI completion
- Update UI incrementally
- **Estimate:** 5 hours

**AI-006:** Build model routing logic
- Classify query complexity
- Route simple → GPT-4o-mini
- Route complex → GPT-4o
- **Estimate:** 3 hours

**AI-007:** Add token counting
- Count input tokens
- Count output tokens
- Log costs per request
- **Estimate:** 2 hours

**AI-008:** Implement rate limiting
- Free tier: 5 req/min
- Pro tier: 30 req/min
- Return 429 when exceeded
- **Estimate:** 3 hours

**AI-009:** Add error handling & fallbacks
- Handle OpenAI timeouts
- Handle API errors
- Show friendly error messages
- **Estimate:** 3 hours

**AI-010:** Create personality selector UI
- Settings option for mode
- Coach / Calm / Direct toggle
- Persist preference
- **Estimate:** 2 hours

---

## Epic 4: Memory System

### User Stories

**US-012:** As a user, I want the AI to remember important facts about me.
- **Priority:** P0
- **Acceptance Criteria:**
  - AI recalls my name, goals, preferences
  - Memories persist across sessions
  - AI uses memories in responses

**US-013:** As a user, I want to view what the AI remembers about me.
- **Priority:** P1
- **Acceptance Criteria:**
  - Page showing all memories
  - Organized by category
  - Timestamps visible

**US-014:** As a user, I want to edit or delete memories.
- **Priority:** P1
- **Acceptance Criteria:**
  - Click to edit memory
  - Delete with confirmation
  - Changes reflect immediately

### Development Tickets

**MEM-001:** Create memories database table
- Migration file
- Categories enum
- Embedding column (for Phase 2)
- **Estimate:** 1 hour

**MEM-002:** Build memory extraction logic
- Use GPT-4o-mini to extract facts
- Classify into categories
- Save to database
- **Estimate:** 4 hours

**MEM-003:** Create memory API endpoints
- GET /api/memory (list)
- POST /api/memory (create)
- PUT /api/memory/:id (update)
- DELETE /api/memory/:id
- **Estimate:** 3 hours

**MEM-004:** Integrate memory into chat context
- Fetch relevant memories
- Add to system prompt
- Keep under token limit
- **Estimate:** 3 hours

**MEM-005:** Build memory viewer UI
- List all memories
- Group by category
- Show timestamps
- **Estimate:** 4 hours

**MEM-006:** Add memory edit functionality
- Inline editing
- Save button per memory
- Cancel button
- **Estimate:** 3 hours

**MEM-007:** Add memory deletion
- Delete button per memory
- Confirmation modal
- Remove from DB
- **Estimate:** 2 hours

**MEM-008:** Implement privacy controls
- Toggle to pause memory collection
- Clear all memories button
- Export memories (JSON)
- **Estimate:** 3 hours

---

## Epic 5: Ad Integration (Free Tier)

### User Stories

**US-015:** As a free user, I see ads after sending several messages.
- **Priority:** P0
- **Acceptance Criteria:**
  - Ad appears after 5 messages
  - Chat input locked until ad viewed
  - Ad can be closed after 5 seconds

**US-016:** As a free user, I can unlock more messages by watching ads.
- **Priority:** P0
- **Acceptance Criteria:**
  - Ad modal appears when limit reached
  - Timer counts down 5 seconds
  - "Continue" button unlocks chat
  - Counter resets after ad

**US-017:** As a free user, I see prompts to upgrade to remove ads.
- **Priority:** P1
- **Acceptance Criteria:**
  - "Upgrade" button in ad modal
  - Banner in sidebar
  - Links to subscription page

### Development Tickets

**AD-001:** Set up Google AdSense account
- Register website
- Get ad unit code
- Add ads.txt file
- **Estimate:** 2 hours

**AD-002:** Create ad impression tracking table
- Migration file
- Track ad_id, user_id, clicked
- **Estimate:** 1 hour

**AD-003:** Build prompt counter logic
- Increment on each message
- Store in user record
- Reset after ad viewed
- **Estimate:** 2 hours

**AD-004:** Create ad banner component
- Display ad unit
- Handle ad load failures
- Responsive sizing
- **Estimate:** 3 hours

**AD-005:** Create ad modal component
- Full-screen overlay
- Load ad
- 5-second timer
- Close button (after timer)
- **Estimate:** 4 hours

**AD-006:** Implement ad unlock logic
- POST /api/ads/unlock endpoint
- Reset prompt counter
- Log impression to DB
- **Estimate:** 2 hours

**AD-007:** Add upgrade prompts
- CTA in ad modal
- Banner in sidebar
- Link to /pricing
- **Estimate:** 2 hours

**AD-008:** Test ad flow end-to-end
- Verify counter increments
- Verify ad displays
- Verify unlock works
- **Estimate:** 2 hours

---

## Epic 6: Subscription & Payments

### User Stories

**US-018:** As a user, I want to upgrade to a paid plan.
- **Priority:** P0
- **Acceptance Criteria:**
  - View pricing page
  - Click "Upgrade to Pro"
  - Enter payment details (Stripe Checkout)
  - Redirected after successful payment
  - Ads removed immediately

**US-019:** As a subscribed user, I want to manage my subscription.
- **Priority:** P1
- **Acceptance Criteria:**
  - View current plan
  - See next billing date
  - Cancel subscription
  - Reactivate if canceled

**US-020:** As a user, I want to see what features are available in each tier.
- **Priority:** P1
- **Acceptance Criteria:**
  - Pricing page with feature comparison
  - Clear labels: Free, Pro, Elite
  - Monthly and yearly pricing
  - FAQ section

### Development Tickets

**SUB-001:** Set up Stripe account
- Create Stripe account
- Get API keys (test + live)
- Configure webhook endpoint
- **Estimate:** 2 hours

**SUB-002:** Create Stripe products & prices
- Free tier (metadata only)
- Pro tier ($10/month)
- Elite tier (Phase 2)
- **Estimate:** 1 hour

**SUB-003:** Create subscriptions database table
- Migration file
- Link to user
- Store Stripe IDs
- **Estimate:** 1 hour

**SUB-004:** Build pricing page UI
- Feature comparison table
- Pricing cards
- CTA buttons
- **Estimate:** 4 hours

**SUB-005:** Implement Stripe Checkout flow
- POST /api/subscription/create endpoint
- Create Checkout session
- Redirect to Stripe
- **Estimate:** 3 hours

**SUB-006:** Set up Stripe webhook handler
- POST /api/subscription/webhook
- Verify webhook signature
- Handle events (see below)
- **Estimate:** 4 hours

**SUB-007:** Handle checkout.session.completed event
- Update user tier
- Create subscription record
- Send confirmation email
- **Estimate:** 2 hours

**SUB-008:** Handle subscription lifecycle events
- subscription.updated
- subscription.deleted
- invoice.payment_failed
- **Estimate:** 3 hours

**SUB-009:** Build subscription management UI
- Show current plan
- Next billing date
- Cancel button
- Reactivate button
- **Estimate:** 4 hours

**SUB-010:** Implement subscription cancellation
- Create Stripe portal session
- Or direct API cancel
- Update user tier after period ends
- **Estimate:** 3 hours

**SUB-011:** Add tier-based feature gating
- Check user.tier in API routes
- Hide/show features based on tier
- Show upgrade prompts
- **Estimate:** 3 hours

---

## Epic 7: UI/UX Polish & Onboarding

### User Stories

**US-021:** As a new user, I want guidance on how to use LifeCoach AI.
- **Priority:** P1
- **Acceptance Criteria:**
  - Welcome message on first login
  - Tutorial tooltips on key features
  - Example prompts to get started
  - Can skip onboarding

**US-022:** As a user, I want a professional-looking interface.
- **Priority:** P1
- **Acceptance Criteria:**
  - Clean, modern design
  - Consistent color scheme
  - Smooth animations
  - Responsive on mobile

**US-023:** As a user, I want dark mode for late-night use.
- **Priority:** P2
- **Acceptance Criteria:**
  - Toggle in settings
  - Persists across sessions
  - All pages support dark mode

### Development Tickets

**UI-001:** Design and implement app shell
- Navigation bar
- Sidebar layout
- Footer
- **Estimate:** 4 hours

**UI-002:** Create onboarding flow
- Welcome modal on first login
- 3-step tutorial
- Sample prompts
- Skip option
- **Estimate:** 5 hours

**UI-003:** Add loading states & skeletons
- Skeleton screens for data loading
- Spinners for actions
- Progress bars where appropriate
- **Estimate:** 3 hours

**UI-004:** Implement error states
- Empty states (no conversations)
- Error messages (styled)
- 404 page
- 500 page
- **Estimate:** 3 hours

**UI-005:** Add animations & transitions
- Page transitions
- Message slide-in
- Button hover effects
- **Estimate:** 3 hours

**UI-006:** Optimize mobile experience
- Touch-friendly tap targets
- Mobile menu
- Responsive chat layout
- **Estimate:** 4 hours

**UI-007:** Implement dark mode
- Theme context
- CSS variable system
- Toggle in settings
- Persist preference
- **Estimate:** 4 hours

**UI-008:** Improve accessibility
- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader testing
- **Estimate:** 4 hours

**UI-009:** Build landing page
- Hero section
- Features section
- Pricing section
- CTA to sign up
- **Estimate:** 5 hours

**UI-010:** Add micro-interactions
- Like button on messages (future)
- Copy button for AI responses
- Typing indicators
- **Estimate:** 3 hours

---

## Epic 8: Testing & Quality Assurance

### Development Tickets

**TEST-001:** Set up testing framework
- Install Playwright
- Configure test environment
- **Estimate:** 2 hours

**TEST-002:** Write auth flow tests
- Test signup
- Test login
- Test password reset
- **Estimate:** 4 hours

**TEST-003:** Write chat functionality tests
- Test sending messages
- Test conversation creation
- Test message persistence
- **Estimate:** 4 hours

**TEST-004:** Write subscription flow tests
- Test Stripe Checkout (test mode)
- Test webhook handling
- Test tier changes
- **Estimate:** 4 hours

**TEST-005:** Write ad logic tests
- Test prompt counter
- Test ad triggering
- Test unlock mechanism
- **Estimate:** 3 hours

**TEST-006:** Perform cross-browser testing
- Test on Chrome
- Test on Firefox
- Test on Safari
- **Estimate:** 3 hours

**TEST-007:** Perform mobile testing
- Test on iOS Safari
- Test on Android Chrome
- Test responsive layouts
- **Estimate:** 3 hours

**TEST-008:** Security testing
- Test RLS policies
- Test API authentication
- Test CSRF protection
- **Estimate:** 3 hours

**TEST-009:** Load testing
- Simulate 100 concurrent users
- Test database performance
- Test API rate limiting
- **Estimate:** 3 hours

**TEST-010:** Bug bash session
- Manual testing of all features
- Document bugs in backlog
- Prioritize P0/P1 bugs
- **Estimate:** 4 hours

---

## Epic 9: Documentation & Legal

### Development Tickets

**DOC-001:** Write Terms of Service
- Based on template
- Customize for LifeCoach AI
- Legal review (if budget allows)
- **Estimate:** 3 hours

**DOC-002:** Write Privacy Policy
- GDPR compliance
- Data collection disclosure
- Cookie policy
- **Estimate:** 3 hours

**DOC-003:** Create help documentation
- Getting started guide
- FAQ
- Troubleshooting
- **Estimate:** 4 hours

**DOC-004:** Write API documentation (internal)
- Document all API routes
- Request/response formats
- Error codes
- **Estimate:** 3 hours

**DOC-005:** Create README for developers
- Setup instructions
- Development workflow
- Deployment process
- **Estimate:** 2 hours

---

## Epic 10: Launch Preparation

### Development Tickets

**LAUNCH-001:** Set up production environment
- Configure Vercel prod settings
- Set production environment variables
- Configure custom domain
- **Estimate:** 2 hours

**LAUNCH-002:** Set up monitoring & alerts
- Configure Sentry
- Set up error alerts
- Configure uptime monitoring
- **Estimate:** 2 hours

**LAUNCH-003:** Set up analytics
- Configure PostHog
- Set up conversion funnels
- Create dashboards
- **Estimate:** 3 hours

**LAUNCH-004:** Prepare social media assets
- Create Product Hunt listing
- Write launch post
- Create demo video/screenshots
- **Estimate:** 4 hours

**LAUNCH-005:** Set up customer support
- Create support email
- Set up ticketing system (basic)
- Write response templates
- **Estimate:** 2 hours

**LAUNCH-006:** Perform final pre-launch checks
- Test all critical paths
- Verify payment processing
- Check legal pages
- **Estimate:** 3 hours

---

## Priority Matrix for Week 1 Kickoff

### Must Do First (Week 1)
1. AUTH-001: Supabase setup
2. AUTH-002: Auth context
3. CHAT-004: Conversations table
4. CHAT-005: Messages table
5. AUTH-003/004: Signup flow
6. AUTH-005/006: Login flow

### Can Start in Parallel
- UI-001: App shell (needed for everything)
- CHAT-001: Chat UI layout (needed for Week 3)

### Defer to Later Weeks
- Everything else follows the timeline from Week 2+

---

## Ticket Naming Convention

**Format:** `[EPIC]-[NUMBER]: [Short Description]`

**Examples:**
- AUTH-001: Supabase integration
- CHAT-010: Conversation CRUD
- AI-005: Streaming responses

**Labels:**
- `p0-critical` - Must have for launch
- `p1-high` - Important but not blocking
- `p2-medium` - Nice to have
- `p3-low` - Future enhancement
- `bug` - Something broken
- `tech-debt` - Code quality issue
- `documentation` - Docs needed

---

## Estimation Key

- **1-2 hours:** Small task, well-defined
- **3-4 hours:** Medium task, some complexity
- **5-6 hours:** Large task, requires research
- **7+ hours:** Epic, should be broken down further

**Tip:** If estimate > 6 hours, break it into smaller tickets.

---

## Next Steps

1. **Create GitHub Issues** from these tickets
2. **Set up project board** (Kanban or Linear)
3. **Assign to Week 1** sprint
4. **Start with AUTH-001** and work down the list

**Ready to build? Let's ship this! 🚀**
