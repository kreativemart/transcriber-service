FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ffmpeg \
        python3 \
        python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/whisper

ENV VIRTUAL_ENV=/opt/whisper
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu \
    && pip install --no-cache-dir openai-whisper==20250625

WORKDIR /app

COPY package*.json ./
COPY src ./src

RUN mkdir -p input output

ENTRYPOINT ["node", "src/cli.js"]