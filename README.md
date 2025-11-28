# TeamCollab 🚀

TeamCollab is a modern, real-time project collaboration platform designed to streamline teamwork. It combines powerful task management with real-time communication, making it easy for teams to plan, execute, and track projects efficiently.

## ✨ Key Features

### 📋 Project & Task Management
*   **Kanban Boards**: Visualize your workflow with drag-and-drop task boards (To Do, In Progress, Done).
*   **Project Dashboard**: Get a high-level view of all your owned and shared projects.
*   **Explore Projects**: Discover public projects and request to join teams.
*   **Task Details**: Set priorities, assign team members, and track status.

### ⚡ Real-Time Collaboration
*   **Live Updates**: See changes instantly as they happen (task moves, edits, new comments) without refreshing.
*   **Team Chat**: Integrated real-time chat for every project team.
*   **Notifications**: Visual indicators for unread messages and updates.

### 🚀 Productivity Suite
*   **Task Comments**: Discuss specific tasks directly on the card to keep context.
*   **File Attachments**: Upload and share documents, images, and assets within tasks.
*   **Deadlines**: Set due dates for tasks to keep your team on track.
*   **Dark Mode**: A sleek, premium dark interface designed for focus.

### 👥 Team Management
*   **Join Requests**: Users can request to join projects, and owners can accept/reject requests.
*   **Share Projects**: Easily copy and share project links to invite members.
*   **Member Roles**: Clear distinction between Project Owners and Members.

## 🛠️ Tech Stack

### Frontend
*   **Framework**: [Next.js 14](https://nextjs.org/) (React)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Animations**: [Framer Motion](https://www.framer.com/motion/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Real-time**: Socket.io-client
*   **Drag & Drop**: @hello-pangea/dnd

### Backend
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: PostgreSQL / SQLite (via Sequelize ORM)
*   **Real-time**: Socket.io
*   **Authentication**: JWT (JSON Web Tokens)
*   **File Handling**: Multer

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [PostgreSQL](https://www.postgresql.org/) (optional, defaults to SQLite for dev)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd TeamCollab
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
# Database Config (Update if using Postgres, otherwise Sequelize uses SQLite by default)
DB_NAME=teamcollab
DB_USER=postgres
DB_PASS=password
DB_HOST=localhost
JWT_SECRET=your_super_secret_key_change_this
CLIENT_URL=http://localhost:4000
```

Start the backend server:
```bash
npm run dev
```
The server will run on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The application will be available at `http://localhost:4000`.

## 📖 Usage Guide

1.  **Sign Up/Login**: Create an account to get started.
2.  **Create a Project**: Go to the dashboard and click "New Project".
3.  **Invite Team**: Open your project, click "Share", and send the link to your team.
4.  **Manage Tasks**:
    *   Click "+" to add a task.
    *   Drag and drop tasks between columns.
    *   Click a task to add **Comments**, **Attachments**, or set a **Due Date**.
5.  **Chat**: Use the "Team" tab in the sidebar to chat with your project members in real-time.

## 📄 License

This project is licensed under the ISC License.
