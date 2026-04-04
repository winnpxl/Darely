# Darely App Deployment Guide

## Pre-Deployment Checklist

### Backend Configuration
- [ ] Set up production database (SQLite file or PostgreSQL)
- [ ] Configure environment variables:
  - `NODE_ENV=production`
  - `PORT=5000` (or your preferred port)
  - `JWT_SECRET` (strong random string)
  - `CORS_ORIGIN` (your frontend domain)
  - `VAPID_PUBLIC_KEY` (for push notifications)
  - `VAPID_PRIVATE_KEY` (for push notifications)
  - `VAPID_EMAIL` (contact email for VAPID)

### Frontend Configuration
- [ ] Update API base URL in production build
- [ ] Configure PWA manifest with correct domain
- [ ] Set up proper HTTPS for PWA functionality
- [ ] Test service worker registration

### Database Setup
- [ ] Run database schema creation: `backend/src/db/schema.sql`
- [ ] Seed initial data: `backend/src/db/seed.sql`
- [ ] Verify all tables are created correctly

### Security Checklist
- [ ] JWT secret is secure and unique
- [ ] CORS is configured for production domain only
- [ ] HTTPS is enabled (required for PWA)
- [ ] Push notification VAPID keys are configured
- [ ] No sensitive data in client-side code

### Performance Checklist
- [ ] Frontend build is optimized (code splitting enabled)
- [ ] Service worker caching is working
- [ ] Images are optimized
- [ ] Bundle size is under recommended limits
- [ ] Performance monitoring is configured

### PWA Checklist
- [ ] Manifest file is properly configured
- [ ] Service worker is registered and working
- [ ] App is installable on mobile devices
- [ ] Offline functionality works as expected
- [ ] Push notifications work (if VAPID configured)

## Environment Variables

### Backend (.env)
```bash
NODE_ENV=production
PORT=5000
JWT_SECRET=your-super-secure-jwt-secret-here
CORS_ORIGIN=https://your-domain.com
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_EMAIL=mailto:admin@your-domain.com
```

### Frontend (build-time)
```bash
VITE_API_URL=https://api.your-domain.com
```

## Build Commands

### Backend
```bash
cd backend
npm install
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run build
# Serve the dist/ folder with a static file server
```

## Deployment Options

### Option 1: Traditional Hosting
1. **Backend**: Deploy to any Node.js hosting service (Heroku, Railway, DigitalOcean, etc.)
2. **Frontend**: Deploy to static hosting (Netlify, Vercel, GitHub Pages, etc.)
3. **Database**: Use hosted SQLite or PostgreSQL

### Option 2: Docker Deployment
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 5000
CMD ["npm", "start"]
```

### Option 3: Serverless
- Backend: Deploy as serverless functions (Vercel Functions, Netlify Functions)
- Frontend: Static deployment
- Database: Use serverless database (PlanetScale, Supabase, etc.)

## Post-Deployment Testing

### Functional Testing
- [ ] User registration works
- [ ] User login works
- [ ] Daily dare assignment works
- [ ] Dare completion works
- [ ] Streak calculation is correct
- [ ] Mode switching works
- [ ] Spin functionality works
- [ ] Profile data displays correctly
- [ ] Settings save properly

### PWA Testing
- [ ] App can be installed on mobile
- [ ] App works offline (basic functionality)
- [ ] Service worker updates properly
- [ ] Push notifications work (if configured)

### Performance Testing
- [ ] Home screen loads in < 2 seconds
- [ ] API responses are fast (< 500ms)
- [ ] Images load quickly
- [ ] No console errors in production

### Cross-Browser Testing
- [ ] Chrome (desktop & mobile)
- [ ] Firefox (desktop & mobile)
- [ ] Safari (desktop & mobile)
- [ ] Edge (desktop)

## Monitoring & Analytics

### Error Monitoring
Consider integrating:
- Sentry for error tracking
- LogRocket for session replay
- Google Analytics for usage analytics

### Performance Monitoring
- Core Web Vitals tracking
- API response time monitoring
- Database query performance

## Maintenance

### Regular Tasks
- Monitor error logs
- Update dependencies regularly
- Backup database regularly
- Monitor performance metrics
- Review and rotate JWT secrets periodically

### Scaling Considerations
- Database connection pooling
- CDN for static assets
- Load balancing for multiple backend instances
- Database read replicas for high traffic

## Troubleshooting

### Common Issues
1. **CORS errors**: Check CORS_ORIGIN environment variable
2. **PWA not installing**: Ensure HTTPS and valid manifest
3. **Push notifications not working**: Check VAPID configuration
4. **Database errors**: Verify schema and permissions
5. **Build failures**: Check Node.js version compatibility

### Debug Commands
```bash
# Check backend health
curl https://api.your-domain.com/health

# Check frontend build
npm run build && npm run preview

# Test service worker
# Open DevTools > Application > Service Workers
```

## Security Notes

### Production Security
- Never commit secrets to version control
- Use environment variables for all configuration
- Enable HTTPS everywhere
- Regularly update dependencies
- Monitor for security vulnerabilities
- Implement rate limiting if needed
- Consider adding CSRF protection for sensitive operations

### Data Privacy
- Implement proper data retention policies
- Ensure GDPR compliance if serving EU users
- Provide data export/deletion capabilities
- Secure user data transmission and storage