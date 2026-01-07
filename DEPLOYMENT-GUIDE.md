# 🚀 NestJS Starter - API Documentation & Deployment Guide

## 📚 Swagger API Documentation

Swagger UI đã được cấu hình và sẵn sàng để team test các API endpoints.

### Truy cập Swagger Documentation

#### Development (Local):
```
http://localhost:3000/api-docs
```

#### Production:
```
https://your-domain.com/api-docs
```

---

## 🛠️ Setup & Development

### 1. Cài đặt Dependencies

```bash
npm install
```

### 2. Cấu hình Environment Variables

Copy file `.env.example` thành `.env`:

```bash
cp .env.example .env
```

Sau đó chỉnh sửa file `.env` với thông tin của bạn:

```env
# Application
NODE_ENV=development
PORT=3000

# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=root
DATABASE_NAME=nestjs-ninedev

# JWT Configuration (THAY ĐỔI TRONG PRODUCTION!)
JWT_SECRET_KEY=your_strong_jwt_secret_key_minimum_32_characters
JWT_EXPIRES_IN=3600s

# Refresh Token Configuration
REFRESH_JWT_SECRET=your_strong_refresh_jwt_secret_minimum_32_characters
REFRESH_JWT_EXPIRE_IN=604800s
```

### 3. Setup Database

Đảm bảo PostgreSQL đang chạy trên port 5432, hoặc:

```bash
# Sử dụng Docker để chạy PostgreSQL
docker run --name nestjs-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=root \
  -e POSTGRES_DB=nestjs-ninedev \
  -p 5432:5432 \
  -d postgres:16-alpine
```

### 4. Chạy Application

```bash
# Development mode với hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

### 5. Truy cập Swagger UI

Mở browser và truy cập:
```
http://localhost:3000/api-docs
```

---

## 🔐 Test API với Swagger

### Bước 1: Register User

1. Mở endpoint `POST /auth/register`
2. Click **"Try it out"**
3. Nhập thông tin:
```json
{
  "username": "testuser",
  "password": "password123",
  "role": "USER"
}
```
4. Click **"Execute"**

### Bước 2: Login

1. Mở endpoint `POST /auth/login`
2. Click **"Try it out"**
3. Nhập credentials:
```json
{
  "username": "testuser",
  "password": "password123"
}
```
4. Copy `accessToken` từ response

### Bước 3: Authorize trong Swagger

1. Click nút **"Authorize"** 🔒 ở góc phải trên cùng
2. Paste `accessToken` vào field (KHÔNG cần thêm "Bearer ")
3. Click **"Authorize"**
4. Click **"Close"**

### Bước 4: Test Protected Endpoints

Bây giờ bạn có thể test các endpoints cần authentication:
- `GET /products` - Lấy tất cả products
- `POST /products` - Tạo product mới
- `GET /products/:id` - Lấy product theo ID
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Xóa product

---

## 🐳 Deploy với Docker

### Option 1: Docker Compose (Recommended)

Cách đơn giản nhất để deploy toàn bộ stack (app + database):

```bash
# Build và start tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop và xóa volumes (database data)
docker-compose down -v
```

Swagger sẽ available tại: `http://localhost:3000/api-docs`

### Option 2: Docker Manual Build

```bash
# Build image
docker build -t nestjs-app .

# Run container (cần PostgreSQL đang chạy)
docker run -d \
  --name nestjs-app \
  -p 3000:3000 \
  -e DATABASE_HOST=host.docker.internal \
  -e DATABASE_PORT=5432 \
  -e DATABASE_USER=postgres \
  -e DATABASE_PASSWORD=root \
  -e DATABASE_NAME=nestjs-ninedev \
  -e JWT_SECRET_KEY=your_secret_key \
  -e JWT_EXPIRES_IN=3600s \
  -e REFRESH_JWT_SECRET=your_refresh_secret \
  -e REFRESH_JWT_EXPIRE_IN=604800s \
  nestjs-app
```

---

## ☁️ Deploy lên Cloud Platform

### Option 1: Railway.app (Free Tier Available)

