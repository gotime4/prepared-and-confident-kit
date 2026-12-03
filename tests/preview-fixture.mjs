// Isolated in-memory API for manual browser QA. Never deployed or connected to production D1.
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import worker from '../src/auth-worker.js';
const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON;');db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
db.exec("INSERT INTO users(id,email,name) VALUES(1,'qa@example.test','QA Household'); INSERT INTO organizations(id,name,owner_user_id) VALUES('qa-org','Sample Organization · QA only',1); INSERT INTO organization_members VALUES('qa-org',1,'owner');");
db.prepare('INSERT INTO sessions(token,user_id,expiration) VALUES(?,1,?)').run(createHash('sha256').update('local-qa-only').digest('hex'),'2099-01-01T00:00:00.000Z');
db.exec("INSERT INTO survey_campaigns(id,owner_user_id,organization_id,slug,title,status,questions_json) VALUES('qa-campaign',1,'qa-org','qa-campaign','Readiness check-in · QA only','active','[]');");
for(let i=0;i<7;i++)db.prepare('INSERT INTO survey_responses(id,campaign_id,answers_json) VALUES(?,?,?)').run(`qa-response-${i}`,'qa-campaign',JSON.stringify({'readiness-window':'8–14 days',gaps:['Water storage or treatment'],skills:['Plumbing or water systems'],'follow-up':true}));
const DB={prepare(query){const stmt=db.prepare(query);let args=[];return{bind(...values){args=values;return this;},async first(){return stmt.get(...args)||null;},async all(){return{results:stmt.all(...args)};},async run(){const r=stmt.run(...args);return{meta:{changes:Number(r.changes)}};}};},async batch(statements){db.exec('BEGIN');try{const result=[];for(const stmt of statements)result.push(await stmt.run());db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}}};
http.createServer(async(req,res)=>{try{const chunks=[];for await(const chunk of req)chunks.push(chunk);const response=await worker.fetch(new Request(`http://127.0.0.1:8787${req.url}`,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})}),{DB});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch(error){console.error(error);res.writeHead(500);res.end('Fixture error');}}).listen(8787,'127.0.0.1',()=>console.log('Isolated QA API: http://127.0.0.1:8787'));
