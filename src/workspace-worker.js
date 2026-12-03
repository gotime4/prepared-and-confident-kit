// Workspace endpoints share the existing verified Google session.
export const workspaceApi = ({ json, cleanText, parseJson, sha256, requireUser }) => {
  const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
  const member = async (env, userId, orgId, admin = false) => {
    const row = await env.DB.prepare('SELECT * FROM organization_members WHERE organization_id = ? AND user_id = ?').bind(orgId, userId).first();
    if (!row || (admin && !['owner', 'admin'].includes(row.role))) fail('Organization access denied', 403);
    return row;
  };
  const audit = (env, orgId, userId, action, target = '') => env.DB.prepare('INSERT INTO organization_audit(id,organization_id,actor_id,action,target_id) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(), orgId, userId, action, target);
  const document = row => ({ id: row.id, kind: row.kind, title: row.title, content: parseJson(row.content_json, {}), revision: row.revision, updatedAt: row.updated_at });
  const route = async (request, env) => {
    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] !== 'api' || !['workspaces', 'organizations', 'invitations', 'helpers'].includes(parts[1])) return null;
    const user = await requireUser(request, env);
    const method = request.method;
    if (parts[1] === 'workspaces' && method === 'GET') {
      const [orgs, prefs, helping, helpers, invitations] = await Promise.all([
        env.DB.prepare('SELECT o.*,m.role FROM organizations o JOIN organization_members m ON m.organization_id=o.id WHERE m.user_id=?').bind(user.id).all(),
        env.DB.prepare('SELECT intent,guided FROM workspace_preferences WHERE user_id=?').bind(user.id).first(),
        env.DB.prepare('SELECT u.id,u.name FROM household_helpers h JOIN users u ON u.id=h.owner_id WHERE h.helper_id=?').bind(user.id).all(),
        env.DB.prepare('SELECT u.id,u.name,u.email FROM household_helpers h JOIN users u ON u.id=h.helper_id WHERE h.owner_id=?').bind(user.id).all(),
        env.DB.prepare('SELECT id,email,role,organization_id,expires_at FROM workspace_invitations WHERE inviter_id=? AND accepted_at IS NULL AND expires_at > ?').bind(user.id,new Date().toISOString()).all(),
      ]);
      return json({ organizations: orgs.results || [], preferences: prefs || { intent: 'household', guided: 0 }, onboardingComplete: !!prefs, helping: helping.results || [], helpers: helpers.results || [], invitations: invitations.results || [] });
    }
    if (parts[1] === 'workspaces' && method === 'PUT') {
      const body = await request.json();
      if (!['household','organization','both'].includes(body.intent)) fail('Choose a workspace preference');
      await env.DB.prepare('INSERT INTO workspace_preferences(user_id,intent,guided) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET intent=excluded.intent,guided=excluded.guided').bind(user.id,body.intent,body.guided ? 1 : 0).run();
      return json({ success: true });
    }
    if (parts[1] === 'organizations' && parts.length === 2 && method === 'POST') {
      const body = await request.json(); const name = cleanText(body.name,120);
      if (!name) fail('Enter an organization name');
      const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM organizations WHERE owner_user_id=?').bind(user.id).first();
      if (count.n >= 10) fail('Organization limit reached');
      const id = crypto.randomUUID();
      await env.DB.batch([
        env.DB.prepare('INSERT INTO organizations(id,name,kind,owner_user_id) VALUES(?,?,?,?)').bind(id,name,['ward','stake','neighborhood','nonprofit','community'].includes(body.kind) ? body.kind : 'community',user.id),
        env.DB.prepare("INSERT INTO organization_members(organization_id,user_id,role) VALUES(?,?,'owner')").bind(id,user.id), audit(env,id,user.id,'organization.created',id),
      ]);
      return json({ id },201);
    }
    if (parts[1] === 'invitations') {
      if (method === 'DELETE' && parts[2]) {
        const invitation = await env.DB.prepare('SELECT * FROM workspace_invitations WHERE id=? AND inviter_id=?').bind(parts[2],user.id).first();
        if (!invitation) fail('Invitation not found',404);
        await env.DB.prepare('DELETE FROM workspace_invitations WHERE id=?').bind(parts[2]).run(); return json({ success: true });
      }
      const body = method === 'POST' ? await request.json() : {};
      if (parts[2] === 'accept' && method === 'POST') {
        const inv = await env.DB.prepare('SELECT * FROM workspace_invitations WHERE token_hash=? AND accepted_at IS NULL AND expires_at > ?').bind(await sha256(String(body.token || '')),new Date().toISOString()).first();
        if (!inv || inv.email.toLowerCase() !== user.email.toLowerCase()) fail('This invitation is expired or belongs to another email address',403);
        const statements = [env.DB.prepare('UPDATE workspace_invitations SET accepted_at=CURRENT_TIMESTAMP WHERE id=?').bind(inv.id)];
        if (inv.organization_id) {
          // Revoking the inviter also invalidates their outstanding invitations.
          await member(env,inv.inviter_id,inv.organization_id,true);
          statements.push(env.DB.prepare('INSERT OR IGNORE INTO organization_members(organization_id,user_id,role) VALUES(?,?,?)').bind(inv.organization_id,user.id,inv.role),audit(env,inv.organization_id,user.id,'member.joined',String(user.id)));
        } else statements.push(env.DB.prepare('INSERT OR IGNORE INTO household_helpers(owner_id,helper_id) VALUES(?,?)').bind(inv.inviter_id,user.id));
        await env.DB.batch(statements); return json({ success: true });
      }
      if (method === 'POST' && parts.length === 2) {
        const email = cleanText(body.email,254).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === user.email.toLowerCase()) fail('Enter another person’s email address');
        const orgId = body.organizationId || null;
        if (orgId) await member(env,user.id,orgId,true);
        const role = orgId ? (body.role === 'admin' ? 'admin' : 'coordinator') : 'helper';
        const pending = await env.DB.prepare('SELECT COUNT(*) AS n FROM workspace_invitations WHERE inviter_id=? AND accepted_at IS NULL AND expires_at > ?').bind(user.id,new Date().toISOString()).first();
        if (pending.n >= 100) fail('Cancel unused invitations before creating more.',429);
        const token = crypto.randomUUID() + crypto.randomUUID(); const id = crypto.randomUUID();
        await env.DB.prepare('INSERT INTO workspace_invitations(id,token_hash,inviter_id,organization_id,email,role,expires_at) VALUES(?,?,?,?,?,?,?)').bind(id,await sha256(token),user.id,orgId,email,role,new Date(Date.now()+7*86400000).toISOString()).run();
        return json({ token, id },201);
      }
    }
    if (parts[1] === 'helpers' && parts[2]) {
      if (method === 'DELETE') { await env.DB.prepare('DELETE FROM household_helpers WHERE owner_id=? AND helper_id=?').bind(user.id,parts[2]).run(); return json({ success: true }); }
      if (method === 'GET') {
        const grant = await env.DB.prepare('SELECT 1 FROM household_helpers WHERE owner_id=? AND helper_id=?').bind(parts[2],user.id).first();
        if (!grant) fail('Household access denied',403);
        const row = await env.DB.prepare('SELECT data FROM user_data WHERE user_id=?').bind(parts[2]).first(); const data = parseJson(row?.data,{});
        const supplies = [...(data.storage || []),...(data.kit || [])].map(({name,currentAmount,recommendedAmount,unit}) => ({name,currentAmount,recommendedAmount,unit}));
        return json({ supplies, tasks: (data.preparedness?.maintenanceTasks || []).map(({title,dueDate,completed}) => ({title,dueDate,completed})) });
      }
    }
    if (parts[1] === 'organizations' && parts[2]) {
      const orgId = parts[2]; const membership = await member(env,user.id,orgId);
      if (parts.length === 3 && method === 'GET') {
        const [org, docs, members, logs, campaigns] = await Promise.all([
          env.DB.prepare('SELECT * FROM organizations WHERE id=?').bind(orgId).first(),
          env.DB.prepare('SELECT * FROM organization_documents WHERE organization_id=? ORDER BY updated_at DESC').bind(orgId).all(),
          env.DB.prepare('SELECT u.id,u.name,u.email,m.role FROM organization_members m JOIN users u ON u.id=m.user_id WHERE organization_id=?').bind(orgId).all(),
          env.DB.prepare('SELECT a.action,a.target_id,a.created_at,u.name AS actor FROM organization_audit a LEFT JOIN users u ON u.id=a.actor_id WHERE organization_id=? ORDER BY a.created_at DESC LIMIT 100').bind(orgId).all(),
          env.DB.prepare('SELECT c.id,c.title,c.status,COUNT(r.id) AS responses FROM survey_campaigns c LEFT JOIN survey_responses r ON r.campaign_id=c.id WHERE c.organization_id=? GROUP BY c.id').bind(orgId).all(),
        ]);
        return json({ organization: org, role: membership.role, documents: (docs.results || []).map(document), members: members.results || [], audit: logs.results || [], campaigns: campaigns.results || [] });
      }
      if (parts[3] === 'documents' && method === 'PUT') {
        const body = await request.json(); const id = parts[4];
        if (!id || !['activity','communication','resource','report'].includes(body.kind)) fail('Document type is invalid');
        const title = cleanText(body.title,200); if (!title) fail('Enter a title');
        if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content) || Object.values(body.content).some(value => typeof value !== 'string')) fail('Document fields must be text');
        const content = JSON.stringify(body.content || {}); if (content.length > 100000) fail('Document is too large');
        const existing = await env.DB.prepare('SELECT * FROM organization_documents WHERE id=?').bind(id).first();
        if (existing && existing.organization_id !== orgId) fail('Document not found',404);
        if (existing) {
          const result = await env.DB.prepare('UPDATE organization_documents SET title=?,content_json=?,revision=revision+1,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND organization_id=? AND revision=?').bind(title,content,user.id,id,orgId,body.revision).run();
          if (!result.meta.changes) fail('This document changed. Reload it before saving your changes.',409);
        } else await env.DB.prepare('INSERT INTO organization_documents(id,organization_id,kind,title,content_json,updated_by) VALUES(?,?,?,?,?,?)').bind(id,orgId,body.kind,title,content,user.id).run();
        await audit(env,orgId,user.id,'document.saved',id).run();
        return json({ document: document(await env.DB.prepare('SELECT * FROM organization_documents WHERE id=?').bind(id).first()) });
      }
      if (parts[3] === 'members' && parts[4] && method === 'DELETE') {
        await member(env,user.id,orgId,true);
        const target = await env.DB.prepare('SELECT role FROM organization_members WHERE organization_id=? AND user_id=?').bind(orgId,parts[4]).first();
        if (!target || target.role === 'owner' || (membership.role !== 'owner' && target.role === 'admin')) fail('Only the owner can remove administrators; the owner cannot be removed',403);
        await env.DB.batch([env.DB.prepare('DELETE FROM organization_members WHERE organization_id=? AND user_id=?').bind(orgId,parts[4]),audit(env,orgId,user.id,'member.removed',parts[4])]);
        return json({ success: true });
      }
      if (parts.length === 3 && method === 'PUT') {
        await member(env,user.id,orgId,true); const body = await request.json(); const days = Number(body.retentionDays);
        if (![90,180,365,730].includes(days) || !cleanText(body.name,120)) fail('Choose a name and valid retention period');
        await env.DB.batch([env.DB.prepare('UPDATE organizations SET name=?,retention_days=? WHERE id=?').bind(cleanText(body.name,120),days,orgId),audit(env,orgId,user.id,'settings.updated',orgId)]); return json({ success: true });
      }
      if (parts[3] === 'retention' && method === 'GET') {
        await member(env,user.id,orgId,true);
        const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM survey_responses r JOIN survey_campaigns c ON c.id=r.campaign_id JOIN organizations o ON o.id=c.organization_id WHERE o.id=? AND julianday(r.submitted_at) < julianday('now') - o.retention_days").bind(orgId).first(); return json({ count: row.count });
      }
      if (parts[3] === 'retention' && method === 'DELETE') {
        await member(env,user.id,orgId,true); const body = await request.json(); if (body.confirm !== 'DELETE EXPIRED RESPONSES') fail('Confirmation required');
        const expired = "SELECT r.id FROM survey_responses r JOIN survey_campaigns c ON c.id=r.campaign_id JOIN organizations o ON o.id=c.organization_id WHERE o.id=? AND julianday(r.submitted_at) < julianday('now') - o.retention_days";
        await env.DB.batch([env.DB.prepare(`DELETE FROM survey_response_followups WHERE response_id IN (${expired})`).bind(orgId),env.DB.prepare(`DELETE FROM survey_responses WHERE id IN (${expired})`).bind(orgId),audit(env,orgId,user.id,'retention.applied',orgId)]); return json({ success: true });
      }
    }
    return json({ error: 'Not found' },404);
  };
  return { route, member, audit };
};
