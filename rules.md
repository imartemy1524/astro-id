# Technical Specification: Olympiad Management Platform (astroID)

## Project Overview

A web platform for automating the full cycle of academic olympiads (primarily the Struve Astronomy Olympiad). The system replaces the current manual process using Google Sheets and Moodle, providing a unified pipeline from participant registration to diploma generation.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Runtime** | Bun |
| **Frontend** | SolidJS + Vite + Tailwind CSS |
| **Backend** | NestJS |
| **Database** | PostgreSQL + Prisma ORM |
| **File Storage** | S3-compatible (scans, answer sheets, diplomas) |
| **Background Jobs** | BullMQ + Redis |

---

## Project Structure

```
astro-olympiad/
├── frontend/                 # SolidJS + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── stores/
│   │   └── api/              # API client
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── tsconfig.json
├── backend/                  # NestJS
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── olympiad/
│   │   │   ├── venue/
│   │   │   ├── participant/
│   │   │   ├── submission/
│   │   │   └── review/
│   │   ├── common/
│   │   │   ├── guards/
│   │   │   ├── decorators/
│   │   │   └── filters/
│   │   ├── prisma/
│   │   │   └── prisma.service.ts
│   │   ├── jobs/             # BullMQ processors
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml
└── README.md
```

---

## User Roles

| Role | Description |
|------|-------------|
| **Admin** | Creates olympiads, manages venues, jury, tasks, and final protocols |
| **Venue Organizer** | Registers participants at their venue, prints materials, uploads scanned works |
| **Jury Member** | Reviews submissions, assigns scores, participates in score reconciliation |
| **Participant** | Logs in (for online rounds), views results and appeals |

---

## Functional Modules

### 0. Olympiad Setup

**Create Olympiad:**
- Name, dates, grade levels (classes)
- Round configuration (written / online test)
- Timezone settings for task distribution

**Venue Registration:**
- Organizers get access to their venue dashboard
- Participants are assigned to specific venues

**Participant Registration:**
- Organizer uploads Excel/CSV with participant data
- Auto-generate credentials (login/password)
- Export credential sheets for distribution

---

### 1. Conducting Rounds

**Written Round:**
- Task distribution (PDF) to organizers based on timezone
- **Personalized answer sheet generation:**
  - Cover page with participant info
  - Answer sheets with QR codes (participant ID, task number, page number)
- Scanned work upload:
  - Batch PDF upload with auto QR recognition
  - Auto-link to participant and task
  - Page count verification

**Online Round (LMS Integration):**
- Push credentials to Moodle (or other LMS)
- Import test results back into the system

---

### 2. Grading

**Task Assignment:**
- Assign tasks to jury members
- Standard: 2 reviewers per submission

**Grading Interface:**
- View participant's scanned work
- Score based on rubric criteria
- Add comments

**Score Reconciliation:**
- Auto-detect discrepancies between reviewers
- Arbitration interface

**Preliminary Protocol:**
- Generate and publish preliminary results

---

### 3. Appeals

- Accept appeal requests from participants (via organizer or directly)
- Review appeals and adjust scores
- Change history tracking

---

### 4. Results

- Generate final protocol
- Calculate rankings and awards (Diploma I/II/III, Honorable Mention)
- **Diploma generation** (PDF) from template
- Publish results

---

## Key Technical Features

### 1. PDF Generation
- Answer sheets with QR codes
- Diplomas from template

### 2. QR Code Recognition
- Parse uploaded PDFs/images
- Extract: participant ID, task number, page number
- Auto-sort submissions

### 3. Timezone Handling
- Release tasks at correct local time for each venue

### 4. LMS Integration
- Moodle API connection (or LTI integration)

---

## Implementation Phases (MVP)

### Phase 1 — Core System
- [ ] Create olympiad and rounds
- [ ] Register venues and participants
- [ ] Generate answer sheets with QR codes
- [ ] Upload scans with auto-recognition

### Phase 2 — Grading
- [ ] Jury grading interface
- [ ] Score reconciliation
- [ ] Preliminary protocol

### Phase 3 — Results & Appeals
- [ ] Appeals system
- [ ] Final protocol
- [ ] Diploma generation

