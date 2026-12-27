FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 \
    ffmpeg \
    curl \
    && BASE="https://github.com" \
    && RUTA="/yt-dlp/yt-dlp/releases/latest/download/yt-dlp" \
    && curl -L "${BASE}${RUTA}" -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
RUN npm install --production
COPY servidor-audio.mjs ./

EXPOSE 3000
CMD ["npm", "start"]
