import express from 'express';
import cors from 'cors';
import { spawn, execFile } from 'child_process';

const app = express();
app.use(cors());

app.get('/', (req, res) => res.send('FRONTEALO Audio Bridge OK'));

// Ruta de diagnóstico para ver qué responde YouTube
app.get('/test', (req, res) => {
  const id = req.query.id || 'dQw4w9WgXcQ';
  const url = 'https://youtube.com' + '/watch?v=' + id;
  execFile('yt-dlp', [
    '--js-runtimes', 'node',
    '--extractor-args', 'youtube:player_client=android_vr,web',
    '-f', 'bestaudio',
    '-g', url
  ], (err, stdout, stderr) => {
    res.type('text/plain').send(`ERR: ${err?.message || 'ninguno'}\nOUT: ${stdout}\nSTDERR: ${stderr}`);
  });
});

app.get('/stream', (req, res) => {
  const id = req.query.id;
  if (!id || !/^[\w-]{11}$/.test(id)) return res.status(400).send('ID inválido');

  const url = 'https://youtube.com' + '/watch?v=' + id;
  res.setHeader('Content-Type', 'audio/mp4');
  res.setHeader('Accept-Ranges', 'none');

  const ytdlp = spawn('yt-dlp', [
    '--js-runtimes', 'node',
    '--extractor-args', 'youtube:player_client=android_vr,web',
    '-f', 'bestaudio[ext=m4a]/bestaudio',
    '-o', '-',
    '--no-playlist',
    url
  ]);

  ytdlp.stdout.pipe(res);
  ytdlp.stderr.on('data', d => console.error(d.toString()));
  req.on('close', () => ytdlp.kill('SIGKILL'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Puente de audio activo en puerto', PORT));
