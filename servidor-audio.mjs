import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());

const INSTANCIAS = [
  'https://' + 'inv.nadeko.net',
  'https://' + 'invidious.nerdvpn.de',
  'https://' + 'invidious.jing.rocks',
  'https://' + 'iv.datura.network',
  'https://' + 'https://privacyredirect.com'
];

app.get('/', (req, res) => res.send('FRONTEALO Audio Bridge OK'));

app.get('/test', async (req, res) => {
  const id = req.query.id || 'dQw4w9WgXcQ';
  const log = [];
  for (const host of INSTANCIAS) {
    try {
      const r = await fetch(`${host}/api/v1/videos/${id}`, { signal: AbortSignal.timeout(5000) });
      if (!r.ok) { log.push(`${host} -> HTTP ${r.status}`); continue; }
      const data = await r.json();
      const audio = (data.adaptiveFormats || []).find(f => f.type?.startsWith('audio/mp4'))
                 || (data.adaptiveFormats || []).find(f => f.type?.startsWith('audio/'));
      log.push(`${host} -> ${audio?.url ? 'OK' : 'Sin audio'}`);
      if (audio?.url) break;
    } catch (e) {
      log.push(`${host} -> Error: ${e.message}`);
    }
  }
  res.type('text/plain').send(log.join('\n'));
});

app.get('/stream', async (req, res) => {
  const id = req.query.id;
  if (!id || !/^[\w-]{11}$/.test(id)) return res.status(400).send('ID inválido');

  for (const host of INSTANCIAS) {
    try {
      const r = await fetch(`${host}/api/v1/videos/${id}`, { signal: AbortSignal.timeout(6000) });
      if (!r.ok) continue;
      const data = await r.json();
      const audio = (data.adaptiveFormats || []).find(f => f.type?.startsWith('audio/mp4'))
                 || (data.adaptiveFormats || []).find(f => f.type?.startsWith('audio/'));
      if (audio?.url) {
        return res.redirect(302, audio.url);
      }
    } catch {}
  }
  res.status(502).send('No se pudo obtener el audio desde las instancias');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Puente de audio activo en puerto', PORT));
