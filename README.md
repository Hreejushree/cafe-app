# Cafe App

This is a Cafe Management System featuring a custom Django backend and a React frontend.

## Project Structure

- `myproject/`: Django backend application providing the API and handling database operations.
- `cafe-app/`: React frontend application for the user interface.
- `.venv/`: Python virtual environment for backend dependencies.

## Setup Instructions

### Backend (Django)

1. Navigate to the project root directory.
2. Activate the virtual environment:
   - Windows: `.\\.venv\\Scripts\\activate`
   - Mac/Linux: `source .venv/bin/activate`
3. Navigate to the backend directory: `cd myproject`
4. Install dependencies: `pip install -r requirements.txt` (if applicable)
5. Run migrations: `python manage.py migrate`
6. Start the server: `python manage.py runserver`

### Frontend (React)

1. Navigate to the frontend directory: `cd cafe-app`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

## Features

- Menu browsing and ordering
- Dynamic and visually appealing user interface
- User authentication
