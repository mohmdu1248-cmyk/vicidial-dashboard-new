#!/bin/bash

# Linux Deployment Script for Real-Time Wallboard
# This script builds the frontend and prepares it for deployment

echo "========================================="
echo "Real-Time Wallboard - Linux Deployment"
echo "========================================="
echo ""

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "⚠️  .env.production not found!"
    echo "Creating from example..."
    cp .env.production.example .env.production
    echo "✅ Created .env.production"
    echo "📝 Please edit .env.production with your API endpoint before building"
    echo ""
    read -p "Press Enter to continue after editing .env.production, or Ctrl+C to cancel..."
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Build the frontend
echo "🔨 Building frontend..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo ""
echo "✅ Build complete! Files are in the 'dist' folder"
echo ""
echo "========================================="
echo "Next Steps:"
echo "========================================="
echo ""
echo "1. Copy dist/ contents to your web server:"
echo "   sudo cp -r dist/* /var/www/html/wallboard/"
echo ""
echo "2. Set proper permissions:"
echo "   sudo chown -R www-data:www-data /var/www/html/wallboard/"
echo "   sudo chmod -R 755 /var/www/html/wallboard/"
echo ""
echo "3. Make sure your PHP backend is accessible at:"
echo "   /var/www/html/vicidial/AST_timeonVDADall.php"
echo ""
echo "4. Access your wallboard at:"
echo "   http://your-server/wallboard/"
echo ""
echo "For detailed instructions, see DEPLOYMENT_LINUX.md"
echo ""

