# Developer Assessment and Coding Platform (DACP)

A full-stack web application designed to help developers practice coding challenges, participate in programming contests, evaluate their technical skills, and track their problem-solving progress.

DACP provides a competitive programming environment with challenge management, developer profiles, rankings, and an integrated code editor.

**Backend Repository:** [DACP - Backend](https://github.com/MMunim90/DACP-Backend)

**Tagline:** Code. Compete. Evaluate. Excel.

## 🚀 Tech Stack

### Frontend
- React 19
- JavaScript (ES6+)
- HTML5 & CSS3
- Tailwind CSS 4
- DaisyUI
- React Router
- Lucide React
- CodeMirror (Syntax Highlighting)
- SweetAlert2

### Backend
- Python
- FastAPI
- Pydantic
- SQLAlchemy
- RESTful API

### Database
- Supabase
- PostgreSQL

### Tools
- Git & GitHub
- VS Code
- Postman
- npm

## ✨ Features

### 🔐 Authentication & User Management
- User registration and login
- JWT-based authentication
- Role-based authorization (Admin and Developer)
- Developer profile management
- Personal information updates
- Password management
- Account management and security

### 💻 Coding Challenges
- Browse and explore coding challenges
- Challenge difficulty levels:
  - Beginner
  - Intermediate
  - Advanced
  - Expert
- Rating-based problem classification
- Search and filter challenges
- Sort challenges by rating, difficulty, and other criteria
- Challenge details page with problem descriptions and related topics
- Integrated code editor with syntax highlighting
- Multiple programming language templates
- Code reset and copy functionality

### 🏆 Programming Contests
- Browse available programming contests
- Upcoming, running, and past contest categories
- Contest registration
- Registered contest management
- Contest information and details

### 📊 Developer Dashboard & Analytics
- Developer profile overview
- Current rating and maximum rating
- Developer ranking titles
- Problem-solving statistics
- Contest participation statistics
- Personal progress monitoring

### 🥇 Leaderboard & Ranking
- Developer leaderboard
- Rating-based ranking
- Maximum rating comparison
- Public developer profiles
- Developer performance overview

### 🛠️ Admin Dashboard
- Create, update, and delete coding challenges
- Manage challenge difficulty and topics
- Platform statistics management
- Administrative access control

### ⚙️ Backend & Database
- RESTful API development with FastAPI
- PostgreSQL database integration using Supabase
- Database management using SQLAlchemy ORM
- Request validation using Pydantic
- JWT authentication and authorization
- Frontend and backend separation

## 🏗️ Application Architecture

```text
                DACP Frontend
                 React + Vite
                     |
                     |
              HTTP Requests
                REST API
                     |
                     v
                FastAPI
                 Backend
                     |
                     |
                SQLAlchemy
                     |
                     v
             Supabase PostgreSQL
                     |
          -------------------------
          |           |           |
       Users      Challenges   Contests
          |           |           |
       Profiles   Submissions  Registrations
          |
      Leaderboard
          |
     Progress & Stats
```

## 📁 Project Structure

```text
Developer-Assessment-and-Coding-Platform/
│
├── DACP---Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── DACP---Backend/
│   ├── router/
│   ├── .env
│   ├── .gitignore
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   └── requirements.txt
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Python 3.10+
- Git
- A Supabase account

### 1. Clone the Repository

```bash
git clone <your-dacp-repository-url>
cd Developer-Assessment-and-Coding-Platform
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd DACP---Backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux/macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and configure your database connection:

```env
DATABASE_URL=your_supabase_postgresql_connection_string
```

Start the FastAPI development server:

```bash
uvicorn main:app --reload
```

Backend server:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Set Up the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd DACP---Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🗄️ Database Setup

DACP uses Supabase PostgreSQL as its database.

1. Create a project at [Supabase](https://supabase.com/).
2. Configure the PostgreSQL database.
3. Copy your database connection string.
4. Add the connection string to the backend `.env` file.
5. Create the required database tables and relationships.
6. Configure database constraints where necessary.
7. Keep database credentials and secret keys private.

## 🔐 Environment Variables

Never commit secret keys, passwords, or database credentials to GitHub.

**Backend `.env`:**

```env
DATABASE_URL=your_supabase_postgresql_connection_string
```

**Frontend `.env`:**

```env
VITE_API_URL=http://127.0.0.1:8000
```

Recommended `.gitignore` entries:

```gitignore
.env
venv/
__pycache__/
*.pyc
node_modules/
dist/
```

## 📖 API Documentation

FastAPI automatically generates interactive API documentation.

- **Swagger UI:** `/docs`
- **ReDoc:** `/redoc`

These interfaces allow developers to explore and test available API endpoints.

## 🛠️ Development Workflow

1. Design and develop the frontend using React and Tailwind CSS.
2. Build RESTful APIs using FastAPI.
3. Configure Supabase PostgreSQL integration.
4. Implement authentication and role-based access control.
5. Develop coding challenge and contest management features.
6. Connect frontend components with backend APIs.
7. Implement developer profiles, leaderboard, and progress tracking.
8. Develop code execution and submission evaluation functionality.
9. Test API endpoints, database operations, and frontend workflows.

## 🚧 Project Status

**Currently under active development.**

Core application features include authentication, developer profiles, challenge management, contest management, and leaderboard functionality.

The code execution engine, automated test-case evaluation, and complete submission workflow are planned for future development.

Additional features and improvements will be introduced as development progresses.

## 👨‍💻 Author

**MD. Shahan Al Munim**

- GitHub: [@MMunim90](https://github.com/MMunim90)
- LinkedIn: [MD. Shahan Al Munim](https://www.linkedin.com/in/m-munim)

## 📄 License

This project is intended to be distributed under the MIT License. See the [LICENSE](LICENSE) file when added to the repository.