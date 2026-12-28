// Shared request store using Vercel KV (Upstash-compatible).
// Setup: install @vercel/kv, then set env vars KV_REST_API_URL & KV_REST_API_TOKEN
// (Vercel Dashboard → Storage → create KV database → "Connect to project").
import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const type = req.query.type; // 'shoe' | 'cabin' | 'all'
      const keys = type === 'cabin' ? ['cabinRequests'] : type === 'shoe' ? ['shoeRequests'] : ['shoeRequests', 'cabinRequests'];
      const lists = await Promise.all(keys.map(k => kv.get(k)));
      const all = lists.flat().filter(Boolean).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      return res.status(200).json({ ok: true, requests: all });
    }

    if (req.method === 'POST') {
      const { type, pairs, services, date, notes } = req.body || {};
      if (!['shoe', 'cabin'].includes(type)) return res.status(400).json({ ok: false, error: 'type must be shoe or cabin' });
      if (!date || new Date(date) < new Date()) return res.status(400).json({ ok: false, error: 'date must be in the future' });
      if (type === 'shoe' && !(Number(pairs) >= 1 && Number(pairs) <= 50))
        return res.status(400).json({ ok: false, error: 'pairs must be 1-50' });
      if (type === 'cabin' && !(Array.isArray(services) && services.length))
        return res.status(400).json({ ok: false, error: 'select at least one service' });

      const key = type + 'Requests';
      const reqs = (await kv.get(key)) || [];
      const entry = {
        id: crypto.randomUUID(), type, pairs: type === 'shoe' ? Number(pairs) : undefined,
        services: type === 'cabin' ? services : undefined, date, notes: String(notes || '').slice(0, 1000),
        status: 'Pending', created: new Date().toISOString()
      };
      reqs.push(entry);
      await kv.set(key, reqs);
      return res.status(201).json({ ok: true, request: entry });
    }

    if (req.method === 'PATCH') {
      const { id, action } = req.body || {};
      if (!id || action !== 'accept') return res.status(400).json({ ok: false, error: 'id and action=accept required' });
      // Simple shared cleaner key (replace with real auth for production)
      if (req.headers['x-cleaner-key'] !== (process.env.CLEANER_KEY || 'clean2026'))
        return res.status(401).json({ ok: false, error: 'cleaner auth failed' });

      for (const key of ['shoeRequests', 'cabinRequests']) {
        const reqs = (await kv.get(key)) || [];
        const entry = reqs.find(r => r.id === id && r.status === 'Pending');
        if (entry) {
          entry.status = 'Accepted';
          entry.acceptedAt = new Date().toISOString();
          await kv.set(key, reqs);
          const history = (await kv.get('history')) || [];
          history.push(entry);
          await kv.set('history', history);
          return res.status(200).json({ ok: true, request: entry });
        }
      }
      return res.status(404).json({ ok: false, error: 'pending request not found' });
    }

    return res.status(405).json({ ok: false, error: 'method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: 'KV not configured? Add KV_REST_API_URL and KV_REST_API_TOKEN env vars' });
  }
}
