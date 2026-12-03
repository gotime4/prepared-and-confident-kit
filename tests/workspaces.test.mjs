import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import worker from '../src/auth-worker.js';

function fixture() {
  const sql = new DatabaseSync(':memory:'); sql.exec('PRAGMA foreign_keys=ON;'); sql.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
  for(let i=1;i<=4;i++) {
    sql.prepare('INSERT INTO users(id,email,name) VALUES(?,?,?)').run(i,`person${i}@example.test`,`Person ${i}`);
    sql.prepare('INSERT INTO sessions(token,user_id,expiration) VALUES(?,?,?)').run(createHash('sha256').update(`test-${i}`).digest('hex'),i,'2099-01-01T00:00:00.000Z');
  }
  sql.exec("INSERT INTO organizations(id,name,owner_user_id) VALUES('a','Org A',1),('b','Org B',3); INSERT INTO organization_members VALUES('a',1,'owner'),('a',2,'coordinator'),('b',3,'owner');");
  sql.exec("INSERT INTO survey_campaigns(id,owner_user_id,organization_id,slug,title,status,questions_json) VALUES('survey-a',1,'a','survey-a','Survey A','active','[]'),('survey-b',3,'b','survey-b','Survey B','active','[]'); INSERT INTO survey_responses(id,campaign_id,answers_json,submitted_at) VALUES('response-a','survey-a','{}','2020-01-01 00:00:00');");
  const DB={prepare(query){const stmt=sql.prepare(query);let args=[];return {bind(...values){args=values;return this;},async first(){return stmt.get(...args)||null;},async all(){return {results:stmt.all(...args)};},async run(){const r=stmt.run(...args);return {meta:{changes:Number(r.changes)}};}};},async batch(statements){sql.exec('BEGIN');try{const result=[];for(const statement of statements)result.push(await statement.run());sql.exec('COMMIT');return result;}catch(error){sql.exec('ROLLBACK');throw error;}}};
  const request=async(path,{user=1,method='GET',body,org='a'}={})=>{const response=await worker.fetch(new Request(`https://test.local/api${path}`,{method,headers:{...(user?{Authorization:`Bearer test-${user}`}:{ }), 'Content-Type':'application/json','X-Organization-Id':org},...(body===undefined?{}:{body:JSON.stringify(body)})}),{DB});return {status:response.status,data:await response.json()};};
  return {sql,request};
}
test('organization membership is enforced on workspace, campaign, results and follow-up',async()=>{
  const {request}=fixture();
  assert.equal((await request('/workspaces',{user:0})).status,401);
  assert.equal((await request('/organizations/a',{user:3})).status,403);
  assert.equal((await request('/surveys',{user:3,org:'a'})).status,403);
  assert.equal((await request('/surveys/survey-a/results',{user:3})).status,404);
  assert.equal((await request('/surveys/survey-a/responses/response-a/follow-up',{user:3,method:'PUT',body:{status:'review'}})).status,404);
  assert.equal((await request('/surveys/survey-a/results',{user:2})).status,200);
  assert.equal((await request('/organizations/a/retention',{user:2})).status,403);
  assert.equal((await request('/invitations',{user:2,method:'POST',body:{organizationId:'a',email:'person4@example.test'}})).status,403);
});
test('invitations are email bound, single use and revocable',async()=>{
  const {request,sql}=fixture();
  const created=await request('/invitations',{method:'POST',body:{organizationId:'a',email:'person4@example.test'}});
  assert.equal(created.status,201);
  assert.notEqual(sql.prepare('SELECT token_hash FROM workspace_invitations').get().token_hash,created.data.token);
  assert.equal((await request('/invitations/accept',{user:3,method:'POST',body:{token:created.data.token}})).status,403);
  assert.equal((await request('/invitations/accept',{user:4,method:'POST',body:{token:created.data.token}})).status,200);
  assert.equal((await request('/invitations/accept',{user:4,method:'POST',body:{token:created.data.token}})).status,403);
  assert.equal((await request('/organizations/a',{user:4})).status,200);
  const next=await request('/invitations',{method:'POST',body:{organizationId:'a',email:'person3@example.test'}});
  await request(`/invitations/${next.data.id}`,{method:'DELETE'});
  assert.equal((await request('/invitations/accept',{user:3,method:'POST',body:{token:next.data.token}})).status,403);
});
test('shared documents retain revision protection and cannot cross organizations',async()=>{
  const {request}=fixture();const doc={kind:'activity',title:'Practice',content:{body:'Agenda'},revision:0};
  const created=await request('/organizations/a/documents/doc',{method:'PUT',body:doc});assert.equal(created.status,200);assert.equal(created.data.document.revision,1);
  assert.equal((await request('/organizations/a/documents/doc',{method:'PUT',body:doc,user:2})).status,409);
  assert.equal((await request('/organizations/a/documents/doc',{method:'PUT',body:{...doc,revision:1},user:2})).status,200);
  assert.equal((await request('/organizations/b/documents/doc',{method:'PUT',body:doc,user:3})).status,404);
});
test('helpers receive only explicitly shared fields and revocation works',async()=>{
  const {request,sql}=fixture();
  sql.prepare('INSERT INTO user_data(user_id,data) VALUES(?,?)').run(1,JSON.stringify({storage:[{name:'Water',currentAmount:3,recommendedAmount:14,unit:'gallons',secret:'hidden'}],kit:[],preparedness:{monthlyBudget:999,emergencyPlan:{secret:'hidden'},maintenanceTasks:[{title:'Review plan',dueDate:'2027-01-01',completed:false,secret:'hidden'}]}}));
  assert.equal((await request('/helpers/1',{user:2})).status,403);
  const inv=await request('/invitations',{method:'POST',body:{email:'person2@example.test'}});
  await request('/invitations/accept',{user:2,method:'POST',body:{token:inv.data.token}});
  const view=await request('/helpers/1',{user:2});assert.equal(view.status,200);assert.equal(JSON.stringify(view.data).includes('hidden'),false);assert.equal(view.data.supplies[0].name,'Water');assert.equal('monthlyBudget' in view.data,false);
  await request('/helpers/2',{method:'DELETE'});assert.equal((await request('/helpers/1',{user:2})).status,403);
});
test('retention requires an admin and exact confirmation, deletes only eligible tenant responses',async()=>{
  const {request,sql}=fixture();
  sql.exec("INSERT INTO survey_responses(id,campaign_id,answers_json,submitted_at) VALUES('response-b','survey-b','{}','2020-01-01'); INSERT INTO survey_response_followups(response_id,campaign_id,notes) VALUES('response-a','survey-a','note');");
  assert.equal((await request('/organizations/a/retention')).data.count,1);
  assert.equal((await request('/organizations/a/retention',{method:'DELETE',body:{confirm:'no'}})).status,400);
  assert.equal((await request('/organizations/a/retention',{user:2,method:'DELETE',body:{confirm:'DELETE EXPIRED RESPONSES'}})).status,403);
  assert.equal((await request('/organizations/a/retention',{method:'DELETE',body:{confirm:'DELETE EXPIRED RESPONSES'}})).status,200);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM survey_response_followups').get().n,0);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM survey_responses WHERE id=?').get('response-b').n,1);
});
test('account deletion protects shared organization ownership and other-organization campaigns',async()=>{
  const {request,sql}=fixture();
  assert.equal((await request('/delete-account',{method:'DELETE'})).status,409);
  sql.exec("INSERT INTO survey_campaigns(id,owner_user_id,organization_id,slug,title) VALUES('coordinator-survey',2,'a','coordinator-survey','Retain me'); INSERT INTO organization_documents(id,organization_id,kind,title,updated_by) VALUES('shared-doc','a','activity','Retain me',2);");
  assert.equal((await request('/delete-account',{user:2,method:'DELETE'})).status,200);
  assert.equal(sql.prepare('SELECT owner_user_id FROM survey_campaigns WHERE id=?').get('coordinator-survey').owner_user_id,1);
  assert.equal(sql.prepare('SELECT updated_by FROM organization_documents WHERE id=?').get('shared-doc').updated_by,1);
});
test('migration backfills existing campaigns without altering answers',()=>{
  const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON; CREATE TABLE users(id INTEGER PRIMARY KEY); INSERT INTO users VALUES(7); CREATE TABLE survey_campaigns(id TEXT PRIMARY KEY,owner_user_id INTEGER); INSERT INTO survey_campaigns VALUES(\'existing\',7); CREATE TABLE survey_responses(id TEXT,answers_json TEXT); INSERT INTO survey_responses VALUES(\'answer\',\'{"skills":["Plumbing"]}\');');
  sql.exec(readFileSync(new URL('../migrations/0006_workspaces.sql',import.meta.url),'utf8'));
  assert.equal(sql.prepare('SELECT organization_id FROM survey_campaigns').get().organization_id,'legacy-7');
  assert.equal(sql.prepare('SELECT role FROM organization_members').get().role,'owner');
  assert.equal(JSON.parse(sql.prepare('SELECT answers_json FROM survey_responses').get().answers_json).skills[0],'Plumbing');
});
const code=ts.transpileModule(readFileSync(new URL('../src/utils/shoppingPlan.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {buildShoppingPlan}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
test('shopping uses unitless shortage, needs, package budget and no invented prices',()=>{
  const item=(id,criticality,target=10)=>({id,name:id,category:'Basics',type:'kit',criticality,recommendedAmount:target,currentAmount:0,unit:'items'});
  const readiness={needs:['infant-care'],hazards:['water-outage'],targetDays:14,capabilityScores:{water:0},cookingFuelDays:0};
  const plan=buildShoppingPlan([item('Water',5,100),item('Decorations',1),item('Baby formula',3)],{Water:{packageSize:10,packageCost:4},'Baby formula':{packageSize:1,packageCost:7}},readiness,10);
  assert.equal(plan[0].id,'Water');assert.equal(plan[0].packagesThisTrip,2);assert.equal(plan.find(i=>i.id==='Baby formula').packagesThisTrip,0);assert.equal(plan.find(i=>i.id==='Decorations').estimatedCost,null);
  assert.ok(plan.reduce((sum,i)=>sum+(i.estimatedCost||0),0)<=10);
  assert.equal(buildShoppingPlan([{...item('Full',5),currentAmount:10}],{},readiness,10).length,0);
  assert.equal(buildShoppingPlan([item('Water',5)],{Water:{packageCost:4,packageSize:10}},readiness,0)[0].packagesThisTrip,0);
});
