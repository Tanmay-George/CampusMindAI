# CampusMind AI

Autonomous Campus Energy Anomaly Investigation
and Maintenance Platform.

## Team

- Member 1: AI/ML Engineer
- Member 2: Backend and AI Agent Engineer
- Member 3: Frontend and Cloud Engineer

## Technology

- Python
- FastAPI
- PostgreSQL
- Scikit-learn
- React
- Infriqa

# Day 1 – Development Environment Setup

**Date:** 6 December 2026
**Project:** CampusMind AI – Campus Operations and Energy Management Platform
**Role:** Backend & AI Agent Engineer (Member 2)

## 1. Objective

The primary objective of Day 1 was to prepare the backend development environment for CampusMind AI. This involved installing the necessary software, configuring Python development tools, preparing the project directory and setting up the initial FastAPI application.

## 2. Software and Tools Setup

The following development tools were installed and configured:

- **Python 3.12:** Selected as the primary programming language for backend development and AI integration.
- **Visual Studio Code:** Configured as the primary code editor.
- **Python Extension and Pylance:** Installed for Python development support, debugging and code suggestions.
- **Git:** Installed for version control and tracking project changes.
- **GitHub:** Prepared as the team's remote code repository.
- **PostgreSQL:** Installed as the relational database management system.
- **pgAdmin 4:** Used to manage and interact with the PostgreSQL database.

## 3. Python Environment Configuration

A separate Python virtual environment was created for the backend project.

The following commands were used:

```bash
python -m venv venv
```

Virtual environment activation on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

The required backend dependencies were installed, including:

- FastAPI
- Uvicorn
- SQLAlchemy
- Psycopg
- Alembic
- Pydantic
- Pydantic Settings
- Pandas
- NumPy
- Scikit-learn
- Python-dotenv
- HTTPX
- Pytest

The installed dependencies were recorded in `requirements.txt`.

## 4. Project Directory Structure

The initial project directory was organized as follows:

```text
CampusMindAI/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   │
│   │   ├── api/
│   │   ├── agents/
│   │   └── services/
│   │
│   ├── tests/
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

The structure separates API endpoints, database operations, AI agent functionality and application services to support modular backend development.

## 5. Initial FastAPI Application

A basic FastAPI application was created in `backend/app/main.py`.

The initial application included:

- A root endpoint (`GET /`) to verify that the application was running.
- A health-check endpoint (`GET /api/health`) to check backend availability.
- Application metadata, including the project name, description and version.

The backend development server was started using:

```bash
uvicorn app.main:app --reload
```

The application was tested through the browser and FastAPI's interactive documentation.

Local development URLs:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/api/health`
- `http://127.0.0.1:8000/docs`

## 6. Database Preparation

PostgreSQL was installed and pgAdmin 4 was configured for database management.

A project database named `campusmind` was created in PostgreSQL.

The database was prepared for storing:

- Campus building information.
- Historical energy readings.
- ML predictions.
- Energy anomalies.
- AI investigation reports.
- Maintenance tickets.

Actual database connection configuration and table creation are scheduled for Day 2.

## 7. Version Control Preparation

Git was installed and configured with the developer's GitHub identity.

The project was prepared for version control, with a `.gitignore` file configured to exclude unnecessary and sensitive files, including:

- Python virtual environment (`venv/`).
- Python cache files.
- Environment variables (`.env`).
- Pytest cache files.

## 8. Day 1 Outcome

The initial backend development environment and project foundation were prepared.

The following milestones were addressed:

1. Installed and configured Python.
2. Installed Visual Studio Code and Python development extensions.
3. Installed and configured Git.
4. Created a GitHub account and prepared version control.
5. Installed PostgreSQL and pgAdmin 4.
6. Created the CampusMind AI project directory.
7. Created and activated a Python virtual environment.
8. Installed the required backend dependencies.
9. Prepared the modular backend directory structure.
10. Created and tested the initial FastAPI application.

## 9. Next Steps – Day 2

The next development phase focuses on connecting PostgreSQL with FastAPI and implementing the first database-backed APIs.

Planned tasks:

1. Configure `.env` and database connection.
2. Create SQLAlchemy database models.
3. Create PostgreSQL database tables.
4. Insert five sample campus buildings.
5. Implement `GET /api/buildings/`.
6. Implement `POST /api/buildings/`.
7. Verify database persistence.
8. Implement CSV energy data upload.
9. Implement the energy history API.
10. Share working API endpoints and documentation with Member 3.

**Day 1 Conclusion:** The initial development environment and backend foundation were prepared, establishing the groundwork for database integration and backend feature development on Day 2.
