import axios from 'axios';
const api = axios.create({
  baseURL: 'https://joineazy-api-production.up.railway.app/api',
});
api.interceptors.request.use(config=>{const token=localStorage.getItem('joineazy_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config;});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401){localStorage.removeItem('joineazy_token');localStorage.removeItem('joineazy_user');if(location.pathname!=='/login')location.href='/login';}return Promise.reject(e);});
export default api;
