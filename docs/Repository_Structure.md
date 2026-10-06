Repository Structure - GramVikas
1. Root Structure
The repository is organized as a monorepo containing the frontend, backend, and documentation. Since Docker is explicitly excluded, setup scripts are provided for local execution.

Plaintext
gramvikas/
├── backend/                  # FastAPI Python backend
├── frontend/                 # React.js SPA (Vite)
├── docs/                     # Project documentation (Markdown files)
├── scripts/                  # OS-specific setup and run scripts
├── .gitignore
└── README.md
2. Backend Directory (/backend)
Plaintext
backend/
├── app/
│   ├── api/                  # FastAPI router endpoints (controllers)
│   │   ├── v1/
│   │   │   ├── auth.py
│   │   │   ├── schemes.py
│   │   │   ├── ai.py
│   │   │   ├── documents.py
│   │   │   └── grievances.py
│   ├── core/                 # App config, security, JWT logic
│   │   ├── config.py
│   │   └── security.py
│   ├── db/                   # Database setup and sessions
│   │   └── session.py
│   ├── models/               # SQLAlchemy ORM models
│   ├── schemas/              # Pydantic models (Data validation)
│   ├── services/             # Business logic & integrations
│   │   ├── ai_service.py     # Groq API and RAG logic
│   │   ├── crypto_service.py # Document encryption logic
│   │   └── matching.py       # Rule-based scheme recommendation logic
│   └── main.py               # FastAPI application entry point
├── data/
│   ├── gramvikas.db          # Local SQLite database file
│   └── vector_store/         # Local ChromaDB/FAISS index files
├── uploads/                  # Encrypted local document storage
├── alembic/                  # Database migration scripts
├── alembic.ini               # Alembic configuration
├── requirements.txt          # Python dependencies
└── .env.example              # Example environment variables (Groq API key, etc.)
3. Frontend Directory (/frontend)
Plaintext
frontend/
├── src/
│   ├── assets/               # Images, icons, static files
│   ├── components/           # Reusable UI components
│   │   ├── layout/           # Sidebar, Navbar
│   │   ├── map/              # Leaflet GIS components
│   │   ├── chat/             # GramAI chat interface
│   │   └── ui/               # Buttons, Modals, Cards (Tailwind)
│   ├── context/              # React Context (AuthContext, ThemeContext)
│   ├── hooks/                # Custom React hooks (useFetch, useAuth)
│   ├── pages/                # Route-level components
│   │   ├── Citizen/          # Citizen-specific pages
│   │   ├── Panchayat/        # Official-specific dashboard pages
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── services/             # Axios API client functions
│   │   └── api.js
│   ├── App.jsx               # Main application component / Router setup
│   └── main.jsx              # React DOM entry point
├── public/                   # Public static assets
├── index.html                # Vite HTML entry point
├── tailwind.config.js        # Tailwind CSS configuration
├── vite.config.js            # Vite bundler configuration
└── package.json              # Node.js dependencies
4. Scripts & Documentation Directory
Plaintext
scripts/
├── setup.sh                  # Linux/macOS venv creation and npm install script
├── setup.bat                 # Windows venv creation and npm install script
├── run.sh                    # Script to start FastAPI and Vite concurrently
└── run.bat                   # Windows concurrent run script

docs/
├── SRS.md
├── ADR.md
├── Domain_Model.md
├── Database_Schema.md
├── API_Design.md
├── Workflow_Diagrams.md
├── SDD.md
├── Repository_Structure.md
└── Prompts.md                # Agent implementation prompt breakdown