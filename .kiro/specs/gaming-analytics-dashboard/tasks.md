# Implementation Plan

**Note:** For setup without Docker, see [SETUP-WITHOUT-DOCKER.md](../../../SETUP-WITHOUT-DOCKER.md) for instructions on using local PostgreSQL/SQLite and in-memory alternatives for Redis/MongoDB.

## Recent Updates (Session Summary)

### Completed in This Session:
- ✅ Fixed Steam OpenID integration (Steam ID extraction from callback URL)
- ✅ Enhanced mock database to support `db.fn.now()` function calls
- ✅ Made sync job creation non-blocking to prevent callback hangs
- ✅ Implemented platform callback page with proper error handling
- ✅ Successfully tested end-to-end Steam account linking

### Current Status:
- **MVP Core Complete:** Authentication, platform linking (Steam), and basic UI are functional
- **Steam Integration:** Fully working with proper OpenID flow and profile fetching
- **Database:** Using mock in-memory database (SQLite migration available)
- **Next Priority:** Implement data transformation pipeline to process and store Steam game data

---

- [x] 1. Set up project structure and development environment
  - Initialize monorepo with frontend and backend workspaces
  - Configure TypeScript for both frontend and backend
  - Set up ESLint, Prettier, and Husky for code quality
  - Configure database options: Docker Compose OR local PostgreSQL/SQLite (see SETUP-WITHOUT-DOCKER.md)
  - Configure environment variables and secrets management
  - Set up Vite for frontend with React and Tailwind CSS
  - Set up Express.js backend with TypeScript
  - _Requirements: 17.1, 17.2_
  - _Note: Docker is optional. Use SQLite + in-memory cache for simplest local development._

- [x] 2. Implement core data models and database schema
  - **Note:** Mock database enhanced to support `db.fn.now()` and function calls in insert/update operations





- [x] 2.1 Create database migration system

  - Set up migration tool (e.g., Knex.js or TypeORM migrations)
  - Create initial migration for User, PlatformAccount, Game, GameSession, Achievement, Purchase tables
  - Add indexes as specified in design document

  - _Requirements: 4.1, 4.3_

- [x] 2.2 Implement TypeScript interfaces for unified data model

  - Define interfaces for all entities (User, Game, GameSession, etc.)
  - Create type guards for runtime validation
  - Export types for use across frontend and backend
  - _Requirements: 4.1, 17.2_

- [ ]* 2.3 Write property test for data model validation
  - **Property 13: Platform data transforms to unified schema**
  - **Validates: Requirements 4.1**

- [x] 3. Build authentication system


- [x] 3.1 Implement user registration and login


  - Create registration endpoint with password hashing (bcrypt)
  - Create login endpoint with JWT token generation
  - Implement password validation rules
  - _Requirements: 1.2, 1.3_

- [ ]* 3.2 Write property tests for authentication
  - **Property 1: Registration creates encrypted accounts**
  - **Validates: Requirements 1.2**
  - **Property 2: Valid login establishes session**
  - **Validates: Requirements 1.3**

- [x] 3.3 Implement password reset flow


  - Create password reset request endpoint
  - Generate time-limited reset tokens
  - Create password reset confirmation endpoint
  - Send reset emails
  - _Requirements: 1.4_


- [ ]* 3.4 Write property tests for password reset
  - **Property 3: Password reset tokens expire**
  - **Validates: Requirements 1.4**
  - **Property 4: Authentication errors don't leak information**
  - **Validates: Requirements 1.5**

- [x] 3.5 Implement JWT middleware and token refresh


  - Create authentication middleware for protected routes
  - Implement token verification and validation
  - Create refresh token endpoint
  - _Requirements: 1.3_

- [x] 4. Implement OAuth integration framework



- [x] 4.1 Create base PlatformAdapter interface


  - Define abstract PlatformAdapter class with required methods
  - Implement token encryption/decryption utilities
  - Create OAuth flow helper functions
  - _Requirements: 2.1, 2.2, 2.3_

- [ ]* 4.2 Write property tests for OAuth token handling
  - **Property 6: Token exchange stores encrypted tokens**
  - **Validates: Requirements 2.3**
  - **Property 7: Expired tokens trigger re-authentication**
  - **Validates: Requirements 2.4**

