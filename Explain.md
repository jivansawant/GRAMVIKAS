# GramVikas Implementation Documentation

## Task Set 1: Project Scaffolding & Database Setup

### 1. Overview
Set up the foundational monorepo structure for **GramVikas**, an AI-assisted intelligent village platform. The system operates strictly with local SQLite storage (no Docker, no cloud DBs), FastAPI for the backend API, and React (Vite, Tailwind CSS v4, Leaflet) for the frontend SPA.

### 2. Monorepo Directory Structure
```
GRAMVIKAS/
├── backend/                  # Python 3.11+ FastAPI backend
│   ├── alembic/              # Database migration definitions
│   │   ├── env.py            # SQLite migration config with batch mode
│   │   └── versions/         # Alembic migration scripts
│   ├── app/
│   │   ├── api/              # API endpoints and dependency injections
│   │   │   ├── v1/
│   │   │   │   ├── auth.py       # Register, Login, OAuth2, and Profile endpoints
│   │   │   │   ├── villages.py   # Village list and creation endpoints
│   │   │   │   ├── profile.py    # Citizen Profile CRUD endpoints
│   │   │   │   └── schemes.py    # Schemes list, search, detail, and sync
│   │   │   └── deps.py       # Current user resolver & RBAC guard
│   │   ├── core/
│   │   │   ├── config.py     # Pydantic Settings (.env configuration)
│   │   │   └── security.py   # Bcrypt hashing & JWT generator
│   │   ├── db/
│   │   │   └── session.py    # SQLite engine with PRAGMA foreign_keys=ON
│   │   ├── models/
│   │   │   ├── user.py       # SQLAlchemy User model & UserRole enum
│   │   │   ├── village.py    # SQLAlchemy Village model
│   │   │   ├── profile.py    # SQLAlchemy CitizenProfile model
│   │   │   └── scheme.py     # SQLAlchemy Scheme model
│   │   ├── schemas/
│   │   │   ├── user.py       # Pydantic request/response validation schemas
│   │   │   ├── profile.py    # Village and Profile Pydantic schemas
│   │   │   └── scheme.py     # Scheme and Sync Pydantic schemas
│   │   ├── services/
│   │   │   └── scheme_ingestion.py # Public API ingestion & normalization service
│   │   └── main.py           # FastAPI application root & CORS setup
│   ├── data/
│   │   ├── gramvikas.db      # Local SQLite DB
│   │   └── seeds/
│   │       └── schemes_seed.json # Official real-world schemes seed repository
│   ├── uploads/              # Local storage for encrypted documents
│   ├── database.py           # Root database session export
│   ├── requirements.txt      # Python dependencies
│   ├── test_auth.py          # Automated auth verification script
│   ├── test_profile_schemes.py # Automated profile & schemes test script
│   ├── .env.example          # Environment variable template
│   └── .env                  # Local runtime environment file
├── frontend/                 # React SPA (Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   └── ProtectedRoute.jsx # RBAC protected route component
│   │   │   ├── layout/
│   │   │   │   └── Navbar.jsx         # Header with live health check & role tags
│   │   │   └── schemes/
│   │   │       ├── SchemeCard.jsx     # Responsive scheme card component
│   │   │       └── SchemeDetailModal.jsx # Detailed scheme view modal
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Authentication state & JWT handling
│   │   ├── pages/
│   │   │   ├── Login.jsx              # Sign-in view with quick demo autofill
│   │   │   ├── Register.jsx           # Registration view with role selection
│   │   │   ├── Dashboard.jsx          # Dashboard with live telemetry
│   │   │   └── Citizen/
│   │   │       ├── ProfileSetup.jsx   # Profile onboarding/editing form
│   │   │       ├── ProfileView.jsx    # Citizen profile details view
│   │   │       └── SchemeDirectory.jsx # Government welfare schemes portal
│   │   ├── services/
│   │   │   └── api.js                 # Axios instance with Bearer interceptors
│   │   ├── App.jsx                    # Route definitions & app wrapper
│   │   ├── index.css                  # Tailwind CSS v4 entry point
│   │   └── main.jsx                   # React root entry point
│   ├── index.html                     # HTML5 entry with Inter font
│   ├── vite.config.js                 # Vite + Tailwind plugin config
│   └── package.json                   # Frontend dependencies
├── scripts/
│   ├── setup.bat                      # Windows setup automation script
│   ├── setup.sh                       # Unix/macOS setup automation script
│   ├── run.bat                        # Windows concurrent start script
│   └── run.sh                         # Unix/macOS concurrent start script
├── docs/                              # Project architecture and design docs
└── Explain.md                         # Detailed task and code explanation log
```

