# URL Shortener

A simple local URL shortener service with SQLite database storage.

## Setup

1. Install dependencies:
```bash
npm install
```

## Running the Service

Start the server:
```bash
npm start
```

The service will run at `http://localhost:3000`

## Usage

1. Open your browser and go to `http://localhost:3000`
2. Enter a URL you want to shorten
3. Click "Shorten URL"
4. Copy the shortened URL and use it - it will redirect to your original URL

## How It Works

- Backend: Node.js with Express
- Database: SQLite (stores URLs in `urls.db` file)
- Frontend: Simple HTML/CSS/JavaScript UI
- Short codes are 6-character random strings