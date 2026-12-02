# LostLink – Lost and Found Management System

LostLink is a full-stack web application designed to help students report, browse, and claim lost and found items in a campus environment. It provides a centralized platform for managing item reports and claims with an admin verification system.

## 🌐 Live Demo

**[Visit LostLink – Live Website](https://lost-link-lyart.vercel.app/)**

## Features

- **User Authentication** – User registration and login.
- **Report Items** – Report lost or found items with relevant details.
- **Browse Items** – View reported lost and found items.
- **Claim Management** – Submit claims for found items.
- **Admin Dashboard** – Manage item reports, claims, and registered users.
- **Claim Approval** – Admins can approve or reject claim requests.
- **Private Verification Details** – Additional details help verify ownership.
- **Status Management** – Track item and claim statuses.

## Technologies Used

### Frontend
- React.js
- JavaScript
- CSS
- Vite

### Backend
- Node.js
- Express.js

### Database
- MySQL

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- Railway – Cloud database hosting

## Project Structure

```text
LostLink/
├── frontend/
│   ├── src/
│   └── ...
├── backend/
│   ├── routes/
│   ├── config/
│   ├── ...
│   └── server.js
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/jafrinjeniferk/LostLink.git
cd LostLink
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Configure your database connection settings in the `.env` file and ensure the required MySQL database and tables are available.

Start the backend server:

```bash
npm start
```

### 3. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## Database

LostLink uses MySQL to store and manage application data.

The database contains the following main tables:

- **users** – Stores registered user information.
- **items** – Stores lost and found item reports.
- **claims** – Stores claim requests submitted by users.

## Deployment

The application is deployed using the following services:

- **Frontend:** [Vercel](https://lost-link-lyart.vercel.app/)
- **Backend:** [Render](https://lostlink-backend-zltr.onrender.com)
- **Database:** Railway MySQL

## GitHub Repository

[View LostLink Source Code](https://github.com/jafrinjeniferk/LostLink)

---

Developed as a Full Stack Web Development Project.
