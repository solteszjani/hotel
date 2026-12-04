import bcrypt from "bcryptjs";
import { readyDb } from "../_lib/db.js";
import { makeToken } from "../_lib/auth.js";
export default async function handler(req,res){
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
  try{
    const {username="",password=""}=req.body||{}; const clean=String(username).trim(); const db=await readyDb();
    const r=await db.query("SELECT id,username,email,password_hash,role FROM users WHERE LOWER(username)=LOWER($1) OR LOWER(email)=LOWER($1) LIMIT 1",[clean]);
    if(!r.rowCount||!(await bcrypt.compare(String(password),r.rows[0].password_hash))) return res.status(401).json({error:"Hibás felhasználónév vagy e-mail cím / jelszó."});
    const u=r.rows[0];
    res.status(200).json({token:makeToken(u),user:{id:u.id,username:u.username,email:u.email||"",role:u.role||"employee",is_admin:u.role==="admin"||String(u.username||"").toLowerCase()==="admin"}});
  }catch(e){console.error("login",e);res.status(500).json({error:e.message||"Szerverhiba"});}
}