- [x] 4.3 Implement Steam platform adapter


  - Create SteamAdapter class extending PlatformAdapter
  - Implement Steam OpenID authentication flow
  - Implement data fetching methods (games, playtime, achievements)
  - Implement data transformation to unified model
  - **Fixed:** Steam ID extraction from OpenID callback URL using URL parsing
  - **Fixed:** Proper handling of OpenID parameters (claimed_id, identity)
  - _Requirements: 2.1, 2.2, 4.1_

- [ ]* 4.4 Write property test for Steam data transformation
  - **Property 16: Playtime normalizes to minutes**
  - **Validates: Requirements 4.5**

- [x] 4.5 Implement platform linking endpoints

  - Create GET /api/platforms/:platform/auth-url endpoint
  - Create POST /api/platforms/:platform/callback endpoint
  - Create DELETE /api/platforms/:platform/disconnect endpoint
  - Store encrypted tokens in database
  - _Requirements: 2.1, 2.2, 2.3_

- [ ]* 4.6 Write property test for OAuth redirect URLs
  - **Property 5: OAuth redirect URLs are valid**
  - **Validates: Requirements 2.1**

- [x] 5. Build sync engine infrastructure
  - **Note:** Sync job creation made non-blocking to prevent callback hangs when Redis is unavailable


- [x] 5.1 Set up Bull queue for background jobs


  - Configure Redis connection for Bull
  - Create sync job queue with retry configuration
  - Implement job processor registration
  - _Requirements: 3.1, 3.2_

- [x] 5.2 Implement sync job orchestration


  - Create sync job creation function
  - Implement job status tracking
  - Create sync job state machine
  - _Requirements: 3.1, 3.3, 3.4_

- [ ]* 5.3 Write property tests for sync job lifecycle
  - **Property 8: New accounts trigger immediate sync**
  - **Validates: Requirements 3.1**
  - **Property 10: Successful sync updates timestamp**
  - **Validates: Requirements 3.3**
  - **Property 11: Failed syncs retry with backoff**
  - **Validates: Requirements 3.4**

- [x] 5.3 Implement rate limiting for platform APIs

  - Create RateLimiter class with token bucket algorithm
  - Configure platform-specific rate limits
  - Integrate rate limiter with platform adapters
  - _Requirements: 3.2_

- [ ]* 5.4 Write property test for rate limiting
  - **Property 9: Sync respects rate limits**
  - **Validates: Requirements 3.2**

- [x] 5.5 Implement error classification and handling

  - Create error classification function
  - Implement retry logic with exponential backoff
  - Create notification system for sync failures
  - _Requirements: 3.4, 10.1, 16.1_

- [ ]* 5.6 Write property tests for error handling
  - **Property 35: Sync failures create notifications**
  - **Validates: Requirements 10.1**

- [ ] 6. Implement data transformation pipeline



- [x] 6.1 Create data transformation utilities


  - Implement game title normalization function
  - Implement playtime unit conversion functions
  - Implement currency conversion service
  - _Requirements: 4.1, 4.5, 6.2_

- [ ]* 6.2 Write property tests for data transformation
  - **Property 16: Playtime normalizes to minutes**
  - **Validates: Requirements 4.5**
  - **Property 21: Currency conversion is consistent**
  - **Validates: Requirements 6.2**

- [x] 6.2 Implement game entity management


  - Create game upsert function with deduplication
  - Implement cross-platform game matching
  - Handle game metadata storage
  - _Requirements: 4.3_

- [ ]* 6.3 Write property test for cross-platform games
  - **Property 14: Cross-platform games link correctly**
  - **Validates: Requirements 4.3**

- [x] 6.3 Implement session and achievement storage


  - Create game session upsert function
  - Create achievement upsert function with duplicate detection
  - Implement achievement rarity calculation
  - _Requirements: 4.1, 7.3_

- [ ]* 6.4 Write property tests for achievement handling
  - **Property 15: Achievement names preserve platform identity**
  - **Validates: Requirements 4.4**
  - **Property 26: New achievements update entities**
  - **Validates: Requirements 7.3**

- [x] 7. Build analytics service





