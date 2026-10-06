Workflow Diagrams - GramVikasNote: The following workflows use Mermaid JS syntax. These will render natively in GitHub, GitLab, and compatible Markdown viewers.1. Scheme Ingestion & Rule-Based Recommendation WorkflowThis diagram illustrates how schemes are fetched from external public APIs and how the deterministic rule-based engine matches them to a citizen's profile.Code snippetsequenceDiagram
    participant C as Citizen (React UI)
    participant API as FastAPI Backend
    participant Gov as Public API (myScheme)
    participant DB as SQLite DB
    participant Engine as Rule-Based Engine

    Note over API,Gov: Scheduled or Admin Triggered
    API->>Gov: Fetch Latest Schemes
    Gov-->>API: JSON Scheme List
    API->>DB: Update Local Scheme Cache

    Note over C,Engine: Citizen Requests Recommendations
    C->>API: GET /api/v1/schemes/recommendations
    API->>DB: Fetch Citizen Profile (Income, Occupation, Land)
    DB-->>API: Profile Data
    API->>DB: Fetch All Schemes (eligibility_json)
    DB-->>API: Scheme List
    API->>Engine: Evaluate Profile vs Eligibility Rules
    Engine-->>API: Ranked Matches (High/Medium/Low)
    API-->>C: JSON Response (Recommended Schemes)
2. GramAI (RAG Architecture) WorkflowThis diagram demonstrates the Retrieval-Augmented Generation (RAG) implementation using local embeddings and the Groq LLM.   Code snippetsequenceDiagram
    participant User as Citizen
    participant FastAPI as API Layer
    participant Embed as Local MiniLM Model
    participant VectorDB as Vector Index (Chroma/FAISS)
    participant Groq as Groq LLM API

    User->>FastAPI: Ask: "Eligibility for PM Kisan?"
    FastAPI->>Embed: Generate vector for query
    Embed-->>FastAPI: Query Embedding [0.02, 0.14, ...]
    FastAPI->>VectorDB: Semantic Search (Top-K)
    VectorDB-->>FastAPI: Relevant Scheme Documents (Context)
    
    FastAPI->>Groq: Prompt: Context + User Query
    Note right of Groq: Ensure groundedness<br/>using only provided context
    Groq-->>FastAPI: Generated Answer
    
    FastAPI-->>User: Response + Source Citations
3. Secure Local Document ManagementThis diagram illustrates the process for uploading sensitive citizen documents (e.g., Aadhaar, Land Records) securely without relying on cloud storage.   Code snippetsequenceDiagram
    participant C as Citizen
    participant API as FastAPI Backend
    participant Crypto as Encryption Module (Fernet)
    participant FS as Local File System
    participant DB as SQLite DB

    C->>API: POST /upload (File: aadhaar.pdf)
    API->>API: Validate file type & size
    API->>Crypto: Generate Hashed Filename (SHA-256)
    API->>Crypto: Encrypt File Stream (Symmetric Key)
    Crypto-->>API: Encrypted Binary Data
    API->>FS: Write /uploads/hashed_name.enc
    FS-->>API: Write Success
    API->>DB: Insert Document Record (Application ID, Path, Hash)
    API-->>C: Success (Document Uploaded)
4. Grievance Redressal LifecycleThis diagram outlines the interaction between the Citizen and the Panchayat Official for resolving grievances.   Code snippetstateDiagram-v2
    [*] --> Submitted: Citizen Creates Grievance
    Submitted --> InProgress: Official Begins Review
    InProgress --> Resolved: Official Records Resolution Notes
    Resolved --> [*]
    
    state Submitted {
        direction LR
        Alert -> Official_Dashboard
    }
    state Resolved {
        direction LR
        Alert -> Citizen_MyAlerts
    }