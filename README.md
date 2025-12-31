# Feature Flag Service

A production-ready feature flag management system with targeting rules, environment support, and bulk evaluation. Built with TypeScript, Node.js, and Express.

## Features

- ✅ Create and manage feature flags
- ✅ Environment-specific flag states (dev/staging/prod)
- ✅ Targeting rules with multiple operators
- ✅ Single and bulk flag evaluation (SDK-ready endpoints)
- ✅ RESTful API design
- ✅ Comprehensive test coverage

## Tech Stack

- Node.js + Express
- TypeScript
- Zod (validation)
- Jest + Supertest (testing)
- UUID generation

## API Endpoints

### Flag Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/flags` | Create a new flag |
| GET | `/api/flags` | List all flags |
| GET | `/api/flags/:key` | Get flag details |
| PATCH | `/api/flags/:key` | Update a flag |
| DELETE | `/api/flags/:key` | Delete a flag |
| POST | `/api/flags/:key/toggle` | Toggle flag state |

### Targeting Rules

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/flags/:key/rules` | Add targeting rule |
| DELETE | `/api/flags/:key/rules/:ruleId` | Remove rule |

### Evaluation (SDK Endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/evaluate/:key` | Evaluate single flag |
| POST | `/api/evaluate` | Bulk evaluate flags |

## Usage Examples

### Create a Flag

```bash
POST /api/flags
{
  "key": "new-checkout-flow",
  "name": "New Checkout Flow",
  "description": "Redesigned checkout experience",
  "enabled": false
}
```

### Add a Targeting Rule

```bash
POST /api/flags/new-checkout-flow/rules
{
  "attribute": "email",
  "operator": "endsWith",
  "value": "@company.com"
}
```

### Evaluate a Flag

```bash
POST /api/evaluate/new-checkout-flow?env=production
{
  "userId": "user-123",
  "email": "employee@company.com",
  "country": "US"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "key": "new-checkout-flow",
    "enabled": true,
    "reason": "rule_match"
  }
}
```

### Bulk Evaluation

```bash
POST /api/evaluate
{
  "keys": ["feature-a", "feature-b", "feature-c"],
  "context": {
    "userId": "user-123",
    "plan": "premium"
  }
}
```

## Targeting Rule Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `equals` | Exact match | `userId == "admin"` |
| `contains` | String contains | `email contains "test"` |
| `startsWith` | String prefix | `email startsWith "beta"` |
| `endsWith` | String suffix | `email endsWith "@company.com"` |
| `in` | Value in array | `userId in ["a", "b", "c"]` |

## Getting Started

```bash
cd backend
npm install
npm run dev      # Development server (port 3001)
npm test         # Run tests
npm run build    # Production build
```

## Architecture

```
src/
├── controllers/    # HTTP handlers
├── services/       # Business logic + evaluation engine
├── repositories/   # Data access layer
├── routes/         # API routes
├── validators/     # Zod schemas
└── types/          # TypeScript interfaces
```

## Evaluation Logic

1. Check if flag exists → Return `false` if missing
2. Check global `enabled` state → Return `false` if disabled
3. Check environment-specific state → Return `false` if env disabled
4. Evaluate targeting rules → Return `true` on first match
5. Fall through to default `enabled` state

## Production Considerations

- [ ] PostgreSQL/Redis for persistent storage
- [ ] Caching layer for high-throughput evaluation
- [ ] API authentication and rate limiting
- [ ] Percentage-based rollouts
- [ ] Audit logging
- [ ] WebSocket support for real-time flag updates