- [x] 7.1 Implement playtime analytics endpoints


  - Create GET /api/analytics/playtime endpoint
  - Implement total playtime aggregation
  - Implement playtime filtering by platform, date range, genre
  - Implement game-specific playtime distribution
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ]* 7.2 Write property tests for playtime analytics
  - **Property 17: Total playtime aggregates correctly**
  - **Validates: Requirements 5.2**
  - **Property 18: Filters apply correctly**
  - **Validates: Requirements 5.3**
  - **Property 19: Game playtime distributes by platform**
  - **Validates: Requirements 5.4**

- [x] 7.3 Implement spending analytics endpoints

  - Create GET /api/analytics/spending endpoint
  - Implement total spending aggregation with currency conversion
  - Implement spending trend calculations (monthly, quarterly, yearly)
  - _Requirements: 6.1, 6.2, 6.4_

- [ ]* 7.4 Write property tests for spending analytics
  - **Property 20: Spending aggregates across platforms**
  - **Validates: Requirements 6.1**
  - **Property 23: Spending trends group correctly**
  - **Validates: Requirements 6.4**

- [x] 7.5 Implement achievement analytics endpoints

  - Create GET /api/analytics/achievements endpoint
  - Implement achievement grouping by game and platform
  - Implement cross-platform achievement matching
  - _Requirements: 7.1, 7.4_

- [ ]* 7.6 Write property tests for achievement analytics
  - **Property 24: Achievements group by game and platform**
  - **Validates: Requirements 7.1**
  - **Property 27: Cross-platform achievements match**
  - **Validates: Requirements 7.4**

- [ ] 8. Implement caching layer
- [ ] 8.1 Set up Redis caching for analytics queries
  - Configure Redis client with connection pooling
  - Implement cache key generation strategy
  - Create cache middleware for Express routes
  - Implement cache invalidation on data updates
  - _Requirements: 15.3, 15.5_

- [ ]* 8.2 Write property tests for caching behavior
  - **Property 51: Cache serves recent queries**
  - **Validates: Requirements 15.3**
  - **Property 52: Cache invalidation refreshes in background**
  - **Validates: Requirements 15.5**


- [ ] 9. Build search and filtering system
- [ ] 9.1 Implement game search endpoint
  - Create GET /api/analytics/games with search parameter
  - Implement full-text search across title, genre, platform
  - Implement result ranking and relevance scoring
  - _Requirements: 8.1_

- [ ]* 9.2 Write property test for search functionality
  - **Property 29: Search matches multiple fields**
  - **Validates: Requirements 8.1**

- [ ] 9.3 Implement filtering and sorting
  - Add filter parameters (platform, genre, playtime range, date)
  - Implement multi-filter combination logic
  - Implement sorting options (alphabetical, playtime, recent, spending)
  - _Requirements: 8.2, 8.3_

- [ ]* 9.4 Write property tests for filtering and sorting
  - **Property 30: Multiple filters combine with AND logic**
  - **Validates: Requirements 8.2**
  - **Property 31: Sorting orders results correctly**
  - **Validates: Requirements 8.3**

- [ ] 10. Implement data export functionality
- [ ] 10.1 Create export service
  - Implement data aggregation for user export
  - Create JSON export formatter
  - Create CSV export formatter
  - Implement sensitive data filtering
  - _Requirements: 11.1, 11.2, 11.3_

- [ ]* 10.2 Write property tests for data export
  - **Property 39: Export contains all user data**
  - **Validates: Requirements 11.1**
  - **Property 40: Export supports multiple formats**
  - **Validates: Requirements 11.2**
  - **Property 41: Export excludes sensitive data**
  - **Validates: Requirements 11.3**
  - **Property 42: Platform-filtered export includes only that platform**
  - **Validates: Requirements 11.4**

- [ ] 10.3 Create export endpoints
  - Create POST /api/export/request endpoint
  - Create GET /api/export/:exportId/status endpoint
  - Create GET /api/export/:exportId/download endpoint
  - Implement async export generation with progress tracking
  - _Requirements: 11.1, 11.5_

- [ ] 11. Build notification system
- [ ] 11.1 Implement notification creation and storage
  - Create notification database table and model
  - Implement notification creation function
  - Create notification preferences management
  - _Requirements: 10.1, 10.2, 10.3, 10.5_

