# TeamCollab

TeamCollab is a real-time collaborative project management tool designed to help teams organize tasks, communicate effectively, and track progress.

## Tech Stack

### Frontend
- **Framework**: Next.js (React)
- **Styling**: TailwindCSS
- **Real-time**: Socket.io-client
- **State Management**: React Context / Hooks

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (via Sequelize ORM)
- **Real-time**: Socket.io
- **Authentication**: JWT (JSON Web Tokens)

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [PostgreSQL](https://www.postgresql.org/) installed and running

## Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd TeamCollab
```

### 2. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASS=your_database_password
DB_HOST=localhost
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:4000
```
*Note: Ensure you have created the PostgreSQL database specified in `DB_NAME`.*

Start the backend server:
```bash
npm run dev
```
The backend will run on `http://localhost:5000`.

### 3. Frontend Setup

Navigate to the frontend directory:
```bash
cd ../frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
The frontend will run on `http://localhost:4000`.

## Usage

1.  Ensure both backend and frontend servers are running.
2.  Open your browser and navigate to `http://localhost:4000`.
3.  Register a new account or log in to start creating projects and tasks.

## License

ISC
