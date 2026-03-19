# AI Sales Call Simulator — User Guide

Practice B2B sales conversations with an AI-powered buyer that stays in character, raises realistic objections, and scores your performance with actionable coaching feedback.

---

## User Journey

```mermaid
flowchart TD
    A[Landing Page] --> B{Signed In?}
    B -- No --> C[Sign Up / Sign In via Clerk]
    C --> D{Has Workspace?}
    B -- Yes --> D
    D -- No --> E[Onboarding: Create Workspace]
    E --> F[Workspace Dashboard]
    D -- Yes --> F

    F --> G[Scenarios]
    F --> H[Sessions]
    F --> I[Reports]

    G -- Owner/Manager --> G1[Create Scenario]
    G1 --> G

    H --> H1[New Session]
    H1 --> H2[Select Scenario]
    H2 --> H3[Chat with AI Buyer]
    H3 --> H4[End Session]
    H4 --> H5[AI Scoring + Coach Notes]
    H5 --> F

    I --> I1[View All Scored Sessions]
```

---

## Getting Started

### 1. Sign Up

Sign up using **Google** or **email/password** via Clerk authentication. If you already have an account, sign in at `/auth/login`.

### 2. Create a Workspace

After your first sign-in you are redirected to the **Onboarding** page. Enter a workspace name (e.g. "Acme Sales") and click **Create Workspace**. You become the **Owner** of that workspace.

### 3. Navigate Your Workspace

The workspace sidebar gives you access to four areas:

| Section | Description |
|---------|-------------|
| **Dashboard** | Recent sessions across all workspace members |
| **Scenarios** | AI buyer personas and objection packs |
| **Sessions** | Start new practice sessions or review past ones |
| **Reports** | Scored session results with per-rep breakdowns |

---

## Roles & Permissions

Every workspace member has one of three roles:

| Capability | Owner | Manager | Rep |
|---|:---:|:---:|:---:|
| Create / edit scenarios | Yes | Yes | — |
| Start practice sessions | Yes | Yes | Yes |
| View dashboard | Yes | Yes | Yes |
| View reports | Yes | Yes | Yes |
| Invite team members | Yes | — | — |
| Assign roles (manager / rep) | Yes | — | — |

- **Owner** — Full control. Created automatically when you create the workspace.
- **Manager** — Can build scenarios and view all reports. Cannot invite members.
- **Rep** — Can practice sessions and view reports. Cannot create scenarios.

---

## Creating Scenarios

> Requires **Owner** or **Manager** role.

Navigate to **Scenarios → Create Scenario** and fill in the form:

### Buyer Persona

| Field | Description | Example |
|-------|-------------|---------|
| **Scenario Name** | A short label for the scenario | "Enterprise SaaS Objection Drill" |
| **Buyer Name** | The AI buyer's name | "Sarah Chen" |
| **Buyer Company** | The company the buyer represents | "Meridian Corp" |
| **Buyer Role** | The buyer's job title | "VP of Engineering" |
| **Pain Points** | Business problems the buyer faces (1+) | "Slow deployment cycles", "High infrastructure costs" |
| **Personality Traits** | How the buyer behaves in conversation (1+) | "Skeptical", "Data-driven", "Direct" |

### Objection Pack

Add one or more objections the AI buyer will raise during the conversation:

- "We already have an internal solution"
- "Your pricing is too high for our budget"
- "How do I know this will integrate with our stack?"

### Difficulty Levels

| Level | AI Buyer Behavior |
|-------|-------------------|
| **Easy** | Cooperative, raises objections gently, open to persuasion |
| **Medium** | Realistic pushback, requires solid evidence to move forward |
| **Hard** | Aggressive objections, skeptical, demands specifics, hard to close |

---

## Running a Practice Session

### Starting a Session

1. Go to **Sessions → New Session**
2. Select a scenario from the dropdown
3. Click **Start Session**

### The Chat Interface

You chat in real time with an AI buyer that:

- **Stays in character** as the persona defined in the scenario
- **Raises objections** from the objection pack at natural points in the conversation
- **Adjusts behavior** based on the difficulty level
- **Responds contextually** — references earlier parts of the conversation

Every message you send (as the rep) and every AI buyer response is persisted as a turn in the database.

### Session Lifecycle

```mermaid
sequenceDiagram
    participant Rep
    participant Frontend
    participant API as Chat API
    participant AI as AI Gateway<br/>(Claude Sonnet)
    participant DB as Neon Postgres

    Rep->>Frontend: Type message
    Frontend->>API: POST /api/sessions/:id/chat
    API->>DB: Save rep turn
    API->>AI: Stream request (system prompt + history)
    AI-->>API: Streamed response
    API->>DB: Save buyer turn (onFinish)
    API-->>Frontend: SSE stream
    Frontend-->>Rep: Display buyer response

    Rep->>Frontend: Click "End Session"
    Frontend->>API: POST /api/sessions/:id/end
    API->>DB: Set status = completed
    Frontend->>API: POST /api/sessions/:id/score
    Note over API,AI: Scoring flow begins
```

### Tips for a Good Session

- **Open with a strong hook** — the AI buyer is skeptical by default on medium/hard
- **Listen before pitching** — acknowledge the buyer's concerns before responding
- **Be specific** — reference concrete outcomes, metrics, and case studies
- **Ask discovery questions** — uncover the buyer's real needs
- **Propose a next step** — aim for a clear commitment (demo, follow-up call)