- [ ]* 11.2 Write property tests for notifications
  - **Property 36: Achievement unlocks trigger notifications**
  - **Validates: Requirements 10.2**
  - **Property 37: Milestones trigger notifications**
  - **Validates: Requirements 10.3**
  - **Property 38: Disabled notifications still log**
  - **Validates: Requirements 10.5**

- [ ] 11.2 Implement milestone detection
  - Create milestone checking function
  - Integrate milestone detection with sync completion
  - Create milestone notification templates
  - _Requirements: 10.3_

- [ ] 11.3 Create notification endpoints
  - Create GET /api/notifications endpoint
  - Create PUT /api/notifications/:id/read endpoint
  - Create DELETE /api/notifications/:id endpoint
  - _Requirements: 10.4_

- [ ] 12. Implement privacy and account management
- [ ] 12.1 Create privacy settings management
  - Implement privacy settings update endpoint
  - Create privacy filtering middleware
  - Implement data visibility controls
  - _Requirements: 12.1, 12.5_

- [ ] 12.2 Implement platform disconnection
  - Create platform disconnect endpoint
  - Implement OAuth token revocation
  - Add optional data deletion on disconnect
  - _Requirements: 12.2_

- [ ]* 12.3 Write property test for platform disconnect
  - **Property 43: Platform disconnect revokes tokens**
  - **Validates: Requirements 12.2**

- [ ] 12.3 Implement account deletion
  - Create account deletion endpoint
  - Implement complete data purge
  - Create audit log for deletions
  - _Requirements: 12.3_

- [ ]* 12.4 Write property test for account deletion
  - **Property 44: Account deletion purges all data**
  - **Validates: Requirements 12.3**

- [ ] 12.4 Implement data retention policies
  - Create retention policy configuration
  - Implement automatic old session deletion
  - Create scheduled cleanup job
  - _Requirements: 12.4_

- [ ]* 12.5 Write property test for data retention
  - **Property 45: Retention policy deletes old sessions**
  - **Validates: Requirements 12.4**

- [ ] 13. Build WebSocket real-time updates
- [ ] 13.1 Set up Socket.io server
  - Configure Socket.io with Express server
  - Implement authentication for WebSocket connections
  - Create room-based event distribution
  - _Requirements: 3.5, 19.1_

- [ ] 13.2 Implement sync status broadcasting
  - Emit sync start events
  - Emit sync progress events
  - Emit sync completion events
  - Emit sync error events
  - _Requirements: 19.1, 19.2, 19.3, 19.4_

- [ ]* 13.3 Write property test for sync status updates
  - **Property 12: Sync completion updates status indicator**
  - **Validates: Requirements 3.5**

- [ ] 14. Implement error logging and monitoring
- [ ] 14.1 Set up Winston logger
  - Configure Winston with multiple transports
  - Implement structured logging format
  - Create log levels and categories
  - _Requirements: 16.1_

- [ ]* 14.2 Write property tests for error logging
  - **Property 53: Errors log with complete context**
  - **Validates: Requirements 16.1**
  - **Property 54: Rate limit exceeded logs and cools down**
  - **Validates: Requirements 16.2**
  - **Property 56: Slow queries are logged**
  - **Validates: Requirements 16.4**

- [ ] 14.3 Implement error escalation
  - Create error escalation logic for repeated failures
  - Integrate with monitoring system (e.g., Sentry)
  - Implement alert notifications
  - _Requirements: 16.3, 16.5_

- [ ]* 14.4 Write property tests for error escalation
  - **Property 55: Repeated failures escalate**
  - **Validates: Requirements 16.3**
  - **Property 57: Critical errors send alerts**
  - **Validates: Requirements 16.5**

- [ ] 15. Checkpoint - Ensure all backend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Build frontend foundation


- [x] 16.1 Set up React application structure


  - Create component directory structure
  - Set up React Router for navigation
  - Configure Zustand for state management
  - Set up API client with axios
  - _Requirements: 14.1, 20.1_

- [x] 16.2 Implement Liquid Glass design system

  - Create CSS custom properties for colors, shadows, blur
  - Implement GlassCard component
  - Implement GlassButton component
  - Implement GlassPanel component
  - Create animation utilities
  - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

