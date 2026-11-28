import { buildSystemPrompt } from './systemPrompt.js';

const PROVIDERS = {
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    keyVar: 'OPENAI_API_KEY',
    models: ['gpt-4.1-mini'],
    limitParam: 'max_completion_tokens',
  },
  gemini: {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    keyVar: 'GEMINI_API_KEY',
    models: ['gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-2.5-flash-lite'],
    limitParam: null,
  },
};
const MAX_HISTORY = 20;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_BODY_SIZE = 200_000;

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY_SIZE) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-MAX_HISTORY)
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_MESSAGE_LENGTH) }));
}

function upstreamErrorMessage(status, code) {
  if (status === 401 || code === 'invalid_api_key') return 'Cheia API nu este validă.';
  if (code === 'insufficient_quota') return 'Contul AI nu are credit disponibil.';
  if (status === 429) return 'Limita de cereri a fost atinsă. Încearcă din nou peste un minut.';
  if (status === 403) return 'Cheia API nu are permisiunea de a folosi serviciul AI.';
  if (status === 404) return 'Niciun model AI configurat nu este disponibil pentru această cheie.';
  return 'Serviciul AI nu este disponibil momentan.';
}

export function createChatHandler(env) {
  const requested = (env.AI_PROVIDER || 'gemini').toLowerCase();
  const providerName = PROVIDERS[requested] ? requested : 'gemini';
  const provider = PROVIDERS[providerName];
  const apiKey = env[provider.keyVar];
  const models = env.AI_MODEL ? [env.AI_MODEL, ...provider.models] : provider.models;
  let workingModel = null;

  const callModel = async (model, history, lang) => {
    const body = {
      model,
      messages: [{ role: 'system', content: buildSystemPrompt(lang) }, ...history],
    };
    if (provider.limitParam) body[provider.limitParam] = 1200;

    const response = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
    const raw = await response.json().catch(() => ({}));
    const data = Array.isArray(raw) ? raw[0] ?? {} : raw;
    return { response, data };
  };

  return async function chatHandler(req, res, next) {
    if (req.url !== '/api/chat') return next();
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });

    if (!apiKey) {
      return sendJson(res, 500, { error: `Serverul nu este configurat (${provider.keyVar} lipsește).` });
    }

    try {
      const { messages, lang: rawLang } = await readJson(req);
      const history = sanitizeMessages(messages);
      const lang = ['ro', 'en', 'it'].includes(rawLang) ? rawLang : 'ro';
      if (!history.length) return sendJson(res, 400, { error: 'Mesajul este gol.' });

      const candidates = workingModel ? [workingModel] : [...new Set(models)];
      let result;
      for (const model of candidates) {
        result = await callModel(model, history, lang);
        const { status } = result.response;
        if (result.response.ok) {
          workingModel = model;
          break;
        }
        console.error(`[chat] ${providerName}/${model} ${status}: ${result.data?.error?.message ?? 'unknown error'}`);
        if (status !== 403 && status !== 404) break;
      }

      const { response: upstream, data } = result;
      if (!upstream.ok) {
        return sendJson(res, 502, { error: upstreamErrorMessage(upstream.status, data?.error?.code) });
      }

      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) return sendJson(res, 502, { error: 'Răspunsul AI este gol.' });

      return sendJson(res, 200, { reply });
    } catch (err) {
      console.error('[chat]', err);
      return sendJson(res, 500, { error: 'Eroare internă. Încearcă din nou.' });
    }
  };
}

export function chatApiPlugin(env) {
  const handler = createChatHandler(env);
  return {
    name: 'chat-api',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
