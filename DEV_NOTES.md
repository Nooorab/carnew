# Development Notes

## Running the Application Locally

### Quick Start
```bash
npm run dev
```
Then open [http://localhost:3000](http://localhost:3000)

### If You Experience Continuous Reloading/Crashes

The app uses **Turbopack** (experimental Next.js bundler) which can sometimes crash causing infinite reload loops. If this happens:

#### Option 1: Clear cache and restart
```bash
rm -rf .next && npm run dev
```

#### Option 2: Use stable webpack bundler instead
```bash
npm run dev:webpack
```

This will use the traditional webpack bundler which is more stable but slightly slower.

## Test Accounts

All accounts use password: **Password123!**

- **Admin:** admin@syauction.com  
- **Inspector:** inspector@syauction.com  
- **Seller:** seller@syauction.com  
- **Buyer 1:** buyer1@example.com  
- **Buyer 2:** buyer2@example.com

## Database Commands

```bash
# Run migrations
npm run db:migrate

# Seed database with test data
npm run db:seed

# Reset database (deletes all data)
npm run db:reset

# Open Prisma Studio (database GUI)
npm run db:studio
```

## Common Issues

### Turbopack Fatal Error
**Symptom:** Page keeps reloading, console shows "FATAL: An unexpected Turbopack error occurred"

**Solution:** 
1. Stop the dev server (Ctrl+C)
2. Run `rm -rf .next`
3. Restart with `npm run dev`

Or use `npm run dev:webpack` for a stable experience.

### Port Already in Use
**Symptom:** "Port 3000 is already in use"

**Solution:**
```bash
lsof -ti:3000 | xargs kill -9
npm run dev
```

## Tech Stack

- **Framework:** Next.js 16.1.1 (App Router)
- **Database:** SQLite (Prisma ORM)
- **Styling:** TailwindCSS v4
- **Animations:** Framer Motion
- **Authentication:** iron-session + JWT
- **Real-time:** Socket.io
