/**
 * CAS Authentication module for Princeton E-Sports
 * Adapted from TigerType's CAS integration
 */

const axios = require('axios');
const { URL } = require('url');

const CAS_URL = 'https://fed.princeton.edu/cas/';

const FRONTEND_URL = process.env.NODE_ENV === 'production'
  ? (process.env.SERVICE_URL || 'https://princeton-esports.herokuapp.com')
  : 'http://localhost:5174';

try {
  new URL(FRONTEND_URL);
} catch (e) {
  console.error('FATAL: Invalid FRONTEND_URL:', FRONTEND_URL, e);
  process.exit(1);
}

function stripTicket(urlStr) {
  if (!urlStr) return FRONTEND_URL;
  try {
    const parsedUrl = new URL(urlStr);
    parsedUrl.searchParams.delete('ticket');
    if (process.env.NODE_ENV === 'production') {
      parsedUrl.protocol = 'https:';
    }
    return parsedUrl.toString();
  } catch (error) {
    console.error('Error parsing URL in stripTicket:', urlStr, error);
    return urlStr;
  }
}

async function validate(ticket, requestUrl) {
  try {
    const serviceUrl = stripTicket(requestUrl);
    if (!serviceUrl || !serviceUrl.startsWith('http')) {
      throw new Error('Invalid service URL for CAS validation');
    }

    const validationUrl = `${CAS_URL}validate?service=${encodeURIComponent(serviceUrl)}&ticket=${encodeURIComponent(ticket)}&format=json`;
    const response = await axios.get(validationUrl);
    const result = response.data;

    if (!result || !result.serviceResponse) return null;

    const serviceResponse = result.serviceResponse;
    if (serviceResponse.authenticationSuccess) {
      return serviceResponse.authenticationSuccess;
    }
    if (serviceResponse.authenticationFailure) {
      console.warn('CAS authentication failure:', serviceResponse.authenticationFailure);
    }
    return null;
  } catch (error) {
    console.error('Error validating CAS ticket:', error.message);
    return null;
  }
}

async function casAuth(req, res, next) {
  if (req.session && req.session.userInfo && req.session.userInfo.user) {
    return next();
  }

  const ticket = req.query.ticket;

  if (!ticket) {
    try {
      const protocol = (process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https') ? 'https' : req.protocol;
      const host = req.headers['x-forwarded-host'] || req.get('host');
      const serviceUrl = `${protocol}://${host}/auth/login`;

      const loginUrl = new URL('login', CAS_URL);
      loginUrl.searchParams.set('service', serviceUrl);
      return res.redirect(loginUrl.toString());
    } catch (error) {
      console.error('Error constructing CAS login URL:', error);
      return res.status(500).send('Authentication configuration error');
    }
  }

  let incomingRequestUrl;
  try {
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : req.protocol;
    const host = req.headers['x-forwarded-host'] || req.get('host');
    incomingRequestUrl = `${protocol}://${host}${req.originalUrl}`;
  } catch (error) {
    return res.status(500).send('Authentication error: Could not determine request URL');
  }

  try {
    const userInfo = await validate(ticket, incomingRequestUrl);

    if (!userInfo) {
      const serviceUrl = new URL('/auth/login', FRONTEND_URL).toString();
      const loginUrl = new URL('login', CAS_URL);
      loginUrl.searchParams.set('service', serviceUrl);
      return res.redirect(loginUrl.toString());
    }

    req.session.userInfo = userInfo;
    const netid = userInfo.user;

    await new Promise((resolve, reject) => {
      req.session.save(err => err ? reject(err) : resolve());
    });

    const UserModel = require('../models/user');
    const user = await UserModel.findOrCreate(netid);

    if (user && user.id && !req.session.userInfo.userId) {
      req.session.userInfo.userId = user.id;
      await new Promise((resolve, reject) => {
        req.session.save(err => err ? reject(err) : resolve());
      });
    }

    const homeUrl = new URL('/home', FRONTEND_URL).toString();
    res.redirect(homeUrl);
  } catch (error) {
    console.error('Error during CAS authentication:', error);
    try {
      const serviceUrl = new URL('/auth/login', FRONTEND_URL).toString();
      const loginUrl = new URL('login', CAS_URL);
      loginUrl.searchParams.set('service', serviceUrl);
      return res.redirect(loginUrl.toString());
    } catch (urlError) {
      return res.status(500).send('Authentication error');
    }
  }
}

function isAuthenticated(req) {
  return !!(req.session && req.session.userInfo && req.session.userInfo.user);
}

function getAuthenticatedUser(req) {
  return (req.session && req.session.userInfo) ? req.session.userInfo : null;
}

function logoutApp(req, res) {
  if (req.session) {
    req.session.destroy((err) => {
      if (err) console.error('Error destroying session:', err);

      let cookieDomain;
      try {
        if (process.env.NODE_ENV === 'production' && FRONTEND_URL) {
          const hostname = new URL(FRONTEND_URL).hostname;
          if (!hostname.endsWith('herokuapp.com')) {
            cookieDomain = hostname;
          }
        }
      } catch (e) {}
      res.clearCookie('connect.sid', { path: '/', domain: cookieDomain });

      try {
        res.redirect(new URL('/', FRONTEND_URL).toString());
      } catch (error) {
        res.redirect('/');
      }
    });
  } else {
    try {
      res.redirect(new URL('/', FRONTEND_URL).toString());
    } catch (error) {
      res.redirect('/');
    }
  }
}

function logoutCAS(req, res) {
  try {
    const appLogoutUrl = new URL('/auth/logout', FRONTEND_URL).toString();
    const logoutUrl = new URL('logout', CAS_URL);
    logoutUrl.searchParams.set('service', appLogoutUrl);
    res.redirect(logoutUrl.toString());
  } catch (error) {
    console.error('Error constructing CAS logout URL:', error);
    res.status(500).send('Logout configuration error');
  }
}

module.exports = { casAuth, isAuthenticated, getAuthenticatedUser, logoutApp, logoutCAS };
