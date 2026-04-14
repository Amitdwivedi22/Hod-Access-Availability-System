# HOD Access & Availability System

Full-stack starter project with:

- React + Vite frontend
- Tailwind CSS
- Node.js + Express.js backend
- MongoDB + Mongoose
- JWT authentication with role-based access control

## Project Structure

```text
.
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/
    │   └── routes/
    ├── .env.example
    └── package.json
```

## Run

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

## Authentication API

### Register

`POST /api/auth/register`

```json
{
  "name": "Dr. Meera Sharma",
  "email": "meera@university.edu",
  "password": "securePass123",
  "role": "hod"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "meera@university.edu",
  "password": "securePass123"
}
```

### Protected Routes

- `GET /api/auth/me`
- `GET /api/access/view` for `hod`, `faculty`, `student`
- `GET /api/access/limited` for `hod`, `faculty`
- `GET /api/access/full` for `hod`
- `GET /api/hod` for `hod`
- `POST /api/hod/status` for `hod`
- `GET /api/faculty` for `hod`, `faculty`
- `GET /api/student` for `student`
- `GET /api/status` for everyone

### HOD Availability Status

`POST /api/hod/status`

```json
{
  "status": "Available"
}
```

Allowed values:

- `Available`
- `Busy`
- `Not Available`