- [x] 16.3 Create layout components

  - Implement AppShell with navigation
  - Implement responsive Navigation component
  - Implement Sidebar for mobile
  - Implement responsive breakpoints
  - _Requirements: 14.1, 14.2_

- [ ] 17. Build authentication UI


- [x] 17.1 Create landing page

  - Design hero section with feature highlights
  - Implement call-to-action buttons
  - Add platform logos and screenshots
  - _Requirements: 1.1_

- [x] 17.2 Create login and registration pages

  - Implement registration form with validation
  - Implement login form
  - Add OAuth platform buttons
  - Implement error message display
  - _Requirements: 1.1, 1.2, 1.3, 1.5_

- [x] 17.3 Implement password reset flow

  - Create password reset request form
  - Create password reset confirmation form
  - Add email sent confirmation screen
  - _Requirements: 1.4_

- [x] 17.4 Implement authentication state management

  - Create auth store with Zustand
  - Implement token storage in localStorage
  - Create protected route wrapper
  - Implement automatic token refresh
  - _Requirements: 1.3_


- [x] 18. Build platform connection UI

- [x] 18.1 Create platform connection page
  - Display available platforms with icons
  - Show connection status for each platform
  - Implement OAuth initiation buttons
  - Display last sync time for connected platforms
  - _Requirements: 2.1, 2.5_

- [x] 18.2 Implement OAuth callback handling
  - Create OAuth callback route
  - Handle authorization code exchange
  - Display success/error messages
  - Redirect to dashboard on success
  - _Requirements: 2.2_

- [x] 18.3 Implement platform disconnection

  - Add disconnect button for each platform
  - Show confirmation modal
  - Handle token revocation
  - Update UI state after disconnection
  - _Requirements: 12.2_

- [x] 19. Build main dashboard
  - **Note:** Dashboard displays real gaming stats from synced Steam data

- [ ]* 19.1 Create dashboard grid layout
  - Implement responsive grid system
  - Add drag-and-drop functionality with react-grid-layout
  - Implement widget add/remove controls
  - Persist layout changes to backend
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ]* 19.2 Write property tests for widget configuration
  - **Property 32: Widget configuration persists immediately**
  - **Validates: Requirements 9.3**
  - **Property 33: Widget removal triggers reflow**
  - **Validates: Requirements 9.4**
  - **Property 34: Layout reset restores defaults**
  - **Validates: Requirements 9.5**

- [ ]* 19.3 Implement sync status indicator
  - Create SyncStatusBar component
  - Display real-time sync progress via WebSocket
  - Show per-platform sync status
  - Display sync errors with details
  - Add manual sync trigger button
  - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5_

- [x] 19.4 Create dashboard summary widgets



  - Implement total playtime widget
  - Implement total spending widget
  - Implement achievement count widget
  - Implement recent activity widget
  - _Requirements: 5.1, 6.1_

- [-] 20. Build analytics visualization modules






- [ ] 20.1 Implement playtime pie chart widget
  - Create PlaytimePieChart component using Recharts
  - Fetch and display game distribution data
  - Add interactive tooltips
  - Implement responsive sizing
  - _Requirements: 5.1, 14.5_

- [ ] 20.2 Implement spending bar chart widget
  - Create SpendingBarChart component using Recharts
  - Display spending over time (monthly/quarterly/yearly)
  - Add time period selector
  - Implement currency display
  - _Requirements: 6.1, 6.4_

- [ ] 20.3 Implement playtime heatmap widget
  - Create PlaytimeHeatmap component using D3.js
  - Display daily activity calendar view
  - Add color intensity based on playtime
  - Implement date range selection
  - _Requirements: 5.1_

- [x] 20.4 Implement achievement timeline widget







  - Create AchievementTimeline component
  - Display achievements chronologically
  - Add filtering by platform and game
  - Show achievement rarity badges
  - _Requirements: 7.1, 7.2_

- [ ] 20.5 Implement virtual scrolling for large lists
  - Integrate react-window for game library
  - Implement virtual scrolling for achievement lists
  - Add loading skeletons
  - _Requirements: 15.2_

