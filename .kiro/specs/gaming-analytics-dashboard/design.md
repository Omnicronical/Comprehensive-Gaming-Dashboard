# Design Document

## Overview

The Unified Gaming Analytics Dashboard is architected as a modern, cloud-native web application that aggregates gaming data from multiple platform APIs into a cohesive analytics experience. The system employs a microservices-oriented architecture with clear separation between the frontend presentation layer, backend API gateway, data ingestion pipeline, and storage layers.

The architecture prioritizes:
- **Scalability**: Horizontal scaling of sync workers and API services
- **Resilience**: Fault-tolerant sync operations with retry mechanisms
- **Performance**: Multi-tier caching strategy and optimized data queries
- **Security**: End-to-end encryption for OAuth tokens and user data
- **Extensibility**: Plugin architecture for adding new platform integrations

The system transforms heterogeneous platform data into a unified schema, enabling cross-platform analytics while preserving platform-specific details. The frontend delivers an Apple-inspired Liquid Glass interface with fluid animations, translucent surfaces, and responsive layouts.

## Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React SPA (Liquid Glass UI)                              │  │
│  │  - Dashboard Views    - Analytics Modules                 │  │
│  │  - Auth Flows         - Real-time Sync Status             │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS/WebSocket
┌────────────────────────┴────────────────────────────────────────┐
│                      API GATEWAY LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Node.js/Express API Gateway                              │  │
│  │  - Authentication     - Rate Limiting                     │  │
│  │  - Request Routing    - Response Caching                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────┬──────────────┬──────────────┬──────────────┬─────────────┘
      │              │              │              │
┌─────┴─────┐  ┌────┴─────┐  ┌────┴─────┐  ┌────┴──────┐
│  Auth     │  │Analytics │  │  Sync    │  │  Export   │
│  Service  │  │ Service  │  │  Service │  │  Service  │
└─────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬──────┘
      │              │              │              │
┌─────┴──────────────┴──────────────┴──────────────┴─────────────┐
│                      DATA LAYER                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  PostgreSQL  │  │    Redis     │  │   MongoDB    │         │
│  │  (Relational)│  │   (Cache)    │  │  (Sessions)  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└──────────────────────────────────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────────┐
│                   BACKGROUND WORKERS                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Sync Engine (Bull Queue + Workers)                       │  │
│  │  - Platform Adapters  - Rate Limiters                     │  │
│  │  - Data Transformers  - Retry Logic                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────────────┐
│                   EXTERNAL PLATFORM APIs                         │
│  Steam │ PSN │ Xbox │ Riot │ Epic │ Ubisoft │ Nintendo         │
└──────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

**Frontend (React SPA)**
- Renders Liquid Glass UI components with translucent effects
- Manages client-side routing and state (Redux/Zustand)
- Implements real-time sync status via WebSocket
- Handles OAuth redirect flows
- Renders interactive charts using D3.js/Recharts

**API Gateway**
- Authenticates requests using JWT tokens
- Routes requests to appropriate microservices
- Implements rate limiting per user/endpoint
- Caches frequent queries in Redis
- Aggregates responses from multiple services

**Auth Service**
- Manages user registration, login, password reset
- Handles OAuth flows for platform linking
- Encrypts and stores OAuth tokens (AES-256)
- Refreshes expired tokens automatically
- Validates JWT tokens for API requests

**Analytics Service**
- Queries unified data model for dashboard metrics
- Aggregates playtime, spending, achievements
- Applies filters, sorting, and pagination
- Generates export files (JSON/CSV)
- Implements virtual scrolling for large datasets

**Sync Service**
- Orchestrates sync jobs via Bull queue
- Dispatches platform-specific workers
- Implements exponential backoff and retry logic
- Logs sync status and errors
- Triggers notifications on completion/failure

**Export Service**
- Generates data exports in multiple formats
- Filters data by platform or date range
- Excludes sensitive credentials
- Streams large exports to avoid memory issues
- Provides download URLs with expiration

**Background Workers**
- Poll platform APIs on schedule
- Transform platform data to unified schema
- Handle rate limits with token bucket algorithm
- Update database with incremental changes
- Emit WebSocket events for real-time updates

### Data Flow Diagrams

**OAuth Flow**
```
User → Frontend → API Gateway → Auth Service → Platform OAuth
  │                                    │              │
  │                                    │←─────────────┘
  │                                    │ (tokens)
  │                                    ├─→ Encrypt tokens
  │                                    ├─→ Store in DB
  │                                    └─→ Return success
  │←───────────────────────────────────────────────────┘
```

**Sync Pipeline**
```
Scheduler → Sync Service → Queue → Worker → Platform API
                                      │           │
                                      │←──────────┘
                                      │ (raw data)
                                      ├─→ Transform
                                      ├─→ Validate
                                      ├─→ Upsert DB
                                      └─→ Emit event
                                            │
Frontend ←─────────────────────────────────┘
(WebSocket)
```

**Analytics Query Flow**
```
User → Frontend → API Gateway → Redis Cache?
                                    │ miss
                                    ├─→ Analytics Service
                                    │      ├─→ Query DB
                                    │      ├─→ Aggregate
                                    │      └─→ Format
                                    ├─→ Cache result
                                    └─→ Return to client
```

## Components and Interfaces

### Frontend Components

**Core Layout Components**
- `AppShell`: Main application container with navigation
- `GlassCard`: Reusable card with blur and shadow effects
- `GlassPanel`: Larger content container with depth layers
- `Navigation`: Top navigation bar with platform icons
- `Sidebar`: Collapsible side menu for mobile

**Dashboard Components**
- `DashboardGrid`: Drag-and-drop widget container
- `WidgetWrapper`: Generic wrapper for analytics modules
- `WidgetPicker`: Modal for adding new widgets
- `SyncStatusBar`: Real-time sync progress indicator

**Analytics Module Components**
- `PlaytimePieChart`: Circular chart for game distribution
- `SpendingBarChart`: Bar graph for spending over time
- `PlaytimeHeatmap`: Calendar heatmap for daily activity
- `AchievementTimeline`: Timeline of unlocked achievements
- `GameCard`: Individual game summary card
- `SessionHistory`: List of gameplay sessions

**Page Components**
- `LandingPage`: Marketing page with feature highlights
- `LoginPage`: Authentication form with OAuth buttons
- `DashboardPage`: Main analytics dashboard
- `GameDetailPage`: Deep-dive view for single game
- `SpendingPage`: Spending analytics and trends
- `AchievementsPage`: Achievement gallery and stats
- `SettingsPage`: User preferences and privacy controls
- `ProfilePage`: User profile and friend management

### Backend API Interfaces

**Authentication Endpoints**
```typescript
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/reset-password
GET    /api/auth/me
```

**Platform Linking Endpoints**
```typescript
GET    /api/platforms
GET    /api/platforms/:platform/auth-url
POST   /api/platforms/:platform/callback
DELETE /api/platforms/:platform/disconnect
GET    /api/platforms/:platform/status
```

**Analytics Endpoints**
```typescript
GET    /api/analytics/summary
GET    /api/analytics/playtime
GET    /api/analytics/spending
GET    /api/analytics/achievements
GET    /api/analytics/games
GET    /api/analytics/games/:gameId
GET    /api/analytics/sessions
```

**Sync Endpoints**
```typescript
POST   /api/sync/trigger
GET    /api/sync/status
GET    /api/sync/history
GET    /api/sync/logs/:jobId
```

**Export Endpoints**
```typescript
POST   /api/export/request
GET    /api/export/:exportId/status
GET    /api/export/:exportId/download
```

**User Endpoints**
```typescript
GET    /api/users/profile
PUT    /api/users/profile
DELETE /api/users/account
GET    /api/users/friends
POST   /api/users/friends/invite
DELETE /api/users/friends/:friendId
GET    /api/users/privacy
PUT    /api/users/privacy
```

**Widget Configuration Endpoints**
```typescript
GET    /api/widgets/layout
PUT    /api/widgets/layout
POST   /api/widgets/reset
```

### Platform Adapter Interface

Each platform integration implements a common adapter interface:

```typescript
interface PlatformAdapter {
  // Authentication
  getAuthUrl(redirectUri: string): string;
  exchangeCode(code: string): Promise<TokenSet>;
  refreshToken(refreshToken: string): Promise<TokenSet>;
  
  // Data fetching
  fetchGames(tokens: TokenSet): Promise<RawGame[]>;
  fetchPlaytime(tokens: TokenSet): Promise<RawPlaytime[]>;
  fetchAchievements(tokens: TokenSet, gameId: string): Promise<RawAchievement[]>;
  fetchPurchases(tokens: TokenSet): Promise<RawPurchase[]>;
  fetchProfile(tokens: TokenSet): Promise<RawProfile>;
  
  // Rate limiting
  getRateLimits(): RateLimitConfig;
  
  // Data transformation
  transformGame(raw: RawGame): UnifiedGame;
  transformSession(raw: RawPlaytime): UnifiedSession;
  transformAchievement(raw: RawAchievement): UnifiedAchievement;
  transformPurchase(raw: RawPurchase): UnifiedPurchase;
}
```

