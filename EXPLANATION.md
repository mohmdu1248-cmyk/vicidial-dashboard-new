# Why No PHP File After Build?

## Understanding the Architecture

This project has **TWO separate parts**:

### 1. Frontend (React App) - Created by `npm run build`
- **Location**: `dist/` folder
- **Files**: HTML, CSS, JavaScript
- **Purpose**: User interface that displays the wallboard
- **What it does**: Makes HTTP requests to the PHP backend

### 2. Backend (PHP API) - Must exist separately
- **File**: `AST_timeonVDADall.php`
- **Location**: Should be on your server (e.g., `/var/www/html/vicidial/`)
- **Purpose**: Provides real-time data from your database
- **What it does**: Receives requests from React app and returns data

## How They Work Together

```
Browser → React App (dist/index.html) 
         → HTTP Request → PHP Backend (AST_timeonVDADall.php)
         → Database Query → Returns Data → React App Displays It
```

## What `npm run build` Creates

After running `npm run build`, you get:
```
dist/
  ├── index.html          (Main HTML file)
  ├── assets/
  │   ├── index-xxx.js    (JavaScript code)
  │   └── index-xxx.css   (Styles)
  ├── favicon.ico
  └── robots.txt
```

**NO PHP files are created** because:
- React/JavaScript runs in the browser (client-side)
- PHP runs on the server (server-side)
- They communicate via HTTP requests

## Where to Get the PHP File

The PHP file (`AST_timeonVDADall.php`) should come from:

1. **Your existing VICIDIAL installation** (if you have one)
   - Usually located at: `/srv/www/htdocs/vicidial/AST_timeonVDADall.php`
   - Or: `/var/www/html/vicidial/AST_timeonVDADall.php`

2. **Your server administrator** (if you don't have access)

3. **VICIDIAL source code** (if you need to install it)
   - Download from: http://vicidial.org/

## Deployment Structure

On your Linux server, the structure should be:

```
/var/www/html/
├── wallboard/              ← React app (from dist/ folder)
│   ├── index.html
│   ├── assets/
│   └── ...
└── vicidial/               ← PHP backend (must exist separately)
    └── AST_timeonVDADall.php
```

## If You Don't Have the PHP File

If you don't have `AST_timeonVDADall.php`, you have two options:

### Option 1: Use an Existing PHP Backend
- Point the React app to your existing PHP API endpoint
- Update `src/config/api.ts` or create `.env.production` with your endpoint

### Option 2: Create a Simple PHP Proxy (for testing)
- Create a simple PHP file that connects to your database
- Or use a different backend (Node.js, Python, etc.)

## Summary

✅ **`npm run build`** = Creates frontend only (HTML/CSS/JS)
❌ **`npm run build`** ≠ Creates PHP files

The PHP file must exist separately on your server!

