/**
 * Princeton E-Sports Community Platform
 * Main server entry point
 */
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const pgSession = require('connect-pg-simple')(session);
const { pool } = require('./server/config/database');
const { isAuthenticated, logoutApp, logoutCAS, casAuth } = require('./server/utils/auth');
const { initDB } = require('./server/db');
const routes = require('./server/routes');
const socketHandler = require('./server/controllers/socket-handlers');
const { URL } = require('url');

const app = express();
const server = http.createServer(app);

const isProd = process.env.NODE_ENV === 'production';
const FRONTEND_URL = isProd
  ? (process.env.SERVICE_URL || 'https://princeton-esports.herokuapp.com')
  : 'http://localhost:5174';

// --- Socket.IO ---
const io = socketIO(server, {
  cors: {
    origin: isProd ? process.env.SERVICE_URL : 'http://localhost:5174',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000
});

// --- Trust Proxy ---
app.set('trust proxy', true);
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] === 'https' ||
      (req.headers['cf-visitor'] && JSON.parse(req.headers['cf-visitor']).scheme === 'https')) {
    req.protocol = 'https';
    req.secure = true;
  }
  next();
});

// --- CORS ---
app.use(cors({
  origin: isProd ? process.env.SERVICE_URL : 'http://localhost:5174',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  exposedHeaders: ['Set-Cookie']
}));

// --- Body Parsing ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Cookie Domain ---
let cookieDomain;
try {
  if (isProd && process.env.SERVICE_URL) {
    const hostname = new URL(process.env.SERVICE_URL).hostname;
    if (!hostname.endsWith('herokuapp.com')) {
      cookieDomain = hostname;
      console.log(`Cookie domain: ${cookieDomain}`);
    }
  }
} catch (e) {
  console.error('Error parsing SERVICE_URL for cookie domain:', e);
}

// --- Session ---
const sessionMiddleware = session({
  store: new pgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: false
  }),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: isProd,
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    domain: cookieDomain
  }
});

app.use(sessionMiddleware);

// --- Share session with Socket.IO ---
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

io.use(async (socket, next) => {
  const session = socket.request.session;
  if (!session || !session.userInfo || !session.userInfo.user) {
    return next(new Error('Authentication required'));
  }
  const netid = session.userInfo.user;
  const userId = session.userInfo.userId;
  if (!userId) {
    return next(new Error('User ID not found in session'));
  }
  socket.userInfo = { netid, userId };
  next();
});

// --- Auth Routes ---
app.get('/auth/login', casAuth);

app.get('/auth/status', (req, res) => {
  if (isAuthenticated(req)) {
    res.json({
      authenticated: true,
      user: {
        netid: req.session.userInfo.user,
        userId: req.session.userInfo.userId
      }
    });
  } else {
    res.json({ authenticated: false });
  }
});

app.get('/auth/logout', logoutApp);
app.get('/auth/logoutcas', logoutCAS);

// --- API Routes ---
app.use('/api', routes);

// --- Socket.IO Handlers ---
socketHandler(io);

// --- Serve Static / SPA ---
if (isProd) {
  app.use(express.static(path.join(__dirname, 'client', 'dist')));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/auth') || req.path.startsWith('/socket.io')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
  });
}

// --- Start Server ---
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await initDB();
    console.log('Database initialized successfully');

    server.listen(PORT, () => {
      console.log(`Princeton E-Sports server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server, io };
