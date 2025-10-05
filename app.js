const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
//const cors = require('cors');
const { testConnection } = require('./config/database');
require('dotenv').config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/Uploads', express.static(path.join(__dirname, 'Uploads')));

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: `Lỗi tải file: ${err.message}` // Thông báo lỗi Multer
    });
  } else if (err) {
    console.error(err.stack);
    return res.status(err.status || 500).json({
      success: false,
      message: process.env.NODE_ENV === 'development' ? err.message : 'Có lỗi xảy ra!' // Thông báo lỗi chung
    });
  }
  next();
});

// Routes
const authRoutes = require('./routes/auth');
const bannerRoutes = require('./routes/banners');
const serviceRoutes = require('./routes/services');
const featureRoutes = require('./routes/features');
const benefitRoutes = require('./routes/benefits');
const templateRoutes = require('./routes/templates');
const faqRoutes = require('./routes/faqs');
const clientRoutes = require('./routes/clients');
const collaborationRoutes = require('./routes/collaborations');
const newsRoutes = require('./routes/news');
const pricingRoutes = require('./routes/pricings');
const contactRoutes = require('./routes/contacts');
const registerRoutes = require('./routes/registers');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/features', featureRoutes);
app.use('/api/benefits', benefitRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/collaborations', collaborationRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/pricings', pricingRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/registers', registerRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Website Management API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      banners: '/api/banners',
      services: '/api/services',
      features: '/api/features',
      benefits: '/api/benefits',
      templates: '/api/templates',
      faqs: '/api/faqs',
      clients: '/api/clients',
      collaborations: '/api/collaborations',
      news: '/api/news',
      pricings: '/api/pricings',
      contacts: '/api/contacts',
      registers: '/api/registers',
      users: '/api/users',
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  await testConnection();
  console.log(`Server is running on port ${PORT}`);
});