### Phase 4 — Extensions
- [ ] Moodle integration
- [ ] Admin module (personal data, document workflow)
- [ ] ML recognition (split large PDF by tasks)

---

## Database Schema (Prisma)

```prisma
model Olympiad {
  id          String   @id @default(cuid())
  name        String
  startDate   DateTime
  endDate     DateTime
  createdAt   DateTime @default(now())
  rounds      Round[]
  venues      Venue[]
}

model Round {
  id          String   @id @default(cuid())
  olympiadId  String
  olympiad    Olympiad @relation(fields: [olympiadId], references: [id])
  name        String
  type        RoundType // WRITTEN, ONLINE
  startTime   DateTime
  tasks       Task[]
  submissions Submission[]
}

enum RoundType {
  WRITTEN
  ONLINE
}

model Venue {
  id           String   @id @default(cuid())
  olympiadId   String
  olympiad     Olympiad @relation(fields: [olympiadId], references: [id])
  name         String
  timezone     String
  organizerId  String
  organizer    User     @relation(fields: [organizerId], references: [id])
  participants Participant[]
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  role      UserRole
  venues    Venue[]
  reviews   Review[]
}

enum UserRole {
  ADMIN
  ORGANIZER
  JURY
  PARTICIPANT
}

model Participant {
  id          String   @id @default(cuid())
  venueId     String
  venue       Venue    @relation(fields: [venueId], references: [id])
  firstName   String
  lastName    String
  grade       Int
  login       String   @unique
  password    String
  submissions Submission[]
}

model Task {
  id          String   @id @default(cuid())
  roundId     String
  round       Round    @relation(fields: [roundId], references: [id])
  number      Int
  maxScore    Int
  submissions Submission[]
}

model Submission {
  id            String   @id @default(cuid())
  participantId String
  participant   Participant @relation(fields: [participantId], references: [id])
  taskId        String
  task          Task     @relation(fields: [taskId], references: [id])
  roundId       String
  round         Round    @relation(fields: [roundId], references: [id])
  fileUrl       String
  pageCount     Int
  reviews       Review[]
  finalScore    Int?
}

model Review {
  id           String   @id @default(cuid())
  submissionId String
  submission   Submission @relation(fields: [submissionId], references: [id])
  juryId       String
  jury         User     @relation(fields: [juryId], references: [id])
  score        Int
  comment      String?
  createdAt    DateTime @default(now())
}
```

---

## Docker Compose Setup

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: astroid
      POSTGRES_PASSWORD: astroid
      POSTGRES_DB: astroid
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://astroid:astroid@postgres:5432/astroid
      REDIS_URL: redis://redis:6379
    depends_on:
      - postgres
      - redis

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    depends_on:
      - backend

volumes:
  postgres_data:
```

---

## Getting Started

```bash
# Clone and setup
mkdir astro-olympiad && cd astro-olympiad

# Initialize frontend (SolidJS + Vite + Tailwind)
mkdir frontend && cd frontend
bun create vite . --template solid-ts
bun add -d tailwindcss postcss autoprefixer
bunx tailwindcss init -p
bun install
cd ..

# Initialize backend (NestJS)
bunx @nestjs/cli new backend --package-manager bun
cd backend
bun add prisma @prisma/client @nestjs/bull bullmq
bun add -d @types/node
bunx prisma init
cd ..

# Start everything with Docker Compose
docker-compose up -d

# Run migrations
cd backend && bunx prisma migrate dev
```

### Development (without Docker)

```bash
# Terminal 1: Start PostgreSQL & Redis
docker-compose up -d postgres redis

# Terminal 2: Start backend
cd backend && bun run start:dev

# Terminal 3: Start frontend
cd frontend && bun run dev
```

---

## Open Questions

| # | Question | Answer |
|---|----------|--------|
| 1 | Domain / hosting available? | Run in Docker Compose for a starter |
| 2 | Specific fields for participant personal data? | TBD |
| 3 | Answer sheet layout requirements? | Will use a template |
| 4 | Diploma template design? | TODO |
| 5 | Support multiple olympiads in parallel? | Yes, should work out of the box |
| 6 | Personal data security requirements? | Investigate more |

---

*Generated from astroID group chat, January 8, 2026*
