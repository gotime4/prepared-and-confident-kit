/**
 * RelianceHQ authentication and household-data API.
 *
 * Authentication is Google-only. The browser receives a Google ID token and
 * sends it here, where its signature and claims are verified before a local
 * session is created.
 */

import { workspaceApi } from './workspace-worker.js';
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const SESSION_LIFETIME_DAYS = 7;
const MAX_DATA_BYTES = 1_000_000;
const MAX_SURVEY_QUESTIONS = 40;
const MAX_SURVEY_CAMPAIGNS_PER_USER = 100;
const SURVEY_QUESTION_TYPES = new Set([
  'short_text',
  'long_text',
  'single_choice',
  'multiple_choice',
  'rating',
  'yes_no',
  'contact_info',
]);

let cachedGoogleKeys = null;
let googleKeysExpireAt = 0;

const json = (body, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });

const base64UrlToBytes = (value) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
};

const decodeJsonSegment = (value) => {
  const bytes = base64UrlToBytes(value);
  return JSON.parse(new TextDecoder().decode(bytes));
};

const bytesToBase64Url = (bytes) => {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const sha256 = async (value) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

const generateSessionToken = () => {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
};

const getGoogleKeys = async () => {
  if (cachedGoogleKeys && Date.now() < googleKeysExpireAt) {
    return cachedGoogleKeys;
  }

  const response = await fetch(GOOGLE_JWKS_URL);
  if (!response.ok) {
    throw new Error('Unable to retrieve Google signing keys');
  }

  const data = await response.json();
  cachedGoogleKeys = data.keys || [];

  const cacheControl = response.headers.get('Cache-Control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  googleKeysExpireAt = Date.now() + maxAgeSeconds * 1000;

  return cachedGoogleKeys;
};

const verifyGoogleIdToken = async (credential, clientId) => {
  if (!credential || !clientId) {
    throw new Error('Google authentication is not configured');
  }

  const parts = credential.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Google credential');
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = decodeJsonSegment(encodedHeader);
  const payload = decodeJsonSegment(encodedPayload);

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Google credential');
  }

  const keys = await getGoogleKeys();
  const signingKey = keys.find((key) => key.kid === header.kid && key.kty === 'RSA');
  if (!signingKey) {
    cachedGoogleKeys = null;
    googleKeysExpireAt = 0;
    throw new Error('Google signing key was not found');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    signingKey,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  const isValidSignature = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    base64UrlToBytes(encodedSignature),
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`),
  );

  if (!isValidSignature) {
    throw new Error('Invalid Google credential signature');
  }

  const now = Math.floor(Date.now() / 1000);
  const validIssuer =
    payload.iss === 'https://accounts.google.com' || payload.iss === 'accounts.google.com';
  const validAudience = Array.isArray(payload.aud)
    ? payload.aud.includes(clientId)
    : payload.aud === clientId;

  if (
    !validIssuer ||
    !validAudience ||
    typeof payload.exp !== 'number' ||
    payload.exp <= now ||
    (typeof payload.iat === 'number' && payload.iat > now + 300) ||
    payload.email_verified !== true ||
    !payload.sub ||
    !payload.email
  ) {
    throw new Error('Invalid Google credential claims');
  }

  return {
    googleSub: String(payload.sub),
    email: String(payload.email).trim().toLowerCase(),
    name: String(payload.name || payload.email.split('@')[0]).trim(),
    avatarUrl: payload.picture ? String(payload.picture) : null,
  };
};

const getBearerToken = (request) => {
  const header = request.headers.get('Authorization');
  return header?.startsWith('Bearer ') ? header.slice(7) : null;
};

const validateSession = async (env, rawToken) => {
  if (!rawToken) return null;

  const tokenHash = await sha256(rawToken);
  const session = await env.DB.prepare(
    `SELECT users.id, users.email, users.name, users.avatar_url
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = ? AND sessions.expiration > ?`,
  )
    .bind(tokenHash, new Date().toISOString())
    .first();

  return session || null;
};

const createSession = async (env, userId) => {
  const rawToken = generateSessionToken();
  const tokenHash = await sha256(rawToken);
  const expiration = new Date();
  expiration.setDate(expiration.getDate() + SESSION_LIFETIME_DAYS);

  await env.DB.prepare('DELETE FROM sessions WHERE expiration <= ?')
    .bind(new Date().toISOString())
    .run();
  await env.DB.prepare(
    'INSERT INTO sessions (token, user_id, expiration) VALUES (?, ?, ?)',
  )
    .bind(tokenHash, userId, expiration.toISOString())
    .run();

  return rawToken;
};

const ensureUserData = async (env, userId) => {
  const existing = await env.DB.prepare('SELECT id FROM user_data WHERE user_id = ?')
    .bind(userId)
    .first();

  if (!existing) {
    await env.DB.prepare('INSERT INTO user_data (user_id, data) VALUES (?, ?)')
      .bind(
        userId,
        JSON.stringify({
          kit: [],
          storage: [],
          peopleCount: 1,
          kitPeopleCount: 1,
        }),
      )
      .run();
  }
};

const handleGoogleLogin = async (request, env) => {
  try {
    const { credential } = await request.json();
    const identity = await verifyGoogleIdToken(credential, env.GOOGLE_CLIENT_ID);

    let user = await env.DB.prepare(
      'SELECT id, email, name, avatar_url FROM users WHERE google_sub = ?',
    )
      .bind(identity.googleSub)
      .first();

    if (!user) {
      user = await env.DB.prepare(
        'SELECT id, email, name, avatar_url FROM users WHERE lower(email) = lower(?)',
      )
        .bind(identity.email)
        .first();
    }

    if (user) {
      await env.DB.prepare(
        `UPDATE users
         SET google_sub = ?, email = ?, name = ?, avatar_url = ?
         WHERE id = ?`,
      )
        .bind(
          identity.googleSub,
          identity.email,
          identity.name,
          identity.avatarUrl,
          user.id,
        )
        .run();
    } else {
      user = await env.DB.prepare(
        `INSERT INTO users (email, password, name, google_sub, avatar_url)
         VALUES (?, ?, ?, ?, ?)
         RETURNING id, email, name, avatar_url`,
      )
        .bind(
          identity.email,
          `disabled-google-login:${identity.googleSub}`,
          identity.name,
          identity.googleSub,
          identity.avatarUrl,
        )
        .first();
    }

    await ensureUserData(env, user.id);
    const token = await createSession(env, user.id);

    return json({
      success: true,
      token,
      user: {
        id: String(user.id),
        email: identity.email,
        name: identity.name,
        avatarUrl: identity.avatarUrl,
      },
    });
  } catch (error) {
    console.error('Google authentication failed:', error);
    return json({ error: 'Google sign-in could not be verified' }, 401);
  }
};

const handleGetData = async (request, env) => {
  const user = await validateSession(env, getBearerToken(request));
  if (!user) return json({ error: 'Unauthorized' }, 401);

  const userData = await env.DB.prepare('SELECT data FROM user_data WHERE user_id = ?')
    .bind(user.id)
    .first();

  let savedData = {};
  try {
    savedData = userData?.data ? JSON.parse(userData.data) : {};
  } catch (error) {
    console.error('Unable to parse user data:', error);
  }

  return json({
    ...savedData,
    success: true,
    user: {
      id: String(user.id),
      email: user.email,
      name: user.name,
      avatarUrl: user.avatar_url || null,
    },
  });
};

const handlePostData = async (request, env) => {
  const user = await validateSession(env, getBearerToken(request));
  if (!user) return json({ error: 'Unauthorized' }, 401);

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_DATA_BYTES) {
    return json({ error: 'Saved data is too large' }, 413);
  }

  const data = await request.json();
  const serialized = JSON.stringify(data);
  if (new TextEncoder().encode(serialized).byteLength > MAX_DATA_BYTES) {
    return json({ error: 'Saved data is too large' }, 413);
  }

  const existing = await env.DB.prepare('SELECT id FROM user_data WHERE user_id = ?')
    .bind(user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      'UPDATE user_data SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
    )
      .bind(serialized, user.id)
      .run();
  } else {
    await env.DB.prepare('INSERT INTO user_data (user_id, data) VALUES (?, ?)')
      .bind(user.id, serialized)
      .run();
  }

  return json({ success: true, message: 'Data saved successfully' });
};

const cleanText = (value, maxLength = 500) =>
  String(value || '').replace(/\s+/g, ' ').trim().slice(0, maxLength);

const cleanAttribution = (value, fallback = '') => {
  const cleaned = cleanText(value, 80).replace(/[^a-zA-Z0-9 _.-]/g, '');
  return cleaned || fallback;
};

const parseJson = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

// SQLite CURRENT_TIMESTAMP values are UTC but omit a timezone marker. Browsers
// otherwise interpret strings like "2026-11-02 03:26:00" as local time.
const serializeUtcTimestamp = (value) => {
  if (!value) return value;
  const timestamp = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(timestamp)) {
    return `${timestamp.replace(' ', 'T')}Z`;
  }
  return timestamp;
};

const defaultSurveySettings = {
  confirmationMessage: 'Thank you. Your response has been recorded.',
  privacyNote: 'Responses are shared with the campaign’s authorized organization team. Do not include private welfare, medical, or financial details.',
  allowMultipleResponses: false,
};

const normalizeSurveyInput = (input) => {
  const title = cleanText(input?.title, 140);
  if (!title) throw new Error('A campaign title is required');

  const status = ['draft', 'active', 'closed'].includes(input?.status) ? input.status : 'draft';
  const sourceQuestions = Array.isArray(input?.questions) ? input.questions : [];
  if (sourceQuestions.length > MAX_SURVEY_QUESTIONS) {
    throw new Error(`Campaigns may contain up to ${MAX_SURVEY_QUESTIONS} questions`);
  }

  const seenIds = new Set();
  const questions = sourceQuestions.map((question, index) => {
    const type = SURVEY_QUESTION_TYPES.has(question?.type) ? question.type : 'short_text';
    const prompt = cleanText(question?.prompt, 500);
    if (!prompt) throw new Error(`Question ${index + 1} needs a prompt`);
    let id = cleanText(question?.id, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id || seenIds.has(id)) id = crypto.randomUUID();
    seenIds.add(id);

    let options;
    if (type === 'single_choice' || type === 'multiple_choice') {
      options = [...new Set((Array.isArray(question?.options) ? question.options : [])
        .map((option) => cleanText(option, 160))
        .filter(Boolean))].slice(0, 20);
      if (options.length < 2) throw new Error(`Question ${index + 1} needs at least two choices`);
    }

    return {
      id,
      type,
      prompt,
      description: cleanText(question?.description, 500),
      required: type === 'contact_info' ? true : Boolean(question?.required),
      ...(options ? { options } : {}),
      ...(options ? { allowOther: Boolean(question?.allowOther) } : {}),
    };
  });

  if (status === 'active' && questions.length === 0) {
    throw new Error('Add at least one question before opening a campaign');
  }

  const settings = {
    confirmationMessage: cleanText(input?.settings?.confirmationMessage, 500) || defaultSurveySettings.confirmationMessage,
    privacyNote: cleanText(input?.settings?.privacyNote, 800) || defaultSurveySettings.privacyNote,
    allowMultipleResponses: Boolean(input?.settings?.allowMultipleResponses),
  };

  const opensAt = input?.opensAt ? new Date(input.opensAt).toISOString() : null;
  const closesAt = input?.closesAt ? new Date(input.closesAt).toISOString() : null;
  if (opensAt && closesAt && new Date(closesAt) <= new Date(opensAt)) {
    throw new Error('The close date must be after the open date');
  }

  return {
    title,
    description: cleanText(input?.description, 2000),
    audience: cleanText(input?.audience, 240),
    status,
    questions,
    settings,
    opensAt,
    closesAt,
  };
};

const serializeCampaign = (row) => ({
  id: row.id,
  organizationId: row.organization_id,
  slug: row.slug,
  title: row.title,
  description: row.description || '',
  audience: row.audience || '',
  status: row.status,
  questions: parseJson(row.questions_json, []),
  settings: { ...defaultSurveySettings, ...parseJson(row.settings_json, {}) },
  opensAt: serializeUtcTimestamp(row.opens_at) || null,
  closesAt: serializeUtcTimestamp(row.closes_at) || null,
  createdAt: serializeUtcTimestamp(row.created_at),
  updatedAt: serializeUtcTimestamp(row.updated_at),
  ...(row.response_count !== undefined ? { responseCount: Number(row.response_count || 0) } : {}),
});

const createSurveySlug = (title) => {
  const base = cleanText(title, 60)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42) || 'survey';
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
};

const requireSurveyUser = async (request, env) => {
  const user = await validateSession(env, getBearerToken(request));
  if (!user) throw Object.assign(new Error('Unauthorized'), { status: 401 });
  return user;
};

const workspaces = workspaceApi({ json, cleanText, parseJson, sha256, requireUser: requireSurveyUser });
const requestOrganization = async (request, env, userId) => {
  const id = request.headers.get('X-Organization-Id');
  if (!id) throw Object.assign(new Error('Choose an organization workspace'), { status: 403 });
  await workspaces.member(env,userId,id);
  return id;
};

const getOwnedCampaignRow = async (env, userId, id) => env.DB.prepare(
  `SELECT survey_campaigns.*,
          (SELECT COUNT(*) FROM survey_responses WHERE campaign_id = survey_campaigns.id) AS response_count
   FROM survey_campaigns
   WHERE survey_campaigns.id = ? AND EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id=survey_campaigns.organization_id AND m.user_id=?)`,
).bind(id, userId).first();

const handleListSurveys = async (request, env) => {
  const user = await requireSurveyUser(request, env);
  const organizationId = await requestOrganization(request,env,user.id);
  const result = await env.DB.prepare(
    `SELECT survey_campaigns.*,
            COUNT(survey_responses.id) AS response_count
     FROM survey_campaigns
     LEFT JOIN survey_responses ON survey_responses.campaign_id = survey_campaigns.id
     WHERE survey_campaigns.organization_id = ?
     GROUP BY survey_campaigns.id
     ORDER BY survey_campaigns.updated_at DESC`,
  ).bind(organizationId).all();
  return json({ campaigns: (result.results || []).map(serializeCampaign) });
};

const handleCreateSurvey = async (request, env) => {
  const user = await requireSurveyUser(request, env);
  const organizationId = await requestOrganization(request,env,user.id);
  const countRow = await env.DB.prepare('SELECT COUNT(*) AS count FROM survey_campaigns WHERE owner_user_id = ?')
    .bind(user.id)
    .first();
  if (Number(countRow?.count || 0) >= MAX_SURVEY_CAMPAIGNS_PER_USER) {
    return json({ error: 'Campaign limit reached. Close or export existing campaigns before creating more.' }, 409);
  }

  let normalized;
  try {
    normalized = normalizeSurveyInput(await request.json());
  } catch (error) {
    return json({ error: error.message || 'Campaign details are invalid' }, 400);
  }

  const id = crypto.randomUUID();
  const slug = createSurveySlug(normalized.title);
  await env.DB.prepare(
    `INSERT INTO survey_campaigns
      (id, owner_user_id, slug, title, description, audience, status, questions_json, settings_json, opens_at, closes_at, organization_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    id,
    user.id,
    slug,
    normalized.title,
    normalized.description,
    normalized.audience,
    normalized.status,
    JSON.stringify(normalized.questions),
    JSON.stringify(normalized.settings),
    normalized.opensAt,
    normalized.closesAt,
    organizationId,
  ).run();

  await workspaces.audit(env,organizationId,user.id,'survey.created',id).run();

  return json({ campaign: serializeCampaign(await getOwnedCampaignRow(env, user.id, id)) }, 201);
};

const handleGetSurvey = async (request, env, id) => {
  const user = await requireSurveyUser(request, env);
  const row = await getOwnedCampaignRow(env, user.id, id);
  if (!row) return json({ error: 'Campaign not found' }, 404);
  return json({ campaign: serializeCampaign(row) });
};

const handleUpdateSurvey = async (request, env, id) => {
  const user = await requireSurveyUser(request, env);
  const existing = await getOwnedCampaignRow(env, user.id, id);
  if (!existing) return json({ error: 'Campaign not found' }, 404);

  let normalized;
  try {
    normalized = normalizeSurveyInput(await request.json());
  } catch (error) {
    return json({ error: error.message || 'Campaign details are invalid' }, 400);
  }

  await env.DB.prepare(
    `UPDATE survey_campaigns
     SET title = ?, description = ?, audience = ?, status = ?, questions_json = ?, settings_json = ?,
         opens_at = ?, closes_at = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND organization_id = ?`,
  ).bind(
    normalized.title,
    normalized.description,
    normalized.audience,
    normalized.status,
    JSON.stringify(normalized.questions),
    JSON.stringify(normalized.settings),
    normalized.opensAt,
    normalized.closesAt,
    id,
    existing.organization_id,
  ).run();
  await workspaces.audit(env,existing.organization_id,user.id,'survey.updated',id).run();
  return json({ campaign: serializeCampaign(await getOwnedCampaignRow(env, user.id, id)) });
};

const handleSurveyResults = async (request, env, id) => {
  const user = await requireSurveyUser(request, env);
  const campaign = await getOwnedCampaignRow(env, user.id, id);
  if (!campaign) return json({ error: 'Campaign not found' }, 404);

  const result = await env.DB.prepare(
    `SELECT r.id, r.answers_json, r.source, r.channel, r.completion_seconds, r.submitted_at,
            f.status AS followup_status, f.assigned_to, f.notes, f.next_follow_up,
            f.updated_at AS followup_updated_at
     FROM survey_responses r
     LEFT JOIN survey_response_followups f ON f.response_id = r.id
     WHERE r.campaign_id = ? ORDER BY r.submitted_at DESC LIMIT 5000`,
  ).bind(id).all();
  const responses = (result.results || []).map((row) => ({
    id: row.id,
    answers: parseJson(row.answers_json, {}),
    source: row.source || 'direct',
    channel: row.channel || '',
    completionSeconds: row.completion_seconds === null ? null : Number(row.completion_seconds),
    submittedAt: serializeUtcTimestamp(row.submitted_at),
    followUp: {
      status: row.followup_status || 'new',
      assignedTo: row.assigned_to || '',
      notes: row.notes || '',
      nextFollowUp: serializeUtcTimestamp(row.next_follow_up) || null,
      updatedAt: serializeUtcTimestamp(row.followup_updated_at) || null,
    },
  }));
  await workspaces.audit(env,campaign.organization_id,user.id,'survey.responses_viewed',id).run();
  return json({ campaign: serializeCampaign(campaign), responses });
};

const surveyFollowUpStatuses = new Set(['new', 'review', 'planned', 'contacted', 'resolved', 'no_action']);

const handleUpdateSurveyResponseFollowUp = async (request, env, campaignId, responseId) => {
  const user = await requireSurveyUser(request, env);
  const response = await env.DB.prepare(
    `SELECT r.id,c.organization_id FROM survey_responses r
     JOIN survey_campaigns c ON c.id = r.campaign_id
     WHERE r.id = ? AND r.campaign_id = ? AND EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id=c.organization_id AND m.user_id=?)`,
  ).bind(responseId, campaignId, user.id).first();
  if (!response) return json({ error: 'Response not found' }, 404);

  const body = await request.json();
  const status = cleanText(body.status, 32) || 'new';
  if (!surveyFollowUpStatuses.has(status)) return json({ error: 'Follow-up status is invalid' }, 400);
  const assignedTo = cleanText(body.assignedTo, 160);
  const notes = cleanText(body.notes, 3000);
  let nextFollowUp = null;
  if (body.nextFollowUp) {
    const parsedDate = new Date(body.nextFollowUp);
    if (Number.isNaN(parsedDate.getTime())) return json({ error: 'Follow-up date is invalid' }, 400);
    nextFollowUp = parsedDate.toISOString();
  }

  await env.DB.prepare(
    `INSERT INTO survey_response_followups
      (response_id, campaign_id, status, assigned_to, notes, next_follow_up, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(response_id) DO UPDATE SET
       status = excluded.status,
       assigned_to = excluded.assigned_to,
       notes = excluded.notes,
       next_follow_up = excluded.next_follow_up,
       updated_at = CURRENT_TIMESTAMP`,
  ).bind(responseId, campaignId, status, assignedTo, notes, nextFollowUp).run();
  await workspaces.audit(env,response.organization_id,user.id,'survey.followup_updated',responseId).run();

  const saved = await env.DB.prepare(
    `SELECT status, assigned_to, notes, next_follow_up, updated_at
     FROM survey_response_followups WHERE response_id = ?`,
  ).bind(responseId).first();
  return json({
    followUp: {
      status: saved.status,
      assignedTo: saved.assigned_to || '',
      notes: saved.notes || '',
      nextFollowUp: serializeUtcTimestamp(saved.next_follow_up) || null,
      updatedAt: serializeUtcTimestamp(saved.updated_at) || null,
    },
  });
};

const makeQuestion = (type, prompt, required = false, options) => ({
  id: crypto.randomUUID(),
  type,
  prompt,
  required,
  ...(options ? { options } : {}),
});

const handleSurveyFromBrief = async (request, env) => {
  const user = await requireSurveyUser(request, env);
  await requestOrganization(request,env,user.id);
  const { brief } = await request.json();
  const safeBrief = cleanText(brief, 2000);
  if (safeBrief.length < 12) return json({ error: 'Describe the purpose, audience, and decision this survey should support.' }, 400);
  const lower = safeBrief.toLowerCase();
  const isEvent = /event|activity|meeting|fireside|class/.test(lower);
  const isPreparedness = /prepared|emergency|food|water|storage/.test(lower);
  const isCourse = /course|group|class|facilitat/.test(lower);
  const audience = /bishopric/.test(lower) ? 'Bishopric' : /elders|quorum/.test(lower) ? "Elders' quorum" : /relief society/.test(lower) ? 'Relief Society' : 'Ward or community members';

  const questions = [
    makeQuestion('single_choice', 'How useful is this topic to you right now?', true, ['Very useful', 'Somewhat useful', 'Not sure yet', 'Not useful right now']),
    makeQuestion('multiple_choice', 'Which areas would be most helpful?', true,
      isPreparedness
        ? ['Water storage', 'Food and meal planning', 'Emergency communication', 'Power and cooking', 'Family emergency plans', 'Hands-on practice']
        : isCourse
          ? ['Personal finances', 'Finding a better job', 'Education', 'Emotional resilience', 'Starting or growing a business']
          : ['Practical instruction', 'Hands-on practice', 'Local resources', 'Discussion', 'Take-home guide']),
    makeQuestion('single_choice', isEvent ? 'When would you be most likely to participate?' : 'How would you prefer to receive help?', false,
      isEvent ? ['Weeknight', 'Saturday morning', 'Sunday after meetings', 'Online or self-paced'] : ['Short newsletter', 'One-time activity', 'Small group', 'Private self-guided tool']),
    makeQuestion('rating', 'How confident are you about your next step today?', false),
    makeQuestion('long_text', 'What would make this most useful for you or your household?', false),
  ];

  return json({
    draft: {
      title: cleanText(safeBrief.split(/[.!?]/)[0], 90) || 'Community feedback',
      description: 'A short, voluntary survey to help organizers choose useful next steps and resources.',
      audience,
      status: 'draft',
      questions,
      settings: defaultSurveySettings,
      opensAt: null,
      closesAt: null,
    },
  });
};

const campaignIsOpen = (campaign) => {
  const now = Date.now();
  return campaign.status === 'active'
    && (!campaign.opens_at || new Date(campaign.opens_at).getTime() <= now)
    && (!campaign.closes_at || new Date(campaign.closes_at).getTime() > now);
};

const handleGetPublicSurvey = async (_request, env, slug) => {
  const row = await env.DB.prepare(
    `SELECT id, slug, title, description, audience, status, questions_json, settings_json,
            opens_at, closes_at, created_at, updated_at
     FROM survey_campaigns WHERE slug = ?`,
  ).bind(slug).first();
  if (!row) return json({ error: 'Survey not found' }, 404);
  if (!campaignIsOpen(row)) return json({ error: row.status === 'closed' ? 'This survey is closed.' : 'This survey is not accepting responses.' }, 410);
  return json({ campaign: serializeCampaign(row) });
};

const normalizePublicAnswers = (questions, incomingAnswers) => {
  const answers = {};
  const otherPrefix = 'Other: ';
  for (const question of questions) {
    const value = incomingAnswers?.[question.id];
    let normalized = null;
    if (question.type === 'short_text' || question.type === 'long_text') {
      normalized = cleanText(value, question.type === 'long_text' ? 3000 : 500);
    } else if (question.type === 'contact_info') {
      const legacyName = typeof value === 'string' ? value : '';
      const name = cleanText(value?.name ?? legacyName, 160);
      const email = cleanText(value?.email, 254).toLowerCase();
      const phone = cleanText(value?.phone, 40);
      if (!name) throw new Error(`Please enter a name for: ${question.prompt}`);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address');
      normalized = { name, email, phone };
    } else if (question.type === 'single_choice') {
      if (question.options?.includes(value)) normalized = value;
      else if (question.allowOther && typeof value === 'string' && value.startsWith(otherPrefix)) {
        const writeIn = cleanText(value.slice(otherPrefix.length), 160);
        normalized = writeIn ? `${otherPrefix}${writeIn}` : '';
      } else normalized = '';
    } else if (question.type === 'multiple_choice') {
      const selected = [];
      for (const item of Array.isArray(value) ? value : []) {
        if (question.options?.includes(item)) selected.push(item);
        else if (question.allowOther && typeof item === 'string' && item.startsWith(otherPrefix)) {
          const writeIn = cleanText(item.slice(otherPrefix.length), 160);
          if (writeIn) selected.push(`${otherPrefix}${writeIn}`);
        }
      }
      normalized = [...new Set(selected)];
    } else if (question.type === 'rating') {
      const number = Number(value);
      normalized = Number.isInteger(number) && number >= 1 && number <= 5 ? number : null;
    } else if (question.type === 'yes_no') {
      normalized = typeof value === 'boolean' ? value : null;
    }

    const isEmpty = normalized === null || normalized === '' || (Array.isArray(normalized) && normalized.length === 0);
    if (question.required && isEmpty) throw new Error(`Please answer: ${question.prompt}`);
    if (!isEmpty) answers[question.id] = normalized;
  }
  return answers;
};

const handleSubmitPublicSurvey = async (request, env, slug) => {
  const row = await env.DB.prepare('SELECT * FROM survey_campaigns WHERE slug = ?').bind(slug).first();
  if (!row) return json({ error: 'Survey not found' }, 404);
  if (!campaignIsOpen(row)) return json({ error: 'This survey is not accepting responses.' }, 410);

  const body = await request.json();
  if (body.website) return json({ success: true, message: defaultSurveySettings.confirmationMessage });
  const questions = parseJson(row.questions_json, []);
  let answers;
  try {
    answers = normalizePublicAnswers(questions, body.answers || {});
  } catch (error) {
    return json({ error: error.message || 'Please review the required questions.' }, 400);
  }

  const started = new Date(body.startedAt).getTime();
  const completionSeconds = Number.isFinite(started)
    ? Math.max(0, Math.min(86400, Math.round((Date.now() - started) / 1000)))
    : null;
  const source = cleanAttribution(body.source, 'direct');
  const channel = cleanAttribution(body.channel);
  await env.DB.prepare(
    `INSERT INTO survey_responses
      (id, campaign_id, answers_json, source, channel, completion_seconds)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).bind(crypto.randomUUID(), row.id, JSON.stringify(answers), source, channel, completionSeconds).run();
  const settings = { ...defaultSurveySettings, ...parseJson(row.settings_json, {}) };
  return json({ success: true, message: settings.confirmationMessage }, 201);
};

const handleLogout = async (request, env) => {
  const rawToken = getBearerToken(request);
  if (rawToken) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?')
      .bind(await sha256(rawToken))
      .run();
  }
  return json({ success: true });
};

const handleDeleteAccount = async (request, env) => {
  const user = await validateSession(env, getBearerToken(request));
  if (!user) return json({ error: 'Unauthorized' }, 401);

  const shared = await env.DB.prepare('SELECT COUNT(*) AS n FROM organizations o JOIN organization_members m ON m.organization_id=o.id WHERE o.owner_user_id=? AND m.user_id<>?').bind(user.id,user.id).first();
  if (shared.n) return json({ error: 'Remove other members from organizations you own before deleting your account.' },409);

  await env.DB.batch([
    env.DB.prepare('DELETE FROM workspace_invitations WHERE inviter_id=?').bind(user.id),
    env.DB.prepare('DELETE FROM organization_documents WHERE organization_id IN (SELECT id FROM organizations WHERE owner_user_id=?)').bind(user.id),
    env.DB.prepare('UPDATE organization_documents SET updated_by=(SELECT owner_user_id FROM organizations WHERE id=organization_id) WHERE updated_by=?').bind(user.id),
    env.DB.prepare('UPDATE survey_campaigns SET owner_user_id=(SELECT owner_user_id FROM organizations WHERE id=organization_id) WHERE owner_user_id=? AND organization_id NOT IN (SELECT id FROM organizations WHERE owner_user_id=?)').bind(user.id,user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM user_data WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM survey_response_followups WHERE campaign_id IN (SELECT id FROM survey_campaigns WHERE owner_user_id = ?)').bind(user.id),
    env.DB.prepare('DELETE FROM survey_responses WHERE campaign_id IN (SELECT id FROM survey_campaigns WHERE owner_user_id = ?)').bind(user.id),
    env.DB.prepare('DELETE FROM survey_campaigns WHERE owner_user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM organizations WHERE owner_user_id=?').bind(user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);

  return json({ success: true, message: 'Account deleted successfully' });
};

const getCorsHeaders = (request, env) => {
  const defaults = [
    'http://localhost:8080',
    'http://127.0.0.1:8080',
    'https://reliancehq.com',
    'https://www.reliancehq.com',
    'https://prepared-and-confident-kit.pages.dev',
  ];
  const configured = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const allowedOrigins = [...new Set([...defaults, ...configured])];
  const origin = request.headers.get('Origin');

  return {
    'Access-Control-Allow-Origin': allowedOrigins.includes(origin) ? origin : allowedOrigins[0],
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Organization-Id',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
};

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    let response;

    try {
      const workspaceResponse = await workspaces.route(request,env);
      if (workspaceResponse) {
        response = workspaceResponse;
      } else if (url.pathname === '/api/auth/google' && request.method === 'POST') {
        response = await handleGoogleLogin(request, env);
      } else if (url.pathname === '/api/data' && request.method === 'GET') {
        response = await handleGetData(request, env);
      } else if (url.pathname === '/api/data' && request.method === 'POST') {
        response = await handlePostData(request, env);
      } else if (url.pathname === '/api/surveys/from-brief' && request.method === 'POST') {
        response = await handleSurveyFromBrief(request, env);
      } else if (url.pathname === '/api/surveys' && request.method === 'GET') {
        response = await handleListSurveys(request, env);
      } else if (url.pathname === '/api/surveys' && request.method === 'POST') {
        response = await handleCreateSurvey(request, env);
      } else if (/^\/api\/surveys\/[^/]+\/results$/.test(url.pathname) && request.method === 'GET') {
        response = await handleSurveyResults(request, env, decodeURIComponent(url.pathname.split('/')[3]));
      } else if (/^\/api\/surveys\/[^/]+\/responses\/[^/]+\/follow-up$/.test(url.pathname) && request.method === 'PUT') {
        response = await handleUpdateSurveyResponseFollowUp(
          request,
          env,
          decodeURIComponent(url.pathname.split('/')[3]),
          decodeURIComponent(url.pathname.split('/')[5]),
        );
      } else if (/^\/api\/surveys\/[^/]+$/.test(url.pathname) && request.method === 'GET') {
        response = await handleGetSurvey(request, env, decodeURIComponent(url.pathname.split('/')[3]));
      } else if (/^\/api\/surveys\/[^/]+$/.test(url.pathname) && request.method === 'PUT') {
        response = await handleUpdateSurvey(request, env, decodeURIComponent(url.pathname.split('/')[3]));
      } else if (/^\/api\/public\/surveys\/[^/]+\/responses$/.test(url.pathname) && request.method === 'POST') {
        response = await handleSubmitPublicSurvey(request, env, decodeURIComponent(url.pathname.split('/')[4]));
      } else if (/^\/api\/public\/surveys\/[^/]+$/.test(url.pathname) && request.method === 'GET') {
        response = await handleGetPublicSurvey(request, env, decodeURIComponent(url.pathname.split('/')[4]));
      } else if (url.pathname === '/api/logout' && request.method === 'POST') {
        response = await handleLogout(request, env);
      } else if (
        url.pathname === '/api/delete-account' &&
        (request.method === 'POST' || request.method === 'DELETE')
      ) {
        response = await handleDeleteAccount(request, env);
      } else {
        response = json({ error: 'Not found' }, 404);
      }
    } catch (error) {
      if (!error.status || error.status >= 500) console.error('API request failed:', error);
      response = json({ error: error.status && error.status < 500 ? error.message : 'Internal server error' }, error.status || 500);
    }

    const headers = new Headers(response.headers);
    Object.entries(corsHeaders).forEach(([key, value]) => headers.set(key, value));
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'no-referrer');

    return new Response(response.body, {
      status: response.status,
      headers,
    });
  },
};
