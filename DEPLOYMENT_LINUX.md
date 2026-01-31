# Linux Deployment Guide

## Overview
This React frontend connects to a PHP backend API (`AST_timeonVDADall.php`) for real-time wallboard data.

## Step 1: Build the Frontend

```bash
npm run build
```

This creates static files in the `dist/` folder.

## Step 2: Deploy Files to Linux Server

### Option A: Using Apache/Nginx

1. **Copy the `dist/` folder contents to your web server:**
   ```bash
   # Example: Copy to Apache web root
   sudo cp -r dist/* /var/www/html/wallboard/
   
   # Or for Nginx
   sudo cp -r dist/* /usr/share/nginx/html/wallboard/
   ```

2. **Make sure your PHP backend is accessible:**
   - The PHP file should be at: `/var/www/html/vicidial/AST_timeonVDADall.php` (or your server path)
   - The frontend expects it at: `../vicidial/AST_timeonVDADall.php` (relative to `/wallboard/`)

### Option B: Using a Simple HTTP Server (for testing)

```bash
cd dist
python3 -m http.server 8000
# Or
npx serve -s . -l 8000
```

## Step 3: Configure API Endpoint

The frontend needs to know where your PHP backend is. You have two options:

### Option 1: Environment Variables (Recommended)

Create a `.env.production` file in the project root before building:

```bash
# .env.production
VITE_API_BASE_URL=http://your-server-ip/vicidial
VITE_API_ENDPOINT=AST_timeonVDADall.php
```

Then rebuild:
```bash
npm run build
```

### Option 2: Relative Path (if PHP is on same server)

If your PHP backend is on the same server, the default relative path should work:
- Frontend at: `/var/www/html/wallboard/`
- PHP at: `/var/www/html/vicidial/AST_timeonVDADall.php`
- Relative path: `../vicidial/AST_timeonVDADall.php` ✅

## Step 4: Configure Web Server

### Apache Configuration

Add to `/etc/apache2/sites-available/000-default.conf` or your virtual host:

```apache
<Directory /var/www/html/wallboard>
    Options -Indexes +FollowSymLinks
    AllowOverride All
    Require all granted
    
    # Handle React Router (SPA)
    RewriteEngine On
    RewriteBase /wallboard/
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /wallboard/index.html [L]
</Directory>
```

### Nginx Configuration

Add to your Nginx config:

```nginx
location /wallboard {
    alias /var/www/html/wallboard;
    try_files $uri $uri/ /wallboard/index.html;
    
    # CORS headers if needed
    add_header Access-Control-Allow-Origin *;
    add_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
    add_header Access-Control-Allow-Headers "Content-Type";
}
```

## Step 5: Enable PHP (if not already enabled)

Make sure PHP is installed and enabled:

```bash
# Ubuntu/Debian
sudo apt-get install php php-fpm
sudo systemctl enable php-fpm
sudo systemctl start php-fpm

# CentOS/RHEL
sudo yum install php php-fpm
sudo systemctl enable php-fpm
sudo systemctl start php-fpm
```

## Step 6: Test the Setup

1. **Test PHP backend directly:**
   ```bash
   curl -X POST http://your-server/vicidial/AST_timeonVDADall.php \
     -d "RTajax=1&DB=0&groups[]=ALL-ACTIVE"
   ```

2. **Test frontend:**
   - Open browser: `http://your-server/wallboard/`
   - Open browser console (F12) to check for API errors
   - The app should auto-refresh every 40 seconds

## Troubleshooting

### CORS Errors
If you see CORS errors, add to your PHP backend:
```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
```

### 404 Errors on API Calls
- Check the API endpoint path in browser console
- Verify PHP file exists and is accessible
- Check web server permissions

### Real-time Not Working
- Check browser console for errors
- Verify PHP backend is responding
- Check network tab to see API requests
- The frontend polls every 40 seconds (configurable in `src/pages/Index.tsx`)

## Quick Start Script

Save this as `deploy.sh`:

```bash
#!/bin/bash
echo "Building frontend..."
npm run build

echo "Copying files to web server..."
sudo cp -r dist/* /var/www/html/wallboard/

echo "Setting permissions..."
sudo chown -R www-data:www-data /var/www/html/wallboard/
sudo chmod -R 755 /var/www/html/wallboard/

echo "Deployment complete!"
echo "Access at: http://your-server/wallboard/"
```

Make it executable:
```bash
chmod +x deploy.sh
./deploy.sh
```