1. **Tạo account tại [Railway.app](https://railway.app)**

2. **Install Railway CLI:**
```bash
npm install -g @railway/cli
```

3. **Login và deploy:**
```bash
railway login
railway init
railway up
```

4. **Add PostgreSQL database:**
   - Vào Railway dashboard
   - Click "New" → "Database" → "Add PostgreSQL"
   - Railway sẽ tự động set environment variables

5. **Set environment variables:**
   - Vào Settings → Variables
   - Add JWT_SECRET_KEY, REFRESH_JWT_SECRET, etc.

6. **Generate domain:**
   - Vào Settings → Generate Domain
   - Swagger available tại: `https://your-app.railway.app/api-docs`

### Option 2: Render.com (Free Tier)

1. **Tạo account tại [Render.com](https://render.com)**

2. **Create new Web Service:**
   - Connect GitHub repository
   - Build Command: `npm install && npm run build`
   - Start Command: `node dist/main`

3. **Add PostgreSQL database:**
   - Create new PostgreSQL instance
   - Copy connection string

4. **Set Environment Variables:**
```
DATABASE_HOST=your-postgres-host.render.com
DATABASE_PORT=5432
DATABASE_USER=your-user
DATABASE_PASSWORD=your-password
DATABASE_NAME=your-db
JWT_SECRET_KEY=your-strong-secret
JWT_EXPIRES_IN=3600s
REFRESH_JWT_SECRET=your-refresh-secret
REFRESH_JWT_EXPIRE_IN=604800s
```

5. **Deploy và access Swagger:**
   - Swagger tại: `https://your-app.onrender.com/api-docs`

### Option 3: DigitalOcean App Platform

1. **Tạo account tại [DigitalOcean](https://www.digitalocean.com)**

2. **Create App:**
   - Choose GitHub repo
   - Select Dockerfile deployment
   - Add PostgreSQL database

3. **Configure Environment Variables**

4. **Deploy** - Swagger tại: `https://your-app.ondigitalocean.app/api-docs`

### Option 4: AWS (ECS + RDS)

Chi tiết cấu hình AWS nâng cao, liên hệ nếu cần.

---

## 🔒 Bảo mật Swagger trong Production

### Option 1: Basic Authentication

Thêm vào `main.ts`:

```typescript
import * as basicAuth from 'express-basic-auth';

// Thêm trước khi setup Swagger
app.use(
  '/api-docs',
  basicAuth({
    challenge: true,
    users: {
      admin: 'your-secure-password', // Đổi password này!
    },
  }),
);
```

### Option 2: IP Whitelist

Chỉ cho phép truy cập từ IP của team:

```typescript
app.use('/api-docs', (req, res, next) => {
  const allowedIPs = ['203.0.113.1', '203.0.113.2']; // IP của team
  const clientIP = req.ip || req.connection.remoteAddress;
  
  if (allowedIPs.includes(clientIP)) {
    next();
  } else {
    res.status(403).send('Access denied');
  }
});
```

### Option 3: Disable Swagger in Production

```typescript
if (process.env.NODE_ENV !== 'production') {
  SwaggerModule.setup('api-docs', app, document);
}
```

---

## 📋 API Endpoints Summary

### Auth Module (`/auth`)
- `POST /auth/register` - Register new user ✅ Public
- `POST /auth/login` - Login user ✅ Public
- `POST /auth/refresh-token` - Refresh access token ✅ Public
- `POST /auth/logout` - Logout user 🔒 Requires JWT

### Products Module (`/products`)
All endpoints require JWT authentication 🔒

- `GET /products` - Get all products
- `POST /products` - Create new product
- `GET /products/:id` - Get product by ID
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product

### Categories Module (`/categories`)
- `GET /categories` - Get all categories (Coming soon)

---

## 🔧 Troubleshooting

### Swagger không hiển thị

```bash
# Check nếu @nestjs/swagger đã được cài
npm list @nestjs/swagger

# Reinstall nếu cần
npm install @nestjs/swagger swagger-ui-express
```

### Database connection error

```bash
# Check PostgreSQL đang chạy
docker ps | grep postgres

# Check logs
docker logs nestjs-postgres
```

### JWT Token expired

- Access token có thời hạn 1 giờ (mặc định)
- Sử dụng `/auth/refresh-token` để lấy token mới
- Hoặc login lại tại `/auth/login`

### CORS Error

File [main.ts](d:/nestjs-starter/src/main.ts#L11) đã có `app.enableCors()`. Nếu vẫn lỗi, customize:

```typescript
app.enableCors({
  origin: ['http://localhost:3001', 'https://your-frontend-domain.com'],
  credentials: true,
});
```

---

## 📞 Chia sẻ Swagger với Team

### Local Network (LAN)

1. Tìm IP của máy bạn:
```bash
# Windows
ipconfig

# Linux/Mac
ifconfig
```

2. Share link với team:
```
http://YOUR_IP:3000/api-docs
Ví dụ: http://192.168.1.100:3000/api-docs
```

3. Team cần kết nối cùng mạng WiFi/LAN

### Cloud Deployment

Deploy lên cloud và share public URL:

```
https://your-app.railway.app/api-docs
https://your-app.onrender.com/api-docs
https://your-domain.com/api-docs
```

### Ngrok (Temporary Public URL)

```bash
# Install ngrok
npm install -g ngrok

# Start app
npm run start:dev

# In another terminal, expose port
ngrok http 3000

# Share the https URL with team
https://abc123.ngrok.io/api-docs
```

---

## 🎯 Production Checklist

- [ ] Đổi JWT secrets thành giá trị bảo mật
- [ ] Set `NODE_ENV=production`
- [ ] Đổi `synchronize: false` trong database config
- [ ] Setup database migrations
- [ ] Enable Swagger authentication (nếu cần)
- [ ] Configure CORS cho frontend domain
- [ ] Setup logging và monitoring
- [ ] Configure rate limiting
- [ ] Setup SSL/HTTPS
- [ ] Backup database

---

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Swagger/OpenAPI Documentation](https://docs.nestjs.com/openapi/introduction)
- [TypeORM Documentation](https://typeorm.io)
- [Docker Documentation](https://docs.docker.com)

---

## 🤝 Support

Nếu có vấn đề hoặc câu hỏi, liên hệ team lead hoặc tạo issue trong repository.

**Happy Testing! 🎉**