## Data Models

### Entity Relationship Diagram

```
┌──────────────┐
│     User     │
└──────┬───────┘
       │ 1
       │
       │ N
┌──────┴────────────┐
│ PlatformAccount   │
└──────┬────────────┘
       │ 1
       │
       │ N
┌──────┴───────┐      ┌──────────────┐
│  SyncJob     │      │    Game      │
└──────────────┘      └──────┬───────┘
                             │ 1
                             │
                             │ N
       ┌─────────────────────┼─────────────────────┐
       │                     │                     │
┌──────┴────────┐   ┌────────┴────────┐   ┌───────┴────────┐
│ GameSession   │   │  Achievement    │   │   Purchase     │
└───────────────┘   └─────────────────┘   └────────────────┘

┌──────────────┐
│    User      │
└──────┬───────┘
       │ N
       │
       │ N
┌──────┴───────┐
│  Friendship  │
└──────────────┘

┌──────────────┐
│    User      │
└──────┬───────┘
       │ 1
       │
       │ N
┌──────┴────────────┐
│ WidgetConfig      │
└───────────────────┘

┌──────────────┐
│    User      │
└──────┬───────┘
       │ 1
       │
       │ N
┌──────┴────────────┐
│  Notification     │
└───────────────────┘
```

### Core Entities

