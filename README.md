# Task Manager App

A real-time task management web app built with **React**, **Supabase**, and **Tailwind CSS**. Users can sign up, log in, and manage tasks with real-time updates across multiple windows or devices.

---

## Features

- User authentication with email/password using Supabase Auth
- Add, edit, and delete tasks
- Real-time task updates across multiple sessions
- Clean, responsive UI using Tailwind CSS
- Prevents duplicate tasks in real-time state updates

---

## Tech Stack

- **Frontend:** React, TypeScript  
- **Backend & Database:** Supabase (PostgreSQL + Realtime)  
- **Styling:** Tailwind CSS  

---

## Getting Started

### Prerequisites

- Node.js ≥ 18  
- NPM or Yarn  
- Supabase account  

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd <repository-folder>


npm install


Create a .env.example file in the project root:

VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key