- [ ]* 20.6 Write property test for virtual scrolling
  - **Property 50: Virtual scrolling activates for large lists**
  - **Validates: Requirements 15.2**

- [ ] 21. Build game detail page
- [ ] 21.1 Create game detail layout
  - Design game header with cover image
  - Display game metadata (developer, publisher, release date)
  - Show platform availability badges
  - _Requirements: 13.1_

- [ ] 21.2 Implement game analytics sections
  - Display total playtime with platform breakdown
  - Show session history timeline
  - Display achievements with unlock dates
  - Show spending for game (DLC, in-game purchases)
  - Display platform-specific stats if available
  - _Requirements: 13.2, 13.3, 13.4, 13.5_

- [ ]* 21.3 Write property tests for game detail data
  - **Property 46: Game details include all metrics**
  - **Validates: Requirements 13.2**
  - **Property 47: Multi-platform games aggregate and break down**
  - **Validates: Requirements 13.3**
  - **Property 48: Session history provides timeline data**
  - **Validates: Requirements 13.4**
  - **Property 49: Platform stats display when available**
  - **Validates: Requirements 13.5**

- [ ] 22. Build spending analytics page
- [ ] 22.1 Create spending overview
  - Display total spending across all platforms
  - Show spending by platform breakdown
  - Implement currency selector
  - _Requirements: 6.1, 6.2_

- [ ] 22.2 Implement spending trends visualization
  - Create monthly spending chart
  - Create quarterly spending chart
  - Create yearly spending chart
  - Add comparison with previous periods
  - _Requirements: 6.4_

- [ ] 22.3 Create spending by game breakdown
  - Display top games by spending
  - Show DLC and in-game purchase breakdown
  - Add filtering by date range
  - _Requirements: 6.1_

- [ ] 23. Build achievements page
- [ ] 23.1 Create achievement gallery
  - Display achievements grouped by game
  - Show achievement icons with lazy loading
  - Display unlock dates and rarity
  - Implement filtering by platform and completion status
  - _Requirements: 7.1, 7.2, 7.5_

- [ ]* 23.2 Write property tests for achievement display
  - **Property 25: Achievement display includes required data**
  - **Validates: Requirements 7.2**
  - **Property 28: Achievement icons cache correctly**
  - **Validates: Requirements 7.5**

- [ ] 23.3 Implement achievement statistics
  - Display total achievements unlocked
  - Show completion percentage per game
  - Display rarest achievements
  - Show achievement unlock timeline
  - _Requirements: 7.1, 7.2_

- [ ] 24. Build search and filter UI
- [ ] 24.1 Create search interface
  - Implement search input with debouncing
  - Display search results with highlighting
  - Add search suggestions
  - Handle empty results state
  - _Requirements: 8.1, 8.4_

- [ ] 24.2 Implement filter controls
  - Create platform filter checkboxes
  - Create genre filter dropdown
  - Create playtime range slider
  - Create date range picker
  - Add clear filters button
  - _Requirements: 8.2, 8.5_

- [ ] 24.3 Implement sorting controls
  - Add sort dropdown (alphabetical, playtime, recent, spending)
  - Implement sort direction toggle
  - Persist sort preferences
  - _Requirements: 8.3_

- [ ] 25. Build settings and profile pages
- [ ] 25.1 Create user profile page
  - Display user information
  - Show gaming statistics summary
  - Implement avatar upload
  - Add display name editing
  - _Requirements: 12.1_

- [ ] 25.2 Create privacy settings page
  - Implement profile visibility controls
  - Add data visibility toggles (playtime, spending, achievements)
  - Display connected platforms with status
  - Add platform disconnect buttons
  - _Requirements: 12.1, 12.2_

- [ ] 25.3 Create notification preferences
  - Add notification type toggles
  - Implement preference persistence
  - Show notification history
  - _Requirements: 10.4, 10.5_

- [ ] 25.4 Implement data export UI
  - Create export request form
  - Add format selector (JSON/CSV)
  - Add platform filter for export
  - Display export progress
  - Provide download link when ready
  - _Requirements: 11.1, 11.2, 11.4, 11.5_