### 3. Backend Database & Infrastructure Code Details
- **SQLite Engine (`app/db/session.py`)**: Configured with `connect_args={"check_same_thread": False}` to support multithreaded ASGI requests and an event hook `@event.listens_for(Engine, "connect")` executing `PRAGMA foreign_keys=ON` on every SQLite connection.
- **Alembic Migrations (`alembic/env.py`)**: Configured with `render_as_batch=True` to support SQLite table modifications and linked to `Base.metadata`. Generated initial migration `create_users_table`.
- **Health Check Endpoint (`GET /health`)**: Tests dynamic SQLite connectivity (`SELECT 1`) and returns:
  ```json
  {
    "status": "healthy",
    "service": "GramVikas",
    "database": "connected"
  }
  ```

---

## Task Set 2: Authentication & User Management (Security & Identity)

### 1. Overview
Implemented role-based JSON Web Token (JWT) authentication for two primary actor roles:
1. `CITIZEN`
2. `PANCHAYAT_OFFICIAL`

### 2. Backend Components & Implementation
- **User Model (`app/models/user.py`)**:
  - `id`: Auto-incrementing integer primary key.
  - `phone_number`: Unique, indexed string representing the primary identifier.
  - `password_hash`: Bcrypt hashed string generated via passlib.
  - `role`: Enum with values `CITIZEN` and `PANCHAYAT_OFFICIAL`.
  - `is_active`: Boolean flag defaulting to `True`.
  - `created_at` & `updated_at`: UTC timestamps.
- **Security Logic (`app/core/security.py`)**:
  - Bcrypt password hashing (`get_password_hash`) and verification (`verify_password`).
  - Signed JWT creation (`create_access_token`) using `HS256` containing `sub` (phone number), `role`, `user_id`, and expiration timestamp.
- **Auth Endpoints (`app/api/v1/auth.py`)**:
  - `POST /api/v1/auth/register`: Validates uniqueness of phone number, hashes the password, creates user record, and returns a JWT token.
  - `POST /api/v1/auth/login`: Validates credentials and returns JWT bearer token, user ID, role, and phone number.
  - `POST /api/v1/auth/oauth2-login`: Provides standard OAuth2 Password form endpoint for Swagger UI documentation.
  - `GET /api/v1/auth/me`: Authenticated endpoint returning user profile.
- **Dependency Guard (`app/api/deps.py`)**:
  - `get_current_user`: Decodes Bearer token from header, queries the database, verifies user is active, and returns the User entity.
  - `require_role(allowed_roles)`: Factory returning a dependency callable that checks `current_user.role` against authorized roles, raising `403 Forbidden` if disallowed.