**User**
```typescript
{
  id: UUID,
  email: string,
  passwordHash: string,
  displayName: string,
  avatarUrl: string | null,
  preferredCurrency: string,
  timezone: string,
  privacySettings: {
    profileVisibility: 'public' | 'friends' | 'private',
    showPlaytime: boolean,
    showSpending: boolean,
    showAchievements: boolean
  },
  notificationPreferences: {
    syncFailures: boolean,
    achievements: boolean,
    milestones: boolean,
    friendActivity: boolean
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**PlatformAccount**
```typescript
{
  id: UUID,
  userId: UUID,
  platform: 'steam' | 'psn' | 'xbox' | 'riot' | 'epic' | 'ubisoft' | 'nintendo',
  platformUserId: string,
  platformUsername: string,
  accessToken: string (encrypted),
  refreshToken: string (encrypted),
  tokenExpiresAt: timestamp,
  isActive: boolean,
  lastSyncAt: timestamp | null,
  syncStatus: 'idle' | 'syncing' | 'error',
  syncError: string | null,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Game**
```typescript
{
  id: UUID,
  title: string,
  normalizedTitle: string, // for matching across platforms
  platforms: string[], // platforms where this game exists
  genres: string[],
  releaseDate: date | null,
  coverImageUrl: string | null,
  developer: string | null,
  publisher: string | null,
  metadata: {
    steamAppId: string | null,
    psnTitleId: string | null,
    xboxTitleId: string | null,
    // ... other platform IDs
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**GameSession**
```typescript
{
  id: UUID,
  userId: UUID,
  gameId: UUID,
  platformAccountId: UUID,
  startTime: timestamp,
  endTime: timestamp | null,
  durationMinutes: number,
  platform: string,
  platformSessionId: string | null,
  inGameStats: JSON | null, // platform-specific stats
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Achievement**
```typescript
{
  id: UUID,
  userId: UUID,
  gameId: UUID,
  platformAccountId: UUID,
  platformAchievementId: string,
  name: string,
  description: string,
  iconUrl: string | null,
  unlockedAt: timestamp,
  rarity: number | null, // percentage of players who unlocked
  platform: string,
  metadata: JSON | null,
  createdAt: timestamp
}
```

**Purchase**
```typescript
{
  id: UUID,
  userId: UUID,
  gameId: UUID | null,
  platformAccountId: UUID,
  itemName: string,
  itemType: 'game' | 'dlc' | 'in-game' | 'subscription',
  amount: decimal,
  currency: string,
  amountUSD: decimal, // normalized to USD
  purchaseDate: timestamp,
  platform: string,
  platformTransactionId: string | null,
  createdAt: timestamp
}
```

**SyncJob**
```typescript
{
  id: UUID,
  userId: UUID,
  platformAccountId: UUID,
  status: 'pending' | 'running' | 'completed' | 'failed',
  syncType: 'full' | 'incremental',
  startedAt: timestamp | null,
  completedAt: timestamp | null,
  itemsSynced: number,
  errors: JSON[],
  retryCount: number,
  nextRetryAt: timestamp | null,
  createdAt: timestamp
}
```

**WidgetConfig**
```typescript
{
  id: UUID,
  userId: UUID,
  layout: {
    widgetId: string,
    type: string,
    position: { x: number, y: number },
    size: { w: number, h: number },
    config: JSON
  }[],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Notification**
```typescript
{
  id: UUID,
  userId: UUID,
  type: 'sync_failure' | 'achievement' | 'milestone' | 'friend_activity',
  title: string,
  message: string,
  data: JSON,
  isRead: boolean,
  createdAt: timestamp
}
```

**Friendship**
```typescript
{
  id: UUID,
  userId: UUID,
  friendId: UUID,
  status: 'pending' | 'accepted' | 'blocked',
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Database Indexing Strategy

**User Table**
- Primary: `id`
- Unique: `email`
- Index: `createdAt`

**PlatformAccount Table**
- Primary: `id`
- Index: `userId`, `platform`
- Index: `lastSyncAt` (for scheduling)
- Unique: `(userId, platform)`

**Game Table**
- Primary: `id`
- Index: `normalizedTitle` (for search)
- Index: `genres` (GIN index for array)
- Full-text: `title`, `developer`, `publisher`

**GameSession Table**
- Primary: `id`
- Index: `userId`, `gameId`, `platformAccountId`
- Index: `startTime` (for time-based queries)
- Index: `(userId, startTime)` (composite for user timeline)

**Achievement Table**
- Primary: `id`
- Index: `userId`, `gameId`
- Index: `unlockedAt`
- Unique: `(userId, platformAccountId, platformAchievementId)`

**Purchase Table**
- Primary: `id`
- Index: `userId`, `gameId`
- Index: `purchaseDate`
- Index: `(userId, purchaseDate)` (composite for spending trends)

**SyncJob Table**
- Primary: `id`
- Index: `platformAccountId`, `status`
- Index: `nextRetryAt` (for retry scheduling)
- Index: `createdAt`

### Example Documents

**User Document**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "gamer@example.com",
  "passwordHash": "$2b$10$...",
  "displayName": "ProGamer123",
  "avatarUrl": "https://cdn.example.com/avatars/user123.jpg",
  "preferredCurrency": "USD",
  "timezone": "America/New_York",
  "privacySettings": {
    "profileVisibility": "friends",
    "showPlaytime": true,
    "showSpending": false,
    "showAchievements": true
  },
  "notificationPreferences": {
    "syncFailures": true,
    "achievements": true,
    "milestones": true,
    "friendActivity": false
  },
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-20T14:22:00Z"
}
```

**Game Document**
```json
{
  "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "title": "Elden Ring",
  "normalizedTitle": "eldenring",
  "platforms": ["steam", "psn", "xbox"],
  "genres": ["RPG", "Action", "Open World"],
  "releaseDate": "2022-02-25",
  "coverImageUrl": "https://cdn.example.com/covers/eldenring.jpg",
  "developer": "FromSoftware",
  "publisher": "Bandai Namco",
  "metadata": {
    "steamAppId": "1245620",
    "psnTitleId": "CUSA26179",
    "xboxTitleId": "9NZ7K8GVKZQR"
  },
  "createdAt": "2025-01-15T10:35:00Z",
  "updatedAt": "2025-01-15T10:35:00Z"
}
```

**GameSession Document**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "gameId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "platformAccountId": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "startTime": "2025-01-20T18:00:00Z",
  "endTime": "2025-01-20T21:30:00Z",
  "durationMinutes": 210,
  "platform": "steam",
  "platformSessionId": "steam_session_12345",
  "inGameStats": {
    "deaths": 47,
    "bosses_defeated": 3,
    "runes_collected": 125000
  },
  "createdAt": "2025-01-20T21:31:00Z",
  "updatedAt": "2025-01-20T21:31:00Z"
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Authentication and Account Management Properties

**Property 1: Registration creates encrypted accounts**
*For any* valid registration credentials (email, password), creating a new user account should result in a stored user record where the password field contains an encrypted hash, not the plaintext password.
**Validates: Requirements 1.2**

**Property 2: Valid login establishes session**
*For any* existing user with valid credentials, successful authentication should create a session token that can be used to access protected resources.
**Validates: Requirements 1.3**

**Property 3: Password reset tokens expire**
*For any* password reset request, the generated reset token should have an expiration timestamp, and attempts to use the token after expiration should be rejected.
**Validates: Requirements 1.4**

**Property 4: Authentication errors don't leak information**
*For any* invalid login attempt, the error message should not reveal whether the email or password was incorrect, only that authentication failed.
**Validates: Requirements 1.5**

### OAuth and Platform Integration Properties

**Property 5: OAuth redirect URLs are valid**
*For any* supported platform, initiating OAuth linking should generate a redirect URL that contains the platform's authorization endpoint and required parameters.
**Validates: Requirements 2.1**

**Property 6: Token exchange stores encrypted tokens**
*For any* successful OAuth authorization code exchange, the resulting access and refresh tokens should be encrypted before storage in the database.
**Validates: Requirements 2.3**

**Property 7: Expired tokens trigger re-authentication**
*For any* platform account with an expired refresh token, attempting to sync should detect the expiration and prompt the user to re-authenticate.
**Validates: Requirements 2.4**

### Data Synchronization Properties

**Property 8: New accounts trigger immediate sync**
*For any* newly linked platform account, a sync job should be created and marked as pending within the same transaction as the account creation.
**Validates: Requirements 3.1**

**Property 9: Sync respects rate limits**
*For any* sync job execution, the number of API requests made within a time window should not exceed the platform's documented rate limit.
**Validates: Requirements 3.2**

**Property 10: Successful sync updates timestamp**
*For any* sync job that completes without errors, the platform account's lastSyncAt field should be updated to the completion time.
**Validates: Requirements 3.3**

**Property 11: Failed syncs retry with backoff**
*For any* sync job that fails due to API errors, the system should schedule up to 3 retry attempts with exponentially increasing delays before marking as permanently failed.
**Validates: Requirements 3.4**

**Property 12: Sync completion updates status indicator**
*For any* user with multiple platform accounts, when all sync jobs complete, the sync status should reflect the most recent completion time across all platforms.
**Validates: Requirements 3.5**

### Data Transformation Properties

**Property 13: Platform data transforms to unified schema**
*For any* platform-specific game data, the transformation pipeline should produce a unified game record that conforms to the Unified Data Model schema with all required fields populated.
**Validates: Requirements 4.1**

**Property 14: Cross-platform games link correctly**
*For any* game that exists on multiple platforms, the system should create separate GameSession records for each platform while linking them to the same Game entity via gameId.
**Validates: Requirements 4.3**

**Property 15: Achievement names preserve platform identity**
*For any* achievement from a specific platform, the stored Achievement entity should include both the platform-specific name and a reference to the platform, allowing cross-platform comparison while maintaining original data.
**Validates: Requirements 4.4**

**Property 16: Playtime normalizes to minutes**
*For any* playtime data regardless of source unit (hours, seconds, milliseconds), the stored durationMinutes field should contain the value converted to minutes.
**Validates: Requirements 4.5**


### Analytics and Aggregation Properties

**Property 17: Total playtime aggregates correctly**
*For any* user with multiple game sessions across platforms, the total playtime calculation should equal the sum of all durationMinutes values from all GameSession records.
**Validates: Requirements 5.2**

**Property 18: Filters apply correctly**
*For any* combination of filters (platform, date range, genre), the returned game sessions should match all specified filter criteria.
**Validates: Requirements 5.3**

**Property 19: Game playtime distributes by platform**
*For any* game played on multiple platforms, the playtime distribution should show separate totals for each platform that sum to the overall game playtime.
**Validates: Requirements 5.4**

**Property 20: Spending aggregates across platforms**
*For any* user with purchases on multiple platforms, the total spending should equal the sum of all amountUSD values (normalized currency) from all Purchase records.
**Validates: Requirements 6.1**

**Property 21: Currency conversion is consistent**
*For any* purchase in a non-USD currency, the amountUSD field should be calculated using exchange rates, and re-calculating with the same rate should produce the same result.
**Validates: Requirements 6.2**

**Property 22: Purchase entities are complete**
*For any* detected purchase during sync, the created Purchase entity should contain all required fields: amount, currency, amountUSD, purchaseDate, and platform.
**Validates: Requirements 6.3**

**Property 23: Spending trends group correctly**
*For any* time period (monthly, quarterly, yearly), spending trend calculations should group purchases by the specified period and sum amounts within each group.
**Validates: Requirements 6.4**

**Property 24: Achievements group by game and platform**
*For any* user's achievement collection, querying achievements should return results grouped first by game, then by platform within each game.
**Validates: Requirements 7.1**

**Property 25: Achievement display includes required data**
*For any* displayed achievement, the data should include completion percentage, unlock date (unlockedAt), and rarity information if available.
**Validates: Requirements 7.2**

**Property 26: New achievements update entities**
*For any* achievement that exists in platform API but not in local database, the sync should create a new Achievement entity with the current timestamp as unlockedAt.
**Validates: Requirements 7.3**

**Property 27: Cross-platform achievements match**
*For any* game available on multiple platforms, achievements with identical or similar names should be identified as equivalent and linked for comparison purposes.
**Validates: Requirements 7.4**

**Property 28: Achievement icons cache correctly**
*For any* achievement with an iconUrl, the first request should fetch and cache the image, and subsequent requests should serve from cache without re-fetching.
**Validates: Requirements 7.5**

### Search and Filtering Properties

**Property 29: Search matches multiple fields**
*For any* search query, the results should include games where the query matches any of: title, genre, or platform name.
**Validates: Requirements 8.1**

**Property 30: Multiple filters combine with AND logic**
*For any* set of active filters, a game should only appear in results if it satisfies all filter conditions simultaneously.
**Validates: Requirements 8.2**

**Property 31: Sorting orders results correctly**
*For any* sort option (alphabetical, playtime, recent activity, spending), the returned results should be ordered according to that criterion in descending order (or ascending for alphabetical).
**Validates: Requirements 8.3**


### Widget and Configuration Properties

**Property 32: Widget configuration persists immediately**
*For any* modification to widget layout (add, remove, reposition), the updated configuration should be saved to the database before the API response is returned.
**Validates: Requirements 9.3**

**Property 33: Widget removal triggers reflow**
*For any* widget removal operation, the remaining widgets should adjust their positions to fill the available space according to the grid layout algorithm.
**Validates: Requirements 9.4**

**Property 34: Layout reset restores defaults**
*For any* user, saving the default layout, then modifying it, then resetting should result in a configuration identical to the original default.
**Validates: Requirements 9.5**

### Notification Properties

**Property 35: Sync failures create notifications**
*For any* sync job that fails, a notification should be created with type 'sync_failure', containing the platform name and error type.
**Validates: Requirements 10.1**

**Property 36: Achievement unlocks trigger notifications**
*For any* newly detected achievement marked as significant (rarity < 10%), a notification should be created with type 'achievement' and achievement details.
**Validates: Requirements 10.2**

**Property 37: Milestones trigger notifications**
*For any* playtime milestone threshold (100h, 500h, 1000h), when a user's total playtime crosses the threshold, a notification should be created with the milestone description.
**Validates: Requirements 10.3**

**Property 38: Disabled notifications still log**
*For any* notification type that a user has disabled, the event should still be logged in the database but not displayed in the UI or sent as a push notification.
**Validates: Requirements 10.5**

### Data Export Properties

**Property 39: Export contains all user data**
*For any* user data export request, the generated file should include all records from User, PlatformAccount, Game, GameSession, Achievement, and Purchase tables associated with that user.
**Validates: Requirements 11.1**

**Property 40: Export supports multiple formats**
*For any* export request, specifying format as 'json' should produce valid JSON, and specifying 'csv' should produce valid CSV with proper escaping.
**Validates: Requirements 11.2**

**Property 41: Export excludes sensitive data**
*For any* generated export file, the content should not include accessToken, refreshToken, or passwordHash fields.
**Validates: Requirements 11.3**

**Property 42: Platform-filtered export includes only that platform**
*For any* export request with a platform filter, the resulting data should only include records where the platform field matches the specified platform.
**Validates: Requirements 11.4**

### Privacy and Account Management Properties

**Property 43: Platform disconnect revokes tokens**
*For any* platform disconnection request, the OAuth tokens for that platform should be deleted from the database and revocation endpoint called if available.
**Validates: Requirements 12.2**

**Property 44: Account deletion purges all data**
*For any* account deletion request, all database records associated with the user (sessions, platform accounts, game data, notifications) should be deleted.
**Validates: Requirements 12.3**

**Property 45: Retention policy deletes old sessions**
*For any* user with a data retention setting of N days, game sessions with startTime older than N days should be automatically deleted.
**Validates: Requirements 12.4**

### Game Detail Properties

**Property 46: Game details include all metrics**
*For any* game detail page request, the response should include total playtime, session history array, achievements array, and total spending for that game.
**Validates: Requirements 13.2**

**Property 47: Multi-platform games aggregate and break down**
*For any* game played on multiple platforms, the detail view should show both an aggregated total and individual breakdowns per platform for playtime and spending.
**Validates: Requirements 13.3**

**Property 48: Session history provides timeline data**
*For any* game with multiple sessions, the session history should return an ordered array of sessions with startTime, endTime, and durationMinutes for timeline visualization.
**Validates: Requirements 13.4**

**Property 49: Platform stats display when available**
*For any* game session with non-null inGameStats, the game detail page should render a dedicated section displaying the platform-specific statistics.
**Validates: Requirements 13.5**


### Performance and Caching Properties

**Property 50: Virtual scrolling activates for large lists**
*For any* game library with more than 100 items, the rendering system should implement virtual scrolling, only rendering visible items plus a buffer.
**Validates: Requirements 15.2**

**Property 51: Cache serves recent queries**
*For any* analytics query, if an identical query was made within the last 5 minutes, the response should be served from Redis cache without querying the database.
**Validates: Requirements 15.3**

**Property 52: Cache invalidation refreshes in background**
*For any* cache invalidation event, the system should initiate a background refresh of the data while serving stale cached data to the user without blocking.
**Validates: Requirements 15.5**

### Error Logging and Monitoring Properties

**Property 53: Errors log with complete context**
*For any* system error, the log entry should include timestamp, userId (if available), error message, stack trace, and request context.
**Validates: Requirements 16.1**

**Property 54: Rate limit exceeded logs and cools down**
*For any* API request that exceeds rate limits, the system should log the event with platform and endpoint details, then implement a cooldown period before retrying.
**Validates: Requirements 16.2**

**Property 55: Repeated failures escalate**
*For any* sync job that fails more than 3 times consecutively, the system should escalate the error to the monitoring system with high priority.
**Validates: Requirements 16.3**

**Property 56: Slow queries are logged**
*For any* database query that takes longer than 1 second to execute, the system should log the query text, execution time, and parameters for optimization analysis.
**Validates: Requirements 16.4**

**Property 57: Critical errors send alerts**
*For any* error classified as critical (database connection failure, authentication service down), the system should send an alert to the operations team via configured channels.
**Validates: Requirements 16.5**

### Social Features Properties

**Property 58: Friend connections create relationships**
*For any* friend invitation that is accepted, a Friendship record should be created with status 'accepted' linking both users bidirectionally.
**Validates: Requirements 18.1**

**Property 59: Friend comparisons respect privacy**
*For any* friend comparison query, if a friend's privacy settings hide certain data (playtime, spending), that data should be excluded from the comparison results.
**Validates: Requirements 18.2**

**Property 60: Friend activity creates notifications**
*For any* friend milestone achievement, if the user has friend activity notifications enabled, a notification should be created with the friend's name and milestone details.
**Validates: Requirements 18.3**

**Property 61: Leaderboards rank correctly**
*For any* leaderboard query (game-specific or overall), users should be ranked in descending order by the relevant metric (playtime, achievements), with ties handled consistently.
**Validates: Requirements 18.4**

**Property 62: Private profiles hide data**
*For any* user with profile visibility set to 'private', friend comparison queries should return null or empty data for that user's statistics.
**Validates: Requirements 18.5**

## Error Handling

### Error Classification System

The system implements a hierarchical error classification to enable appropriate handling and recovery strategies:

**Transient Errors** (Retry with backoff)
- Network timeouts
- API rate limiting (429 responses)
- Temporary service unavailability (503 responses)
- Database connection pool exhaustion

**Permanent Errors** (Fail immediately, notify user)
- Invalid OAuth tokens (401 responses)
- Insufficient permissions (403 responses)
- Resource not found (404 responses)
- Invalid request format (400 responses)

**Critical Errors** (Alert operations team)
- Database connection failure
- Authentication service unavailable
- Message queue connection lost
- Unhandled exceptions in core services

### Error Recovery Strategies

**OAuth Token Expiration**
```
1. Detect expired access token (401 response)
2. Attempt refresh using refresh token
3. If refresh succeeds: retry original request
4. If refresh fails: mark account as requiring re-auth
5. Notify user to re-link platform
```

**API Rate Limiting**
```
1. Detect rate limit (429 response or rate limit counter)
2. Extract retry-after header or calculate backoff
3. Schedule retry with exponential backoff
4. Update sync status to show rate limit delay
5. Resume when cooldown expires
```

**Sync Job Failures**
```
1. Catch and classify error
2. Log error with full context
3. If transient: schedule retry (max 3 attempts)
4. If permanent: mark job as failed
5. Create notification for user
6. If critical: escalate to monitoring
```

**Database Query Failures**
```
1. Catch database error
2. If connection error: attempt reconnection
3. If query timeout: log slow query
4. If constraint violation: return validation error
5. If unrecoverable: return 500 with generic message
```

### User-Facing Error Messages

**Authentication Errors**
- "Unable to sign in. Please check your credentials and try again."
- "Your session has expired. Please sign in again."
- "Password reset link has expired. Please request a new one."

**Platform Linking Errors**
- "Unable to connect to [Platform]. Please try again later."
- "Authorization was denied. Please grant access to continue."
- "Your [Platform] session has expired. Please reconnect your account."

**Sync Errors**
- "Sync temporarily unavailable for [Platform]. We'll retry automatically."
- "[Platform] is experiencing issues. Your data will sync when service is restored."
- "Rate limit reached for [Platform]. Sync will resume in [time]."

**Data Errors**
- "Unable to load your gaming data. Please refresh the page."
- "Some data may be incomplete due to platform limitations."
- "Export generation failed. Please try again or contact support."


## Testing Strategy

### Dual Testing Approach

The system employs both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Tests** verify specific examples, edge cases, and integration points:
- Specific OAuth flow scenarios (successful auth, denied auth, expired tokens)
- Edge cases like empty game libraries, missing achievement data
- Integration between services (API gateway → Analytics service)
- Error handling for specific error codes
- UI component rendering with specific props

**Property-Based Tests** verify universal properties across all inputs:
- Data transformation correctness for any platform data
- Aggregation accuracy for any combination of sessions
- Filter logic for any filter combination
- Currency conversion for any currency pair
- Cache behavior for any query pattern

Together, unit tests catch concrete bugs while property tests verify general correctness across the input space.

### Property-Based Testing Framework

**Framework Selection**: fast-check (JavaScript/TypeScript)
- Mature library with excellent TypeScript support
- Configurable generators for complex data structures
- Shrinking capability to find minimal failing examples
- Integration with Jest/Vitest test runners

**Configuration**: Each property test should run a minimum of 100 iterations to ensure adequate coverage of the input space.

**Test Tagging**: Each property-based test must include a comment explicitly referencing the correctness property:
```typescript
// Feature: gaming-analytics-dashboard, Property 13: Platform data transforms to unified schema
test('platform data transformation', () => {
  fc.assert(
    fc.property(platformGameArbitrary, (platformGame) => {
      const unified = transformToUnified(platformGame);
      expect(unified).toMatchSchema(unifiedGameSchema);
    }),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Authentication Service Tests**
- Test successful registration with valid credentials
- Test login with correct/incorrect passwords
- Test password reset token generation and expiration
- Test JWT token validation and refresh
- Test OAuth callback handling

**Sync Engine Tests**
- Test sync job creation on platform linking
- Test rate limit detection and backoff calculation
- Test retry logic with mock API failures
- Test sync status updates
- Test error notification creation

**Analytics Service Tests**
- Test playtime aggregation with known session data
- Test spending calculation with multiple currencies
- Test filter application with specific criteria
- Test search with various query patterns
- Test export generation in JSON and CSV formats

**Data Transformation Tests**
- Test Steam data transformation with sample data
- Test PSN data transformation with sample data
- Test handling of missing fields with defaults
- Test playtime unit conversion (hours → minutes, seconds → minutes)
- Test achievement matching across platforms

**API Gateway Tests**
- Test request routing to correct services
- Test authentication middleware with valid/invalid tokens
- Test rate limiting per user
- Test error response formatting
- Test CORS configuration

### Integration Testing

**End-to-End OAuth Flow**
1. Initiate platform linking
2. Mock OAuth provider response
3. Verify token storage and encryption
4. Verify sync job creation
5. Verify platform account status update

**Complete Sync Pipeline**
1. Create platform account with mock tokens
2. Trigger sync job
3. Mock platform API responses
4. Verify data transformation
5. Verify database updates
6. Verify WebSocket event emission

**Dashboard Data Flow**
1. Create test user with game sessions
2. Request dashboard analytics
3. Verify cache miss → database query
4. Verify response format
5. Verify cache hit on second request

### Test Data Generators

**Property-Based Test Generators**
```typescript
// Generate random platform game data
const platformGameArbitrary = fc.record({
  id: fc.string(),
  name: fc.string(),
  playtime_hours: fc.float({ min: 0, max: 10000 }),
  achievements: fc.array(achievementArbitrary),
  platform: fc.constantFrom('steam', 'psn', 'xbox')
});

// Generate random user with sessions
const userWithSessionsArbitrary = fc.record({
  userId: fc.uuid(),
  sessions: fc.array(gameSessionArbitrary, { minLength: 1, maxLength: 100 })
});

// Generate random filter combinations
const filterSetArbitrary = fc.record({
  platforms: fc.array(fc.constantFrom('steam', 'psn', 'xbox')),
  genres: fc.array(fc.string()),
  dateRange: fc.record({
    start: fc.date(),
    end: fc.date()
  })
});
```

### Performance Testing

**Load Testing Scenarios**
- 1000 concurrent users accessing dashboard
- Sync jobs for 100 users simultaneously
- Large game library (1000+ games) rendering
- Complex analytics queries with multiple filters
- Export generation for users with 10+ years of data

**Performance Targets**
- Dashboard initial load: < 2 seconds
- Analytics query response: < 500ms (cached), < 2s (uncached)
- Sync job completion: < 30 seconds per platform
- Export generation: < 10 seconds for typical user data
- WebSocket event latency: < 100ms

### Security Testing

**Authentication Security**
- Test password hashing strength (bcrypt with cost factor 10+)
- Test JWT token expiration and validation
- Test OAuth token encryption (AES-256)
- Test session hijacking prevention
- Test CSRF protection

**API Security**
- Test rate limiting enforcement
- Test SQL injection prevention
- Test XSS prevention in user inputs
- Test authorization checks on all endpoints
- Test sensitive data exclusion from logs

**Data Privacy**
- Test GDPR compliance (data export, deletion)
- Test privacy settings enforcement
- Test friend comparison data filtering
- Test audit log completeness


## Technology Stack Recommendations

### Frontend Stack

**Framework**: React 18+ with TypeScript
- Mature ecosystem with extensive library support
- Excellent TypeScript integration
- Concurrent rendering for smooth animations
- Large community and extensive documentation

**State Management**: Zustand
- Lightweight alternative to Redux
- Simple API with minimal boilerplate
- Built-in TypeScript support
- Excellent performance for real-time updates

**Styling**: Tailwind CSS + CSS Modules
- Utility-first approach for rapid development
- Easy to implement Liquid Glass aesthetic
- CSS Modules for component-specific styles
- PostCSS for advanced effects (backdrop-filter, blur)

**Visualization**: Recharts + D3.js
- Recharts for standard charts (pie, bar, line)
- D3.js for custom visualizations (heatmaps, timelines)
- Both have good React integration
- Responsive and performant

**Animation**: Framer Motion
- Declarative animation API
- Spring physics for natural motion
- Gesture support for drag-and-drop
- Layout animations for widget reflow

**Real-time**: Socket.io Client
- WebSocket with fallback to polling
- Automatic reconnection
- Room-based event distribution
- Easy integration with backend

**Build Tool**: Vite
- Fast development server with HMR
- Optimized production builds
- Native ESM support
- Excellent TypeScript support

### Backend Stack

**Runtime**: Node.js 20+ LTS
- Excellent async I/O for API aggregation
- Large ecosystem of libraries
- TypeScript support via ts-node
- Good performance for I/O-bound operations

**Framework**: Express.js with TypeScript
- Minimal and flexible
- Extensive middleware ecosystem
- Easy to structure as microservices
- Well-documented and stable

**API Documentation**: Swagger/OpenAPI
- Industry standard for API documentation
- Auto-generated from TypeScript types
- Interactive API explorer
- Client SDK generation

**Authentication**: Passport.js + JWT
- Extensive OAuth strategy support
- JWT for stateless authentication
- Easy to extend with custom strategies
- Well-maintained and secure

**Job Queue**: Bull (Redis-based)
- Reliable job processing
- Priority queues and delayed jobs
- Retry logic with exponential backoff
- Web UI for monitoring

**WebSocket**: Socket.io Server
- Pairs with Socket.io client
- Room-based broadcasting
- Namespace support for organization
- Built-in reconnection handling

### Database Stack

**Primary Database**: PostgreSQL 15+
- ACID compliance for data integrity
- Excellent JSON support for flexible schemas
- Full-text search capabilities
- Mature replication and backup tools
- GIN indexes for array and JSON queries

**Cache Layer**: Redis 7+
- In-memory performance for hot data
- TTL support for automatic expiration
- Pub/sub for real-time events
- Sorted sets for leaderboards

**Session Store**: Redis
- Fast session lookup
- Automatic expiration
- Shared across multiple API instances
- Atomic operations for session management

### Infrastructure and DevOps

**Containerization**: Docker + Docker Compose
- Consistent development environments
- Easy local setup for developers
- Production-ready container images
- Service orchestration for local dev

**Orchestration**: Kubernetes (production)
- Horizontal scaling of services
- Rolling deployments with zero downtime
- Service discovery and load balancing
- Health checks and auto-recovery

**CI/CD**: GitHub Actions
- Integrated with repository
- Matrix builds for multiple environments
- Automated testing and deployment
- Secrets management

**Monitoring**: Prometheus + Grafana
- Metrics collection and alerting
- Custom dashboards for system health
- Integration with Node.js via prom-client
- Long-term metric storage

**Logging**: Winston + ELK Stack
- Structured logging with Winston
- Elasticsearch for log storage and search
- Logstash for log aggregation
- Kibana for log visualization

**Error Tracking**: Sentry
- Real-time error reporting
- Source map support for stack traces
- User context and breadcrumbs
- Performance monitoring

### Development Tools

**Package Manager**: pnpm
- Faster than npm/yarn
- Efficient disk space usage
- Strict dependency resolution
- Monorepo support

**Code Quality**: ESLint + Prettier
- Consistent code formatting
- TypeScript-aware linting
- Auto-fix on save
- Pre-commit hooks via Husky

**Testing**: Vitest + fast-check
- Fast test execution
- Jest-compatible API
- Native ESM support
- Property-based testing with fast-check

**API Testing**: Supertest
- HTTP assertion library
- Integration with Express
- Fluent API for requests
- Easy to test authentication flows

### Platform API Integration Libraries

**Steam**: steam-web-api
**PlayStation**: psn-api (community library)
**Xbox**: xbox-webapi (community library)
**Riot Games**: riot-api (official)
**Epic Games**: epic-games-api (community library)
**Ubisoft**: ubisoft-connect-api (community library)

Note: Some platforms may require custom implementations due to limited official library support.

## Liquid Glass UI Design System

### Color Palette

**Primary Colors**
```css
--glass-primary: rgba(99, 102, 241, 0.8);      /* Indigo */
--glass-primary-light: rgba(129, 140, 248, 0.6);
--glass-primary-dark: rgba(79, 70, 229, 0.9);
```

**Neutral Colors**
```css
--glass-bg-primary: rgba(15, 23, 42, 0.7);     /* Dark slate */
--glass-bg-secondary: rgba(30, 41, 59, 0.6);
--glass-bg-tertiary: rgba(51, 65, 85, 0.5);
--glass-text-primary: rgba(248, 250, 252, 0.95);
--glass-text-secondary: rgba(203, 213, 225, 0.8);
--glass-text-tertiary: rgba(148, 163, 184, 0.7);
```

**Accent Colors**
```css
--glass-success: rgba(34, 197, 94, 0.8);       /* Green */
--glass-warning: rgba(251, 191, 36, 0.8);      /* Amber */
--glass-error: rgba(239, 68, 68, 0.8);         /* Red */
--glass-info: rgba(59, 130, 246, 0.8);         /* Blue */
```

### Blur and Opacity Specifications

**Backdrop Blur Levels**
```css
--blur-sm: blur(4px);    /* Subtle blur for cards */
--blur-md: blur(8px);    /* Standard blur for panels */
--blur-lg: blur(16px);   /* Heavy blur for modals */
--blur-xl: blur(24px);   /* Maximum blur for overlays */
```

**Opacity Levels**
```css
--opacity-glass-light: 0.4;   /* Light glass effect */
--opacity-glass-medium: 0.6;  /* Standard glass effect */
--opacity-glass-heavy: 0.8;   /* Heavy glass effect */
--opacity-glass-solid: 0.95;  /* Nearly opaque */
```

### Border Radius System

```css
--radius-sm: 8px;     /* Small elements (buttons, badges) */
--radius-md: 12px;    /* Medium elements (cards, inputs) */
--radius-lg: 16px;    /* Large elements (panels, modals) */
--radius-xl: 24px;    /* Extra large (hero sections) */
--radius-full: 9999px; /* Circular elements */
```

### Elevation and Shadow System

**Shadow Layers** (multiple shadows for depth)
```css
--shadow-sm: 
  0 1px 2px rgba(0, 0, 0, 0.05),
  0 1px 3px rgba(0, 0, 0, 0.1);

--shadow-md:
  0 4px 6px rgba(0, 0, 0, 0.07),
  0 2px 4px rgba(0, 0, 0, 0.06),
  0 0 1px rgba(0, 0, 0, 0.04);

--shadow-lg:
  0 10px 15px rgba(0, 0, 0, 0.1),
  0 4px 6px rgba(0, 0, 0, 0.05),
  0 0 1px rgba(0, 0, 0, 0.03);

--shadow-xl:
  0 20px 25px rgba(0, 0, 0, 0.15),
  0 10px 10px rgba(0, 0, 0, 0.04),
  0 0 2px rgba(0, 0, 0, 0.02);
```

**Glow Effects** (for interactive elements)
```css
--glow-primary: 0 0 20px rgba(99, 102, 241, 0.4);
--glow-success: 0 0 20px rgba(34, 197, 94, 0.4);
--glow-error: 0 0 20px rgba(239, 68, 68, 0.4);
```

### Animation System

**Timing Functions**
```css
--ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.6, 1);
```

**Duration Scale**
```css
--duration-fast: 150ms;
--duration-normal: 250ms;
--duration-slow: 350ms;
--duration-slower: 500ms;
```

**Common Animations**
```css
/* Fade in with scale */
@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Slide up */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Shimmer loading */
@keyframes shimmer {
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
}
```

### Typography System

**Font Families**
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

**Font Sizes**
```css
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
```

**Font Weights**
```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Component Specifications

**GlassCard Component**
```css
.glass-card {
  background: var(--glass-bg-secondary);
  backdrop-filter: var(--blur-md);
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: var(--shadow-md);
  padding: 1.5rem;
  transition: all var(--duration-normal) var(--ease-smooth);
}

.glass-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(255, 255, 255, 0.15);
}
```

**GlassButton Component**
```css
.glass-button {
  background: var(--glass-primary);
  backdrop-filter: var(--blur-sm);
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.75rem 1.5rem;
  font-weight: var(--font-medium);
  transition: all var(--duration-fast) var(--ease-spring);
}

.glass-button:hover {
  background: var(--glass-primary-light);
  box-shadow: var(--glow-primary);
  transform: scale(1.02);
}

.glass-button:active {
  transform: scale(0.98);
}
```

### Responsive Breakpoints

```css
--breakpoint-sm: 640px;   /* Mobile landscape */
--breakpoint-md: 768px;   /* Tablet portrait */
--breakpoint-lg: 1024px;  /* Tablet landscape */
--breakpoint-xl: 1280px;  /* Desktop */
--breakpoint-2xl: 1536px; /* Large desktop */
```

### Accessibility Considerations

- Minimum contrast ratio of 4.5:1 for text
- Focus indicators with 2px outline and offset
- Reduced motion support via prefers-reduced-motion
- ARIA labels for all interactive elements
- Keyboard navigation with visible focus states
- Screen reader announcements for dynamic content


## Platform Integration Specifications

### Steam API Integration

**Authentication**: OAuth 2.0 via Steam OpenID
**Base URL**: `https://api.steampowered.com`
**Rate Limits**: 100,000 requests per day per API key

**Key Endpoints**
```
GET /ISteamUser/GetPlayerSummaries/v2/
  - Returns user profile information
  - Required: steamids, key

GET /IPlayerService/GetOwnedGames/v1/
  - Returns list of games owned by user
  - Required: steamid, key
  - Optional: include_appinfo, include_played_free_games

GET /ISteamUserStats/GetPlayerAchievements/v1/
  - Returns achievement data for a game
  - Required: steamid, appid, key

GET /ISteamUserStats/GetUserStatsForGame/v2/
  - Returns in-game statistics
  - Required: steamid, appid, key
```

**Data Mapping to Unified Model**
```typescript
Steam → Unified
{
  appid → metadata.steamAppId
  name → title
  playtime_forever (minutes) → durationMinutes
  achievements → Achievement[]
  price_overview.final → Purchase.amount
}
```

**Known Limitations**
- No purchase history API (only owned games)
- Playtime is cumulative, not session-based
- Private profiles return limited data
- Some games don't report achievements

### PlayStation Network API Integration

**Authentication**: OAuth 2.0 via PSN
**Base URL**: `https://m.np.playstation.com/api`
**Rate Limits**: Undocumented, conservative approach recommended

**Key Endpoints** (via community libraries)
```
GET /userProfile/v1/users/{accountId}/profile
  - Returns user profile

GET /gamelist/v2/users/{accountId}/titles
  - Returns owned games and playtime

GET /trophy/v1/users/{accountId}/titles/{npCommunicationId}/trophyGroups
  - Returns trophy data for a game
```

**Data Mapping to Unified Model**
```typescript
PSN → Unified
{
  npCommunicationId → metadata.psnTitleId
  titleName → title
  playDuration (ISO 8601) → durationMinutes (converted)
  trophies → Achievement[]
  earnedDate → Achievement.unlockedAt
}
```

**Known Limitations**
- No official public API
- Requires PSN account authentication
- Trophy data may be delayed
- No purchase history available
- Regional restrictions may apply

### Xbox Live API Integration

**Authentication**: OAuth 2.0 via Microsoft Account
**Base URL**: `https://xbl.io/api/v2`
**Rate Limits**: Varies by endpoint, typically 300 requests/15 minutes

**Key Endpoints**
```
GET /account
  - Returns user profile

GET /achievements/player/{xuid}
  - Returns all achievements

GET /titlehub/achievement/list
  - Returns achievements for specific title

GET /userstats/batch
  - Returns gameplay statistics
```

**Data Mapping to Unified Model**
```typescript
Xbox → Unified
{
  titleId → metadata.xboxTitleId
  name → title
  stats.minutesPlayed → durationMinutes
  achievements → Achievement[]
  unlockTime → Achievement.unlockedAt
}
```

**Known Limitations**
- Requires Xbox Live Gold for some data
- Privacy settings affect data availability
- No purchase history API
- Achievement sync may be delayed

### Riot Games API Integration

**Authentication**: API Key (no OAuth)
**Base URL**: `https://[region].api.riotgames.com`
**Rate Limits**: 20 requests/second, 100 requests/2 minutes

**Key Endpoints**
```
GET /lol/summoner/v4/summoners/by-name/{summonerName}
  - Returns summoner profile (League of Legends)

GET /lol/match/v5/matches/by-puuid/{puuid}/ids
  - Returns match history

GET /lol/match/v5/matches/{matchId}
  - Returns detailed match data

GET /val/match/v1/matches/{matchId}
  - Returns Valorant match data
```

**Data Mapping to Unified Model**
```typescript
Riot → Unified
{
  puuid → platformUserId
  gameName → title (LoL/Valorant)
  gameDuration (seconds) → durationMinutes (converted)
  challenges → inGameStats
  matchId → platformSessionId
}
```

**Known Limitations**
- Separate APIs for each game
- No cross-game aggregation
- Match history limited to recent games
- No purchase/spending data
- Requires API key management

### Epic Games API Integration

**Authentication**: OAuth 2.0 via Epic Account
**Base URL**: `https://account-public-service-prod.ol.epicgames.com`
**Rate Limits**: Undocumented, rate limiting recommended

**Key Endpoints** (limited public API)
```
GET /account/api/public/account/{accountId}
  - Returns account information

GET /fortnite/api/game/v2/profile/{accountId}/client/QueryProfile
  - Returns Fortnite profile data
```

**Data Mapping to Unified Model**
```typescript
Epic → Unified
{
  accountId → platformUserId
  displayName → platformUsername
  stats → inGameStats
  // Limited game library data available
}
```

**Known Limitations**
- Very limited public API
- Primarily Fortnite-focused
- No comprehensive game library endpoint
- No playtime tracking for most games
- May require web scraping for full data

### Ubisoft Connect API Integration

**Authentication**: OAuth 2.0 via Ubisoft Account
**Base URL**: `https://public-ubiservices.ubi.com`
**Rate Limits**: Undocumented

**Key Endpoints**
```
GET /v1/profiles/me
  - Returns user profile

GET /v1/profiles/{profileId}/games
  - Returns owned games

GET /v1/profiles/{profileId}/games/{gameId}/statistics
  - Returns game statistics
```

**Data Mapping to Unified Model**
```typescript
Ubisoft → Unified
{
  spaceId → metadata.ubisoftSpaceId
  name → title
  statistics → inGameStats
  // Playtime data varies by game
}
```

**Known Limitations**
- Inconsistent data across games
- Some games don't report playtime
- Achievement system varies by game
- No unified purchase history

### Nintendo API Integration

**Authentication**: OAuth 2.0 via Nintendo Account
**Base URL**: `https://api.accounts.nintendo.com` (limited)
**Rate Limits**: Undocumented, very restrictive

**Key Endpoints** (very limited public access)
```
GET /2.0.0/users/me
  - Returns user profile
```

**Data Mapping to Unified Model**
```typescript
Nintendo → Unified
{
  // Very limited data available
  // May require Nintendo Switch Parental Controls API
  // Or web scraping of Nintendo eShop
}
```

**Known Limitations**
- Extremely limited public API
- No official game library endpoint
- No playtime data via API
- No achievement/trophy system API
- May not be feasible without unofficial methods

### Platform Adapter Implementation Pattern

```typescript
// Base adapter interface
abstract class PlatformAdapter {
  abstract platform: Platform;
  abstract authType: 'oauth' | 'apikey';
  
  // Authentication
  abstract getAuthUrl(redirectUri: string): string;
  abstract exchangeCode(code: string): Promise<TokenSet>;
  abstract refreshToken(refreshToken: string): Promise<TokenSet>;
  
  // Data fetching
  abstract fetchProfile(tokens: TokenSet): Promise<RawProfile>;
  abstract fetchGames(tokens: TokenSet): Promise<RawGame[]>;
  abstract fetchPlaytime(tokens: TokenSet): Promise<RawPlaytime[]>;
  abstract fetchAchievements(tokens: TokenSet, gameId: string): Promise<RawAchievement[]>;
  abstract fetchPurchases(tokens: TokenSet): Promise<RawPurchase[]>;
  
  // Rate limiting
  abstract getRateLimits(): RateLimitConfig;
  protected rateLimiter: RateLimiter;
  
  // Data transformation
  abstract transformGame(raw: RawGame): UnifiedGame;
  abstract transformSession(raw: RawPlaytime): UnifiedSession;
  abstract transformAchievement(raw: RawAchievement): UnifiedAchievement;
  abstract transformPurchase(raw: RawPurchase): UnifiedPurchase;
  
  // Error handling
  protected handleApiError(error: any): PlatformError {
    // Classify and wrap platform-specific errors
  }
}

// Example: Steam adapter implementation
class SteamAdapter extends PlatformAdapter {
  platform = 'steam' as const;
  authType = 'oauth' as const;
  
  getAuthUrl(redirectUri: string): string {
    return `https://steamcommunity.com/openid/login?${params}`;
  }
  
  async fetchGames(tokens: TokenSet): Promise<RawGame[]> {
    await this.rateLimiter.acquire();
    const response = await fetch(
      `${this.baseUrl}/IPlayerService/GetOwnedGames/v1/?${params}`
    );
    return response.json();
  }
  
  transformGame(raw: RawGame): UnifiedGame {
    return {
      title: raw.name,
      normalizedTitle: normalizeTitle(raw.name),
      platforms: ['steam'],
      metadata: {
        steamAppId: raw.appid.toString()
      },
      // ... other fields
    };
  }
  
  getRateLimits(): RateLimitConfig {
    return {
      requestsPerSecond: 1,
      requestsPerDay: 100000
    };
  }
}
```

### Rate Limiting Strategy

**Token Bucket Algorithm**
```typescript
class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private capacity: number;
  private refillRate: number; // tokens per second
  
  async acquire(cost: number = 1): Promise<void> {
    await this.refill();
    
    while (this.tokens < cost) {
      const waitTime = (cost - this.tokens) / this.refillRate * 1000;
      await sleep(waitTime);
      await this.refill();
    }
    
    this.tokens -= cost;
  }
  
  private async refill(): Promise<void> {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000;
    const tokensToAdd = elapsed * this.refillRate;
    
    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }
}
```

### Mock Data for Development

**Mock Platform Responses**
```typescript
// Mock Steam response
const mockSteamGames = {
  response: {
    games: [
      {
        appid: 1245620,
        name: "Elden Ring",
        playtime_forever: 12600, // 210 hours in minutes
        img_icon_url: "abc123",
        has_community_visible_stats: true
      },
      // ... more games
    ]
  }
};

// Mock PSN response
const mockPSNTitles = {
  titles: [
    {
      npCommunicationId: "CUSA26179_00",
      titleName: "Elden Ring",
      playDuration: "PT210H30M",
      trophyTitles: [
        {
          trophyTitleName: "Elden Ring",
          trophyTitlePlatform: "PS5"
        }
      ]
    }
  ]
};

// Mock Xbox response
const mockXboxAchievements = {
  achievements: [
    {
      id: "1",
      name: "Elden Lord",
      description: "Become the Elden Lord",
      isSecret: false,
      unlocked: true,
      unlockTime: "2025-01-15T10:30:00Z",
      rarity: {
        currentPercentage: 15.3
      }
    }
  ]
};
```


## Sync Engine Architecture

### Sync Job State Machine

```
┌─────────┐
│ PENDING │
└────┬────┘
     │ Worker picks up job
     ▼
┌─────────┐
│ RUNNING │◄──────┐
└────┬────┘       │
     │            │ Retry
     ├────────────┤ (transient error)
     │            │
     │ Success    │ Max retries
     ▼            ▼
┌───────────┐  ┌────────┐
│ COMPLETED │  │ FAILED │
└───────────┘  └────────┘
```

### Sync Job Orchestration

**Job Creation**
```typescript
async function createSyncJob(
  platformAccountId: UUID,
  syncType: 'full' | 'incremental'
): Promise<SyncJob> {
  const job = await db.syncJobs.create({
    platformAccountId,
    syncType,
    status: 'pending',
    retryCount: 0
  });
  
  // Add to Bull queue with priority
  await syncQueue.add('sync-platform', {
    jobId: job.id,
    platformAccountId
  }, {
    priority: syncType === 'full' ? 1 : 2,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000
    }
  });
  
  return job;
}
```

**Job Processing**
```typescript
syncQueue.process('sync-platform', async (job) => {
  const { jobId, platformAccountId } = job.data;
  
  // Update status to running
  await db.syncJobs.update(jobId, {
    status: 'running',
    startedAt: new Date()
  });
  
  try {
    // Get platform account and adapter
    const account = await db.platformAccounts.findById(platformAccountId);
    const adapter = getAdapter(account.platform);
    
    // Refresh tokens if needed
    if (isTokenExpired(account.tokenExpiresAt)) {
      const newTokens = await adapter.refreshToken(account.refreshToken);
      await updateTokens(platformAccountId, newTokens);
    }
    
    // Fetch data from platform
    const [games, achievements, purchases] = await Promise.all([
      adapter.fetchGames(account.tokens),
      adapter.fetchAchievements(account.tokens),
      adapter.fetchPurchases(account.tokens)
    ]);
    
    // Transform and store data
    let itemsSynced = 0;
    
    for (const rawGame of games) {
      const unifiedGame = adapter.transformGame(rawGame);
      await upsertGame(unifiedGame);
      itemsSynced++;
    }
    
    for (const rawAchievement of achievements) {
      const unifiedAchievement = adapter.transformAchievement(rawAchievement);
      await upsertAchievement(unifiedAchievement);
      itemsSynced++;
    }
    
    // Update job status
    await db.syncJobs.update(jobId, {
      status: 'completed',
      completedAt: new Date(),
      itemsSynced
    });
    
    // Update platform account
    await db.platformAccounts.update(platformAccountId, {
      lastSyncAt: new Date(),
      syncStatus: 'idle',
      syncError: null
    });
    
    // Emit WebSocket event
    io.to(`user:${account.userId}`).emit('sync:complete', {
      platform: account.platform,
      itemsSynced
    });
    
    // Check for milestones
    await checkMilestones(account.userId);
    
  } catch (error) {
    const classified = classifyError(error);
    
    if (classified.type === 'transient' && job.attemptsMade < 3) {
      // Will be retried by Bull
      throw error;
    } else {
      // Permanent failure
      await db.syncJobs.update(jobId, {
        status: 'failed',
        completedAt: new Date(),
        errors: [classified]
      });
      
      await db.platformAccounts.update(platformAccountId, {
        syncStatus: 'error',
        syncError: classified.message
      });
      
      // Create notification
      await createNotification({
        userId: account.userId,
        type: 'sync_failure',
        title: `Sync failed for ${account.platform}`,
        message: classified.userMessage
      });
      
      // Escalate if repeated failures
      const recentFailures = await countRecentFailures(platformAccountId);
      if (recentFailures >= 3) {
        await escalateError(classified);
      }
    }
  }
});
```

### Incremental Sync Strategy

**Change Detection**
```typescript
async function performIncrementalSync(
  adapter: PlatformAdapter,
  account: PlatformAccount
): Promise<SyncResult> {
  const lastSync = account.lastSyncAt;
  
  // Fetch only data modified since last sync
  const changes = await adapter.fetchChangesSince(lastSync);
  
  // Process new/updated games
  for (const game of changes.games) {
    const existing = await db.games.findByPlatformId(
      account.platform,
      game.platformGameId
    );
    
    if (!existing || game.updatedAt > existing.updatedAt) {
      await upsertGame(adapter.transformGame(game));
    }
  }
  
  // Process new achievements
  for (const achievement of changes.achievements) {
    const exists = await db.achievements.exists(
      account.userId,
      achievement.platformAchievementId
    );
    
    if (!exists) {
      await createAchievement(adapter.transformAchievement(achievement));
      
      // Check if significant achievement
      if (achievement.rarity < 10) {
        await createNotification({
          userId: account.userId,
          type: 'achievement',
          title: 'Rare achievement unlocked!',
          message: achievement.name
        });
      }
    }
  }
  
  return {
    gamesUpdated: changes.games.length,
    achievementsAdded: changes.achievements.length
  };
}
```

### Scheduled Sync

**Cron Configuration**
```typescript
// Sync all active accounts every 6 hours
cron.schedule('0 */6 * * *', async () => {
  const activeAccounts = await db.platformAccounts.findActive();
  
  for (const account of activeAccounts) {
    await createSyncJob(account.id, 'incremental');
  }
});

