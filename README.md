# TeamFlow — Collaborative Workspace & Project Management Platform

**TeamFlow** is a full-stack collaborative workspace designed to help teams organize projects, manage tasks, coordinate team members, and communicate in real time through a unified platform.

Built with React, Node.js, Express, MongoDB, and Socket.IO, TeamFlow combines project management functionality with secure authentication, persistent data storage, and real-time messaging.

<p align="center">
  <a href="https://teamflow-two-zeta.vercel.app/"><strong>Live Application</strong></a> ·
  <a href="https://github.com/vijayashreerajkumar11-dot/TeamFlow"><strong>Source Code</strong></a>
</p>

---

## Overview

TeamFlow provides a centralized environment for managing collaborative work. Users can access their workspace, organize projects and tasks, manage team information, and communicate with other registered users.

The application uses a React-based frontend and a Node.js/Express backend, with MongoDB handling persistent data storage. Socket.IO enables real-time communication between connected users.

## Key Features

### Authentication & User Management
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected backend routes.
- User profile information and role support.

### Project & Task Management
- Create and manage projects.
- Organize and update tasks.
- Manage team member information.
- Search and filter tasks.
- Track due dates and project progress.
- Persistent workspace data stored in MongoDB.

### Real-Time Communication
- View registered users.
- Start conversations with other users.
- Send and receive messages.
- Real-time message delivery using Socket.IO.
- Private user communication rooms.
- JWT-authenticated socket connections.

### Dashboard & User Experience
- Dashboard with project and task insights.
- Analytics and visual summaries.
- Calendar view.
- Responsive application layout.
- Theme preference support.
- Interactive navigation and workspace views.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Real-Time Communication | Socket.IO, socket.io-client |
| API Communication | Fetch API |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

## Application Architecture

```text
                 TEAMFLOW
                    |
          +---------+---------+
          |                   |
      Frontend             Backend
    React + Vite       Node.js + Express
          |                   |
          |              REST API
          |                   |
          +-------------------+
                    |
                 MongoDB
                    |
             Persistent Data

          Real-Time Communication
                    |
              Socket.IO
                    |
           Authenticated Users
```

## Live Deployment

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | https://teamflow-two-zeta.vercel.app/ |
| Backend | Render | https://teamflow-9o6j.onrender.com |
| Source Code | GitHub | https://github.com/vijayashreerajkumar11-dot/TeamFlow |

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vijayashreerajkumar11-dot/TeamFlow.git
cd TeamFlow
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration. Never commit your `.env` file.

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Set Up the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will run at:

`http://localhost:5173`

**Local API configuration:** The current frontend source is configured to use the deployed Render backend. To use a locally running backend instead, configure the frontend API and Socket.IO URLs to `http://localhost:5000`.

## API Overview

The backend exposes REST API endpoints for authentication, workspace management, and messaging.

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |
| GET | `/api/auth/profile` | Retrieve authenticated user information | Protected |

### Workspace

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/workspace` | Retrieve workspace data | Protected |
| PUT | `/api/workspace` | Create or update workspace data | Protected |

### Messaging

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/messages/users` | Retrieve registered users | Protected |
| GET | `/api/messages/:userId` | Retrieve a conversation | Protected |
| POST | `/api/messages/:userId` | Send a message | Protected |

Protected endpoints require a valid JWT access token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Real-Time Messaging

TeamFlow uses Socket.IO to support real-time messaging.

The communication flow includes:

1. A user authenticates through the application.
2. The frontend connects to the Socket.IO server using the JWT token.
3. The backend verifies the token.
4. The authenticated user joins a private communication room.
5. Messages are stored in MongoDB and delivered to the recipient through Socket.IO.

This approach supports authenticated, user-specific communication.

## Project Structure

```text
TeamFlow/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Workspace.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── workspaceRoutes.js
│   │   └── messageRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── .gitignore
```

## Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private API routes.
- Socket.IO connections require valid authentication tokens.
- Sensitive configuration is stored in environment variables.
- Environment files and dependency directories are excluded from version control.

## Deployment

The application is deployed using separate frontend and backend hosting services.

- **Vercel:** Hosts the React frontend.
- **Render:** Hosts the Express backend.
- **MongoDB:** Provides persistent database storage.

The frontend communicates with the deployed backend through HTTP API requests and Socket.IO connections.

## Future Enhancements

Potential areas for further development include:

- Advanced role-based access control.
- Project-level permissions.
- File attachments and document sharing.
- Task assignment notifications.
- Improved analytics and reporting.
- Enhanced mobile responsiveness.

## Author

**Vijayashree R.**

Second-Year Artificial Intelligence and Machine Learning Engineering Student

SRM University

## License

This project is available for educational and portfolio purposes. A formal open-source license can be added to the repository if distribution terms are defined.