### 3. Frontend Components & Implementation
- **Tailwind CSS v4 Configuration**: Configured `@tailwindcss/vite` in `vite.config.js` and imported Tailwind via `@import "tailwindcss";` in `src/index.css`.
- **API Client (`src/services/api.js`)**: Axios client pre-configured with `http://127.0.0.1:8000`, automatic Bearer token insertion interceptor, and 401 response handling.
- **AuthContext (`src/context/AuthContext.jsx`)**: React Context provider managing `user`, `token`, `role`, and `isAuthenticated` state synchronized with `localStorage`. Provides `login`, `register`, and `logout` actions.
- **Login View (`src/pages/Login.jsx`)**: Clean card with phone/password input, visibility toggle, error handling, and one-click demo test account autofill.
- **Register View (`src/pages/Register.jsx`)**: Interactive role selection (Citizen vs Panchayat Official), phone validation, password confirmation, and automatic sign-in on completion.
- **Navbar (`src/components/layout/Navbar.jsx`)**: Header featuring live backend `/health` telemetry polling, role indicator badges, and session controls.
- **Protected Routes (`src/components/common/ProtectedRoute.jsx`)**: Guard preventing unauthenticated users and unauthorized roles from viewing protected views.
- **Dashboard (`src/pages/Dashboard.jsx`)**: Portal showing user details, session information, backend health metrics, and cards for upcoming GramVikas modules.

---

## Prompt 3: Village Data & Citizen Profiles (Core Domain Models)

### 1. Overview
Implemented the Village geographic hierarchy and Citizen Profile onboarding and management subsystems. Citizen profiles capture demographic and economic data (age, occupation, annual income in INR, land ownership in acres) and associate the citizen with a local Gram Panchayat / Village.

### 2. Backend Components & Implementation
- **Village Model (`app/models/village.py`)**:
  - `id`: Auto-incrementing primary key.
  - `name`: Unique, indexed village name (e.g. Rampur, Shivpur).
  - `district`, `state`: Geographic identifiers.
  - `latitude`, `longitude`: Spatial coordinates for GIS mapping.
- **CitizenProfile Model (`app/models/profile.py`)**:
  - `id`: Primary key.
  - `user_id`: Foreign key linked 1-to-1 to `users.id` (Unique, Cascading delete).
  - `village_id`: Foreign key linked to `villages.id`.
  - `full_name`: Citizen full name.
  - `age`: Citizen age (18+).
  - `occupation`: Normalized occupational string ('farmer', 'artisan', 'laborer', 'small_business', 'unemployed').
  - `income_range`: Annual income in INR.
  - `land_ownership`: Agricultural/residential land holding in acres.
- **Pydantic Schemas (`app/schemas/profile.py`)**:
  - `VillageResponse`, `VillageCreate`: Validation for geographic entities.
  - `ProfileCreate`, `ProfileUpdate`, `ProfileResponse`: Validation rules with non-negative constraints and lowercase normalization.
- **API Endpoints**:
  - `GET /api/v1/villages`: Returns list of villages with automatic seeding of 5 default villages if the database table is empty.
  - `POST /api/v1/villages`: Allows creating new administrative villages.
  - `GET /api/v1/profile`: Fetches the authenticated citizen's profile using JWT auth.
  - `PUT /api/v1/profile`: Upserts (creates or updates) the citizen's profile record.

### 3. Frontend Components & Implementation
- **Profile Setup View (`src/pages/Citizen/ProfileSetup.jsx`)**: Responsive onboarding form with full name, age, occupation dropdown, annual income input (INR), land ownership (acres), and dynamic village selector dropdown populated from `/api/v1/villages`.
- **Profile View (`src/pages/Citizen/ProfileView.jsx`)**: Displays citizen demographic and economic indicators, assigned village card with coordinates, and quick edit CTA.
- **AuthContext Integration (`src/context/AuthContext.jsx`)**: Automatically fetches citizen profile on login and provides `hasProfile` indicator and `updateProfile()` action.

---

## Prompt 4: Public API Scheme Ingestion Engine & Live Scheme Portal (Scheme Management)

### 1. Overview
Engineered an automated ingestion and normalization pipeline that interfaces with public government scheme schemas (`data.gov.in`, `myScheme` API Setu), normalizes raw/unstructured eligibility criteria into structured rule dictionaries (`eligibility_json`), stores them in local SQLite, and serves an interactive scheme portal.