---

## Scoring & Coach Notes

### How Scoring Works

When you end a session, the full conversation transcript is sent to an AI scorer (Claude Sonnet) that evaluates your performance.

```mermaid
sequenceDiagram
    participant Rep
    participant Frontend
    participant ScoreAPI as Score API
    participant DB as Neon Postgres
    participant AI as AI Gateway<br/>(Claude Sonnet)

    Rep->>Frontend: End session
    Frontend->>ScoreAPI: POST /api/sessions/:id/score
    ScoreAPI->>DB: Fetch all turns for session
    ScoreAPI->>AI: Send transcript + scoring rubric
    AI-->>ScoreAPI: Structured score response
    ScoreAPI->>DB: Save scores + coach notes
    ScoreAPI-->>Frontend: Return score
    Frontend-->>Rep: Display results
```

### The Three Scores

| Score | Weight | What It Measures |
|-------|--------|------------------|
| **Objection Score** (0–100) | 70% | How well you identified, acknowledged, and addressed buyer objections |
| **Outcome Score** (0–100) | 30% | Likelihood the conversation would advance to a real next step |
| **Final Score** (0–100) | Weighted | `objection × 0.7 + outcome × 0.3` |

### Scoring Rubric

**Objection Score:**

| Range | Rating | Description |
|-------|--------|-------------|
| 0–30 | Poor | Ignored or fumbled objections |
| 31–60 | Adequate | Addressed some objections but missed key ones or gave weak responses |
| 61–80 | Good | Addressed most objections competently |
| 81–100 | Excellent | Masterfully handled all objections with specific evidence |

**Outcome Score:**

| Range | Rating | Description |
|-------|--------|-------------|
| 0–30 | Very unlikely | Conversation is dead |
| 31–60 | Uncertain | Possible but shaky — buyer not committed |
| 61–80 | Likely | Strong momentum toward next steps |
| 81–100 | Almost certain | Buyer enthusiastic and committed |

### Coach Notes

The AI generates 3–5 specific, actionable coaching points that:

- Reference **exact moments** from your transcript
- Highlight what you did **well**
- Call out what you could **improve**
- Include a **confidence score** (0–1) indicating how reliable the assessment is

---

## Dashboard & Reports

### Dashboard

The workspace dashboard shows the **10 most recent sessions** across all workspace members:

| Column | Description |
|--------|-------------|
| Scenario | Which scenario was practiced |
| Rep | The team member who ran the session |
| Date | When the session was started |
| Status | In Progress or Completed |
| Score | Final score (or — if not yet scored) |

Click any row to view the full session transcript and scores.

### Reports

The reports page shows **all scored sessions** for the workspace, ordered by completion date:

| Column | Description |
|--------|-------------|
| Scenario | The scenario name |
| Rep | The team member |
| Date | Completion date |
| Objection | Objection handling score (0–100) |
| Outcome | Outcome likelihood score (0–100) |
| Final | Weighted final score (0–100) |

Click any row to view the full session detail with coach notes.

---

## Inviting Team Members

> Requires **Owner** role.

To invite a team member:

1. Provide their **email address**
2. Assign a **role**: Manager or Rep
3. Submit the invite

The invited user will be added to the workspace. They can sign in via Clerk and will have access according to their assigned role.

---

## Data Model

```mermaid
erDiagram
    workspaces {
        uuid id PK
        text name
        timestamp created_at
    }

    workspace_members {
        uuid id PK
        uuid workspace_id FK
        text user_id
        enum role "owner | manager | rep"
        timestamp created_at
    }

    scenarios {
        uuid id PK
        uuid workspace_id FK
        text name
        enum difficulty "easy | medium | hard"
        text buyer_name
        text buyer_company
        text buyer_role
        jsonb pain_points
        jsonb personality_traits
        jsonb objection_pack
        timestamp created_at
        timestamp updated_at
    }

    sessions {
        uuid id PK
        uuid workspace_id FK
        uuid scenario_id FK
        text user_id
        enum status "active | completed"
        timestamp created_at
        timestamp completed_at
    }

    session_turns {
        uuid id PK
        uuid session_id FK
        text speaker "rep | buyer"
        text message
        integer turn_index
        timestamp created_at
    }

    session_scores {
        uuid id PK
        uuid session_id FK "unique"
        integer objection_score
        integer outcome_score
        integer final_score
        text coach_notes
        real confidence
        timestamp created_at
    }

    workspaces ||--o{ workspace_members : "has members"
    workspaces ||--o{ scenarios : "contains"
    workspaces ||--o{ sessions : "tracks"
    scenarios ||--o{ sessions : "used in"
    sessions ||--o{ session_turns : "contains"
    sessions ||--o| session_scores : "scored by"
```

### Table Summary

| Table | Purpose |
|-------|---------|
| **workspaces** | Team containers — each team gets one workspace |
| **workspace_members** | Maps Clerk users to workspaces with a role |
| **scenarios** | AI buyer personas with objection packs and difficulty settings |
| **sessions** | Practice conversations linked to a scenario and a rep |
| **session_turns** | Individual messages in a session (rep or buyer), ordered by turn index |
| **session_scores** | AI-generated scores and coach notes, one per completed session |
