import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import pool from '../db.js';
import { authenticate, allow } from '../middleware/auth.js';
const router = Router();
const registerSchema = z.object({ name:z.string().min(2).max(120), email:z.string().email(), password:z.string().min(8), studentId:z.string().max(40).optional() });
router.post('/register', async (req,res,next) => { try {
 const data=registerSchema.parse(req.body); const hash=await bcrypt.hash(data.password,12);
 const result=await pool.query('INSERT INTO users(name,email,password_hash,student_id) VALUES($1,LOWER($2),$3,$4) RETURNING id,name,email,role,student_id', [data.name,data.email,hash,data.studentId||null]);
 res.status(201).json({user:result.rows[0]});
 } catch(e) { if(e.code==='23505') return res.status(409).json({error:'Email or student ID already registered'}); next(e); }});
router.post('/login', async (req,res,next) => { try {
 const {email,password}=req.body; if(!email||!password) return res.status(400).json({error:'Email and password are required'});
 const result=await pool.query('SELECT * FROM users WHERE email=LOWER($1)',[email]); const user=result.rows[0];
 if(!user || !(await bcrypt.compare(password,user.password_hash))) return res.status(401).json({error:'Invalid email or password'});
 const token=jwt.sign({id:user.id,role:user.role,name:user.name,email:user.email},process.env.JWT_SECRET,{expiresIn:'12h'});
 res.json({token,user:{id:user.id,name:user.name,email:user.email,role:user.role,studentId:user.student_id}});
 } catch(e){next(e);} });
router.post('/professors',authenticate,allow('ADMIN'),async(req,res,next)=>{try{const d=z.object({name:z.string().min(2).max(120),email:z.string().email(),password:z.string().min(10)}).parse(req.body);const hash=await bcrypt.hash(d.password,12);const r=await pool.query("INSERT INTO users(name,email,password_hash,role) VALUES($1,LOWER($2),$3,'PROFESSOR') RETURNING id,name,email,role",[d.name,d.email,hash]);res.status(201).json({user:r.rows[0]})}catch(e){next(e)}});
router.get('/me',authenticate,async(req,res,next)=>{try{const r=await pool.query('SELECT id,name,email,role,student_id FROM users WHERE id=$1',[req.user.id]);res.json({user:r.rows[0]});}catch(e){next(e);}});
export default router;
