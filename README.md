# Scalable Web Frontend

A responsive React application with authentication and task management.

## Features

- User registration and login
- Protected dashboard
- User profile display
- CRUD operations on tasks
- Search and filter tasks
- Responsive design with TailwindCSS

## Getting Started

1. Install dependencies: `npm install`
2. Start the development server: `npm start`
3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Backend

This frontend expects a backend API running on `http://localhost:5000` with the following endpoints:

- POST /api/auth/register
- POST /api/auth/login
- GET /api/profile
- GET /api/tasks
- POST /api/tasks
- PUT /api/tasks/:id
- DELETE /api/tasks/:id

## Technologies Used

- React
- TypeScript
- TailwindCSS
- Axios
- React Router