### 2. Backend Components & Implementation
- **Scheme Model (`app/models/scheme.py`)**:
  - `id`: Auto-incrementing primary key.
  - `external_api_id`: Unique external scheme code (e.g. `GOI-SCH-001`).
  - `name`: Official title of scheme (e.g., *PM-KISAN*, *PMAY-G*, *PM-JAY*, *PM Vishwakarma*).
  - `category`: Category (Agriculture, Housing, Healthcare, Artisans & Skill, Financial Services, Social Welfare).
  - `department`: Nodal ministry/department.
  - `description`: Textual summary of scheme.
  - `eligibility_json`: JSON object containing structured rule parameters:
    ```json
    {
      "min_age": 18,
      "max_age": 75,
      "target_occupations": ["farmer"],
      "max_income": 300000,
      "min_land_acres": 0.1,
      "max_land_acres": 25.0,
      "gender": "all"
    }
    ```
  - `benefits`: Text detailing financial or in-kind subsidies.
  - `required_documents`: JSON array of required verification documents.
  - `source_url`: Official government portal URL.
  - `last_synced_at`: Timestamp of latest sync.
- **Ingestion Service (`app/services/scheme_ingestion.py`)**:
  - Async HTTP client via `httpx` to query configured `MYSCHEME_API_URL` or `data.gov.in`.
  - Fallback mechanism to `backend/data/seeds/schemes_seed.json` if external API is unreachable or offline.
  - Rule Extraction Engine: Heuristic and structured normalization to translate unstructured text into standard `eligibility_json` keys.
  - Idempotent upsert logic into SQLite.
- **API Endpoints (`app/api/v1/schemes.py`)**:
  - `POST /api/v1/schemes/sync`: Admin/system endpoint triggering data sync.
  - `GET /api/v1/schemes`: Paginated list endpoint supporting category filtering, multi-field text search, limit, and offset. Automatically triggers initial sync if 0 schemes exist.
  - `GET /api/v1/schemes/{scheme_id}`: Detail view returning full metadata, benefits, documents, and rules.
  - `GET /api/v1/schemes/meta/categories`: Returns distinct available categories.

### 3. Frontend Components & Implementation
- **Scheme Directory (`src/pages/Citizen/SchemeDirectory.jsx`)**:
  - Top search bar with instant debounce filtering across titles, departments, and benefits.
  - Category pill filter tabs with active states.
  - "Sync Latest Schemes" button with animated spinning state and completion feedback banner.
  - Responsive 3-column CSS grid.
- **Scheme Card (`src/components/schemes/SchemeCard.jsx`)**:
  - Category badges with distinct color palettes (Emerald for Agriculture, Amber for Housing, Rose for Healthcare, etc.).
  - Benefits snapshot card and target occupation tags.
- **Scheme Detail Modal (`src/components/schemes/SchemeDetailModal.jsx`)**:
  - Backdrop modal displaying full overview, structured eligibility parameters checklist (Age, Occupation, Income Cap, Land Holding), required application documents checklist, and official government portal link.

### 4. Verification & Testing
- Automated test script `backend/test_profile_schemes.py` executed:
  - `GET /api/v1/villages` -> 200 OK (verified 5 default villages).
  - `PUT /api/v1/profile` -> 200 OK (created profile for Ramesh Patil).
  - `GET /api/v1/profile` -> 200 OK (verified profile with linked village).
  - `POST /api/v1/schemes/sync` -> 200 OK (verified 8 official schemes synced).
  - `GET /api/v1/schemes?category=Agriculture&search_query=Kisan` -> 200 OK.
  - `GET /api/v1/schemes/{id}` -> 200 OK.
  - `GET /api/v1/schemes/meta/categories` -> 200 OK.
- Frontend production bundle build (`npm run build`) succeeded with 0 errors.
