import {createContext,useContext,useMemo,useState} from 'react';import api from '../lib/api';
const C=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('joineazy_user'));}catch{return null;}});const [loading,setLoading]=useState(false);
async function login(email,password){setLoading(true);try{const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('joineazy_token',data.token);localStorage.setItem('joineazy_user',JSON.stringify(data.user));setUser(data.user);return data.user;}finally{setLoading(false);}}
async function register(payload){setLoading(true);try{await api.post('/auth/register',payload);return await login(payload.email,payload.password);}finally{setLoading(false);}}
function logout(){localStorage.removeItem('joineazy_token');localStorage.removeItem('joineazy_user');setUser(null);}
const value=useMemo(()=>({user,loading,login,register,logout}),[user,loading]);return <C.Provider value={value}>{children}</C.Provider>}
export const useAuth=()=>useContext(C);