- [ ] 25.5 Implement account deletion
  - Create account deletion confirmation flow
  - Add multi-step confirmation
  - Display data deletion warning
  - Implement final deletion action
  - _Requirements: 12.3_

- [ ] 26. Implement social features
- [ ] 26.1 Create friend management UI
  - Implement friend search and invitation
  - Display friend list with status
  - Add friend removal functionality
  - _Requirements: 18.1_

- [ ] 26.2 Implement friend comparisons
  - Create friend comparison page
  - Display side-by-side statistics
  - Respect privacy settings
  - Show leaderboards for games
  - _Requirements: 18.2, 18.4, 18.5_

- [ ]* 26.3 Write property tests for social features
  - **Property 58: Friend connections create relationships**
  - **Validates: Requirements 18.1**
  - **Property 59: Friend comparisons respect privacy**
  - **Validates: Requirements 18.2**
  - **Property 61: Leaderboards rank correctly**
  - **Validates: Requirements 18.4**
  - **Property 62: Private profiles hide data**
  - **Validates: Requirements 18.5**

- [ ] 26.3 Implement friend activity feed
  - Display friend achievements
  - Show friend milestones
  - Add notification preferences for friend activity
  - _Requirements: 18.3_

- [ ]* 26.4 Write property test for friend notifications
  - **Property 60: Friend activity creates notifications**
  - **Validates: Requirements 18.3**


- [ ] 27. Implement additional platform adapters
- [ ] 27.1 Implement PlayStation Network adapter
  - Create PSNAdapter class
  - Implement OAuth flow for PSN
  - Implement data fetching methods
  - Implement data transformation to unified model
  - _Requirements: 2.1, 2.2, 4.1_

- [ ] 27.2 Implement Xbox Live adapter
  - Create XboxAdapter class
  - Implement OAuth flow for Xbox
  - Implement data fetching methods
  - Implement data transformation to unified model
  - _Requirements: 2.1, 2.2, 4.1_

- [ ] 27.3 Implement Riot Games adapter
  - Create RiotAdapter class
  - Implement API key authentication
  - Implement data fetching for LoL and Valorant
  - Implement data transformation to unified model
  - _Requirements: 2.1, 2.5, 4.1_

- [ ] 27.4 Implement Epic Games adapter
  - Create EpicAdapter class
  - Implement OAuth flow for Epic
  - Implement data fetching methods (limited API)
  - Implement data transformation to unified model
  - _Requirements: 2.1, 2.2, 4.1_

- [ ] 27.5 Implement Ubisoft Connect adapter
  - Create UbisoftAdapter class
  - Implement OAuth flow for Ubisoft
  - Implement data fetching methods
  - Implement data transformation to unified model
  - _Requirements: 2.1, 2.2, 4.1_

- [ ]* 27.6 Write property tests for all platform adapters
  - **Property 13: Platform data transforms to unified schema**
  - Test for each platform adapter
  - **Validates: Requirements 4.1**

- [ ] 28. Implement accessibility features
- [ ] 28.1 Add keyboard navigation
  - Implement focus management
  - Add visible focus indicators
  - Create logical tab order
  - Add keyboard shortcuts for common actions
  - _Requirements: 14.3_

- [ ] 28.2 Add screen reader support
  - Add ARIA labels to all interactive elements
  - Implement semantic HTML structure
  - Add live regions for dynamic content
  - Test with screen readers
  - _Requirements: 14.4_

- [ ] 28.3 Implement responsive design
  - Test and optimize for mobile devices
  - Test and optimize for tablets
  - Ensure touch-friendly interactions
  - Test visualization readability on all screen sizes
  - _Requirements: 14.1, 14.2, 14.5_

- [ ] 29. Implement performance optimizations
- [ ] 29.1 Optimize frontend bundle
  - Implement code splitting by route
  - Add lazy loading for heavy components
  - Optimize images and assets
  - Implement service worker for caching
  - _Requirements: 15.1_

- [ ] 29.2 Optimize database queries
  - Add database query profiling
  - Optimize slow queries identified in logs
  - Add missing indexes
  - Implement query result caching
  - _Requirements: 15.3, 16.4_

- [ ] 29.3 Implement progressive rendering
  - Add skeleton screens for loading states
  - Implement progressive data loading for charts
  - Add pagination for large datasets
  - _Requirements: 15.4_

