Email: admin@khanacademy.edu.bd
Password: Admin@KhanAcademy2026!
env

# ========================================================
# KhanAcademy Backend Environment Configuration
# ========================================================

# Application
NODE_ENV=development
PORT=5000
API_PREFIX=/api/v1
CLIENT_URL=http://localhost:5174

# Database (PostgreSQL)
# Format: postgresql://[user]:[password]@[host]:[port]/[database]?schema=public
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/khanacademy?schema=public"

# Authentication & Security
JWT_ACCESS_SECRET=super_secret_jwt_access_key_min_32_characters_random
JWT_REFRESH_SECRET=super_secret_jwt_refresh_key_min_32_characters_random
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Initial Super Admin Bootstrap (Created on initial seed)
ADMIN_EMAIL=admin@khanacademy.edu.bd
ADMIN_PASSWORD=Admin@KhanAcademy2026!
ADMIN_NAME="Super Administrator"

# SSLCommerz Payment Gateway (Bangladesh Sandbox)
SSLCOMMERZ_STORE_ID=testbox
SSLCOMMERZ_STORE_PASSWD=qwerty
SSLCOMMERZ_IS_SANDBOX=true
SSLCOMMERZ_API_URL=https://sandbox.sslcommerz.com

# bKash Tokenized Checkout (Sandbox / Live)
BKASH_APP_KEY=your_bkash_app_key
BKASH_APP_SECRET=your_bkash_app_secret
BKASH_USERNAME=your_bkash_username
BKASH_PASSWORD=your_bkash_password
BKASH_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta
BKASH_CALLBACK_URL=http://localhost:5000/api/v1/payments/bkash/callback

# Nagad Payment Gateway (Sandbox / Live)
NAGAD_MERCHANT_ID=683002007104225
NAGAD_PUBLIC_KEY=your_nagad_public_key
NAGAD_PRIVATE_KEY=your_nagad_private_key
NAGAD_BASE_URL=http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/dfs
NAGAD_CALLBACK_URL=http://localhost:5000/api/v1/payments/nagad/callback

# Email & Notifications (SMTP)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_FROM="KhanAcademy Bangladesh <noreply@khanacademy.edu.bd>"
EMAIL_ENABLED=false

# File Upload Storage (Local / Cloudinary)
STORAGE_DRIVER=local
UPLOAD_DIR=uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