// Full sync weekly for data consistency
cron.schedule('0 2 * * 0', async () => {
  const allAccounts = await db.platformAccounts.findAll();
  
  for (const account of allAccounts) {
    await createSyncJob(account.id, 'full');
  }
});
```

### Error Classification

```typescript
function classifyError(error: any): ClassifiedError {
  // Network errors
  if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
    return {
      type: 'transient',
      category: 'network',
      message: error.message,
      userMessage: 'Connection failed. We\'ll retry automatically.',
      shouldRetry: true
    };
  }
  
  // Rate limiting
  if (error.response?.status === 429) {
    const retryAfter = error.response.headers['retry-after'];
    return {
      type: 'transient',
      category: 'rate_limit',
      message: 'Rate limit exceeded',
      userMessage: `Rate limit reached. Retrying in ${retryAfter} seconds.`,
      shouldRetry: true,
      retryAfter: parseInt(retryAfter) * 1000
    };
  }
  
  // Authentication errors
  if (error.response?.status === 401) {
    return {
      type: 'permanent',
      category: 'auth',
      message: 'Invalid or expired token',
      userMessage: 'Please reconnect your account.',
      shouldRetry: false
    };
  }
  
  // Permission errors
  if (error.response?.status === 403) {
    return {
      type: 'permanent',
      category: 'permission',
      message: 'Insufficient permissions',
      userMessage: 'Unable to access data. Check privacy settings.',
      shouldRetry: false
    };
  }
  
  // Not found
  if (error.response?.status === 404) {
    return {
      type: 'permanent',
      category: 'not_found',
      message: 'Resource not found',
      userMessage: 'Data not available.',
      shouldRetry: false
    };
  }
  
  // Server errors
  if (error.response?.status >= 500) {
    return {
      type: 'transient',
      category: 'server_error',
      message: error.message,
      userMessage: 'Platform is experiencing issues. We\'ll retry.',
      shouldRetry: true
    };
  }
  
  // Unknown errors
  return {
    type: 'unknown',
    category: 'unknown',
    message: error.message,
    userMessage: 'An unexpected error occurred.',
    shouldRetry: false
  };
}
```

### Milestone Detection

```typescript
async function checkMilestones(userId: UUID): Promise<void> {
  const totalPlaytime = await db.gameSessions
    .where({ userId })
    .sum('durationMinutes');
  
  const milestones = [
    { hours: 100, label: '100 hours of gaming!' },
    { hours: 500, label: '500 hours of gaming!' },
    { hours: 1000, label: '1,000 hours of gaming!' },
    { hours: 5000, label: '5,000 hours of gaming!' },
    { hours: 10000, label: '10,000 hours of gaming!' }
  ];
  
  const hoursPlayed = totalPlaytime / 60;
  
  for (const milestone of milestones) {
    // Check if just crossed threshold
    const previousTotal = await getPreviousTotalPlaytime(userId);
    const previousHours = previousTotal / 60;
    
    if (previousHours < milestone.hours && hoursPlayed >= milestone.hours) {
      await createNotification({
        userId,
        type: 'milestone',
        title: 'Milestone reached!',
        message: milestone.label,
        data: { hours: milestone.hours }
      });
    }
  }
}
```

## Security and Privacy Implementation

### Token Encryption

**Encryption Strategy**
```typescript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // 32 bytes
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