- [ ] 30. Set up monitoring and logging
- [ ] 30.1 Integrate Sentry for error tracking
  - Configure Sentry for frontend
  - Configure Sentry for backend
  - Set up source maps for stack traces
  - Configure error sampling and filtering
  - _Requirements: 16.1, 16.5_

- [ ] 30.2 Set up Prometheus metrics
  - Add prom-client to backend
  - Expose metrics endpoint
  - Add custom metrics for sync jobs, API latency
  - _Requirements: 16.1_

- [ ] 30.3 Create Grafana dashboards
  - Create dashboard for system health
  - Create dashboard for sync job monitoring
  - Create dashboard for API performance
  - Add alerting rules
  - _Requirements: 16.1, 16.5_

- [ ] 31. Implement CI/CD pipeline
- [ ] 31.1 Set up GitHub Actions workflows
  - Create workflow for running tests
  - Create workflow for linting and type checking
  - Create workflow for building Docker images
  - Create workflow for deployment
  - _Requirements: 17.1_

- [ ] 31.2 Configure deployment environments
  - Set up staging environment
  - Set up production environment
  - Configure environment variables
  - Set up database migrations for deployments
  - _Requirements: 17.1_

- [ ] 32. Create API documentation
- [ ] 32.1 Generate OpenAPI specification
  - Add OpenAPI decorators to endpoints
  - Generate OpenAPI JSON/YAML
  - Set up Swagger UI
  - Document all request/response schemas
  - _Requirements: 17.1_

- [ ] 32.2 Write developer documentation
  - Document local development setup
  - Document platform adapter creation guide
  - Document widget plugin architecture
  - Document deployment procedures
  - _Requirements: 17.3, 17.5_

- [ ] 33. Final checkpoint - Comprehensive testing
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 34. Polish and refinement
- [ ] 34.1 Implement loading states and animations
  - Add loading spinners for async operations
  - Implement skeleton screens
  - Add smooth transitions between views
  - Polish micro-animations
  - _Requirements: 20.3, 20.5_

- [ ] 34.2 Implement error boundaries and fallbacks
  - Add React error boundaries
  - Create error fallback UI
  - Implement retry mechanisms
  - Add helpful error messages
  - _Requirements: 16.1_

- [ ] 34.3 Optimize Liquid Glass aesthetics
  - Fine-tune blur and opacity values
  - Adjust shadow depths
  - Polish animation timing
  - Ensure consistent design system usage
  - _Requirements: 20.1, 20.2, 20.4_

- [ ] 34.4 Conduct cross-browser testing
  - Test on Chrome, Firefox, Safari, Edge
  - Fix browser-specific issues
  - Test backdrop-filter fallbacks
  - Verify responsive behavior
  - _Requirements: 14.1, 20.1_

- [ ] 35. Security hardening
- [ ] 35.1 Conduct security audit
  - Review authentication implementation
  - Test for SQL injection vulnerabilities
  - Test for XSS vulnerabilities
  - Review CORS configuration
  - Test rate limiting effectiveness
  - _Requirements: 1.2, 1.3, 2.3_

- [ ] 35.2 Implement security headers
  - Add Content-Security-Policy
  - Add X-Frame-Options
  - Add X-Content-Type-Options
  - Add Strict-Transport-Security
  - _Requirements: 1.2_

- [ ] 35.3 Review and rotate secrets
  - Audit all API keys and secrets
  - Implement secret rotation strategy
  - Document secret management procedures
  - _Requirements: 2.3_

- [ ] 36. Prepare for launch
- [ ] 36.1 Create user onboarding flow
  - Design welcome tour for new users
  - Create platform connection tutorial
  - Add tooltips for key features
  - _Requirements: 1.1, 2.1_

- [ ] 36.2 Prepare launch materials
  - Create user documentation
  - Prepare FAQ
  - Create troubleshooting guide
  - Write release notes
  - _Requirements: 17.1_

- [ ] 36.3 Set up analytics and monitoring
  - Configure user analytics (privacy-respecting)
  - Set up uptime monitoring
  - Configure alerting for critical issues
  - Create runbook for common issues
  - _Requirements: 16.1, 16.5_
