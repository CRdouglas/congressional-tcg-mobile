import axios from 'axios';
import Config from 'react-native-config';

const api = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Cognito ID token to every request when present
api.interceptors.request.use(async config => {
  try {
    const { getIdToken } = require('./hooks/useAuth').getTokenSilently;
    const token = await getIdToken();
    if (token) config.headers.Authorization = token;
  } catch (_) {}
  return config;
});

export default api;