function encryptToken(token: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Format: iv:authTag:encrypted
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

function decryptToken(encryptedToken: string): string {
  const [ivHex, authTagHex, encrypted] = encryptedToken.split(':');
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

### Password Hashing

```typescript
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### JWT Token Management

```typescript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '7d';
const REFRESH_TOKEN_EXPIRES_IN = '30d';

function generateAccessToken(userId: UUID): string {
  return jwt.sign(
    { userId, type: 'access' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function generateRefreshToken(userId: UUID): string {
  return jwt.sign(
    { userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
}

function verifyToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
```

### GDPR Compliance

**Data Export**
```typescript
async function exportUserData(userId: UUID): Promise<ExportData> {
  const [user, platforms, games, sessions, achievements, purchases] = 
    await Promise.all([
      db.users.findById(userId),
      db.platformAccounts.findByUser(userId),
      db.games.findByUser(userId),
      db.gameSessions.findByUser(userId),
      db.achievements.findByUser(userId),
      db.purchases.findByUser(userId)
    ]);
  
  // Exclude sensitive fields
  const sanitizedPlatforms = platforms.map(p => ({
    ...p,
    accessToken: undefined,
    refreshToken: undefined
  }));
  
  return {
    user: {
      ...user,
      passwordHash: undefined
    },
    platformAccounts: sanitizedPlatforms,
    games,
    sessions,
    achievements,
    purchases,
    exportedAt: new Date().toISOString()
  };
}
```

**Data Deletion**
```typescript
async function deleteUserAccount(userId: UUID): Promise<void> {
  await db.transaction(async (trx) => {
    // Revoke OAuth tokens
    const platforms = await trx.platformAccounts.findByUser(userId);
    for (const platform of platforms) {
      await revokeOAuthToken(platform);
    }
    
    // Delete all user data
    await trx.notifications.deleteByUser(userId);
    await trx.friendships.deleteByUser(userId);
    await trx.widgetConfigs.deleteByUser(userId);
    await trx.purchases.deleteByUser(userId);
    await trx.achievements.deleteByUser(userId);
    await trx.gameSessions.deleteByUser(userId);
    await trx.syncJobs.deleteByUser(userId);
    await trx.platformAccounts.deleteByUser(userId);
    await trx.users.delete(userId);
    
    // Log deletion for audit
    await trx.auditLogs.create({
      action: 'account_deleted',
      userId,
      timestamp: new Date()
    });
  });
}
```

### API Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

// Global rate limit
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: 'Too many requests, please try again later.'
});

// Auth endpoint rate limit (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 attempts per window
  message: 'Too many authentication attempts.'
});

// Per-user rate limit
const userLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per user
  keyGenerator: (req) => req.user?.id || req.ip
});

app.use('/api/', globalLimiter);
app.use('/api/auth/', authLimiter);
app.use('/api/', userLimiter);
```

