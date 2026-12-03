require('dotenv').config();
const express=require('express'),path=require('path'),fs=require('fs'),crypto=require('crypto'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),multer=require('multer'),Database=require('better-sqlite3');
const app=express(),PORT=process.env.PORT||3000,JWT_SECRET=process.env.JWT_SECRET;
if(!JWT_SECRET||JWT_SECRET.length<32)throw new Error('Set JWT_SECRET to a random secret of at least 32 characters in .env');
const db=new Database(process.env.DB_PATH||'./data.sqlite');db.pragma('journal_mode = WAL');db.pragma('foreign_keys = ON');
db.exec(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'artist',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS songs(id TEXT PRIMARY KEY,title TEXT NOT NULL,artist TEXT NOT NULL,genre TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES users(id),audio_file TEXT NOT NULL,cover_file TEXT,status TEXT NOT NULL DEFAULT 'pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS songs_status_created ON songs(status,created_at);`);
const uploadDir=path.resolve(process.env.UPLOAD_DIR||'./uploads');fs.mkdirSync(uploadDir,{recursive:true});
const audioExts=new Set(['.mp3','.wav','.ogg','.m4a','.mp4']),coverExts=new Set(['.jpg','.jpeg','.png','.webp']);
const storage=multer.diskStorage({destination:(req,file,cb)=>cb(null,uploadDir),filename:(req,file,cb)=>cb(null,crypto.randomUUID()+path.extname(file.originalname).toLowerCase())});
const upload=multer({storage,limits:{fileSize:Math.max(Number(process.env.MAX_FILE_MB||30),1)*1024*1024,files:2},fileFilter:(req,file,cb)=>{let ext=path.extname(file.originalname).toLowerCase();if(file.fieldname==='audio'&&audioExts.has(ext)||file.fieldname==='cover'&&coverExts.has(ext))cb(null,true);else cb(new Error('Unsupported file type. Audio: MP3/WAV/OGG/M4A. Cover: JPG/PNG/WEBP.'))}});
app.use(express.json({limit:'1mb'}));app.use(express.static(path.join(__dirname,'Public')));
const id=()=>crypto.randomUUID(),clean=s=>String(s||'').trim(),publicUser=u=>({id:u.id,name:u.name,email:u.email,role:u.role});
function auth(req,res,next){let t=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');try{req.user=jwt.verify(t,JWT_SECRET);next()}catch{res.status(401).json({error:'Please sign in first'})}}
function admin(req,res,next){if(req.user.role!=='admin')return res.status(403).json({error:'Administrator access required'});next()}
function token(u){return jwt.sign({id:u.id,role:u.role},JWT_SECRET,{expiresIn:'7d'})}
function fileUrl(f){return f?'/media/'+path.basename(f):null}
app.post('/api/auth/register',async(req,res)=>{let name=clean(req.body.name),email=clean(req.body.email).toLowerCase(),password=String(req.body.password||'');if(name.length<2||name.length>80||!/^.+@.+\..+$/.test(email)||password.length<8)return res.status(400).json({error:'Enter a display name, valid email and password with at least 8 characters'});try{let u={id:id(),name,email,password_hash:await bcrypt.hash(password,12),role:'artist'};db.prepare('INSERT INTO users(id,name,email,password_hash,role) VALUES(?,?,?,?,?)').run(u.id,u.name,u.email,u.password_hash,u.role);res.json({token:token(u),user:publicUser(u)})}catch(e){res.status(409).json({error:'That email is already registered'})}});
app.post('/api/auth/login',async(req,res)=>{let u=db.prepare('SELECT * FROM users WHERE email=?').get(clean(req.body.email).toLowerCase());if(!u||!await bcrypt.compare(String(req.body.password||
