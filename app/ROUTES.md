# Route Documentation

## Client-Side Routes (React / Wouter)

Defined in [client/src/App.tsx](client/src/App.tsx).

### Public Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Splash | Landing/splash page |
| `/map` | Map | Interactive map view of wells; accepts `?highlight=<wellId>` query param |

### App Routes (with HeaderBar / Stack layout)

| Route | Component | Description |
|-------|-----------|-------------|
| `/blog` | BlogIndex | Blog listing page |
| `/blog/launch-event-blog` | LaunchEventBlog | Launch event blog article |
| `/blog/launch-event` | LaunchEvent | Launch event page |
| `/briefing` | Briefing | Briefing information page |
| `/forgot-password` | ForgotPassword | Request a password reset email |
| `/landing` | Landing | Welcome/landing page |
| `/login` | Login | User login |
| `/privacy-policy` | PrivacyPolicy | Privacy policy |
| `/profile` | Profile | User profile |
| `/sign-up` | SignUp | User registration |
| `/staining-guide` | StainingGuide | Guide for identifying utensil staining |
| `/understanding-risk` | UnderstandingRisk | Educational content about arsenic risk |
| `/usage-charts` | UsageCharts | Charts showing usage statistics |
| `/verify-email/:id` | VerifyEmail | Email verification (`:id` = token) |
| `/reset-password/:id` | ResetPassword | Complete password reset (`:id` = token) |

### Well Data Entry Routes

All parameterised by `:id` (well ID).

| Route | Component | Description |
|-------|-----------|-------------|
| `/well/:id` | Well | Well detail / overview page |
| `/well/:id/action-log` | WellActionLog | View action log for a well |
| `/well/:id/depth` | Depth | Enter well depth |
| `/well/:id/flooding` | Flooding | Flooding risk assessment |
| `/well/:id/region` | Region | Region/location selection (via geolocation) |
| `/well/:id/result` | Result | Arsenic prediction result |
| `/well/:id/review` | Review | Review all well data before submission |
| `/well/:id/select-region` | SelectRegion | Manual region selection |
| `/well/:id/staining` | Staining | Utensil staining assessment |
| `/well/:id/upload-image` | PhotoUpload | Upload a photo of the well |
| `/well/:id/well-in-use` | WellInUse | Household water usage data |

### Wells Management Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/wells/explorer` | WellsExplorer | Search, filter, and browse wells |
| `/create-action-item/:id` | CreateActionItem | Create an action item for a well (`:id` = well ID) |

---

## Server-Side API Routes (Koa.js / @koa/router)

Base prefix: `/api/v1`

All routes require authentication via `useAuth` middleware unless marked **None**.

### Auth — `/api/v1/auth`

Defined in [server/src/server/routes/v1/auth/index.ts](server/src/server/routes/v1/auth/index.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | None | Authenticate and return tokens |
| POST | `/auth/register` | None | Register via email/password or Google OAuth |
| POST | `/auth/forgot-password` | None | Send password reset email |
| POST | `/auth/reset-password/:token` | None | Complete password reset |
| GET | `/auth/verify-email/:token` | None | Verify email address |
| GET | `/auth/refresh` | Required | Refresh access token |
| POST | `/auth/logout` | Required | Invalidate session |

### User — `/api/v1/user`

Defined in [server/src/server/routes/v1/user.ts](server/src/server/routes/v1/user.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/user/:userId` | Required | Fetch user profile |
| PATCH | `/user/:userId` | Required | Update user profile |
| DELETE | `/user/:userId` | Required | Delete account (returns 501 — not yet implemented) |

### User's Wells — `/api/v1/self`

Defined in [server/src/server/routes/v1/self/index.ts](server/src/server/routes/v1/self/index.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/self/wells` | Required | List all wells owned by the authenticated user |
| POST | `/self/well` | Required | Create a new well |
| GET | `/self/wells/query` | Required | Query/filter the user's wells |
| POST | `/self/wells/claim` | Required | Claim guest wells under the authenticated account |
| GET | `/self/well/:id` | Required | Get a specific well by ID |
| PATCH | `/self/well/:id` | Required | Update well data |
| DELETE | `/self/well/:id` | Required | Delete a well (returns 501 — not yet implemented) |
| POST | `/self/well/:id/upload-url` | Required | Get a signed URL for image upload |
| POST | `/self/well/:id/confirm-upload` | Required | Confirm a completed image upload |
| POST | `/self/well/:id/signed-image-urls` | Required | Get signed URLs for viewing well images |
| DELETE | `/self/well/:id/image` | Required | Delete an image from a well |

### Public Wells — `/api/v1/well`

Defined in [server/src/server/routes/v1/well.ts](server/src/server/routes/v1/well.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/wells` | Required | Get all wells (used for map display) |
| POST | `/:id/prediction` | Required | Generate an arsenic prediction for a well |

### Action Items — `/api/v1/action-item`

Defined in [server/src/server/routes/v1/action-item.ts](server/src/server/routes/v1/action-item.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/action-item` | Required | Create a new action item |
| GET | `/action-item/:actionItemId` | Required | Get a specific action item |
| GET | `/action-item/resource/:resourceId` | Required | Get all action items for a resource |

### Token / API Keys — `/api/v1/token`

Defined in [server/src/server/routes/v1/token.ts](server/src/server/routes/v1/token.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/token/api-key` | Required | Generate an API key for the authenticated user |

### Geodata — `/api/v1/geodata`

Defined in [server/src/server/routes/v1/geodata.ts](server/src/server/routes/v1/geodata.ts).

| Method | Path | Auth | Query Params | Description |
|--------|------|------|--------------|-------------|
| GET | `/geodata/region-from-point` | Required | `lat`, `lon` | Resolve a geographic region from coordinates |

### Health Check — `/api/v1/healthcheck`

Defined in [server/src/server/routes/v1/healthcheck.ts](server/src/server/routes/v1/healthcheck.ts).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/healthcheck/` | None | Returns server status and current timestamp |

### Fallback

All unmatched routes return `HTTP 404` with body `"Path not found"`.

---

## Well Data Entry Flow

The typical user journey through the well data entry screens:

```
/well/:id
  → /well/:id/region  (or /well/:id/select-region)
  → /well/:id/depth
  → /well/:id/staining
  → /well/:id/flooding
  → /well/:id/well-in-use
  → /well/:id/upload-image
  → /well/:id/review
  → /well/:id/result
```
