# 🏪 DukaanSaathi AI

### Your Smart AI-Powered Business Assistant for Local Shopkeepers

DukaanSaathi AI is a digital business assistant designed to help small shopkeepers manage daily credit transactions (Udhaar), customer records, and business activities through an easy-to-use dashboard and multilingual voice assistant.

Our goal is to make digital bookkeeping simpler and more accessible for local businesses.

## ✨ Key Features

- **Digital Udhaar Management:** Record and manage customer credit transactions.
- **Multilingual Voice Assistant:** Interact using Hindi, Telugu, and English.
- **Customer Tracking:** Maintain customer transaction records.
- **Business Dashboard:** View total outstanding credit, transaction count, and customer statistics.
- **MongoDB Integration:** Store transaction data persistently.
- **Docker Support:** Run the frontend and backend using Docker Compose.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Voice Assistant | Web Speech API |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
dukaansaathi-ai/
│
├── backend/
│   ├── Dockerfile
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── Dockerfile
│   ├── src/
│   ├── public/
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Docker Desktop
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/pragathi-04/dukaansaathi-ai.git
cd dukaansaathi-ai
```

### 2. Configure environment variables

Create a `.env` file inside the `backend` folder.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your MongoDB Atlas connection string.

Never upload your `.env` file or database credentials to GitHub.

### 3. Run using Docker Compose

From the project root, execute:

```bash
docker compose up --build
```

### 4. Access the application

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

To stop the containers:

```bash
docker compose down
```

## 🔌 Backend API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/api/health` | Health check |
| POST | `/api/transactions` | Create a transaction |
| GET | `/api/transactions` | Retrieve transactions |

Example transaction request:

```json
{
  "customerName": "Ravi",
  "amount": 500
}
```

## 🎯 Project Objective

DukaanSaathi AI aims to simplify digital bookkeeping for local shopkeepers by combining accessible technology, multilingual voice interaction, and centralized transaction management.
<img width="1127" height="762" alt="image" src="https://github.com/user-attachments/assets/a80ac8fe-08a9-463f-808e-0a01e271ab35" />

---

## 🏗️ System Architecture

The following diagram illustrates the architecture of DukaanSaathi AI.

![DukaanSaathi AI Architecture](DukaanSaathi%20AI%20Architecture%20Infographic.png)

## 👩‍💻 Developer

**Pragathi Gubba**

GitHub: [@pragathi-04](https://github.com/pragathi-04)
