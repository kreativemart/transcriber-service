# Audio Transcriber
A minimal Node.js CLI script that transcribes an MP3 or WAV audio file using OpenAI's Whisper model locally and writes normalized JSON containing the transcript with segment timestamps.

## Requirements

### Docker

- Docker Desktop
- Docker Compose

### Local

- Node.js 22+
- Python 3
- FFmpeg
- OpenAI Whisper (whisper command)

## Running with Docker

1. Place an audio file in the `input` directory:

```text
input/sample.mp3
```

2. Build the image:

```bash
docker compose build
```

3. Run the transcriber using only the filename:

```bash
docker compose run --rm transcriber sample.mp3
```

 The first run downloads the Whisper `base` model into a Docker volume. Later runs reuse the cached model.

4. The generated result is written to:

```text
output/sample.json
```

## Running locally

When Whisper and FFmpeg are installed locally:

```bash
npm start -- sample.mp3
```

The audio file must exist inside the `input` directory; otherwise, the script returns an error.

## Running tests

```bash
npm test
```

The tests cover filename validation, supported formats, missing files, path traversal prevention, and normalization of Whisper output.

## Output format

On a successful run, the script generates the following JSON output:

```json
{
    "text": "Complete transcript",
    "segments": [
        {
            "startSeconds": 0,
            "endSeconds": 2,
            "text": "Hello world!"
        }
    ]
}
```

## Supported formats

- WAV
- MP3


## Design decisions

- The CLI accepts only a filename and resolves it inside the `input` directory.
- CLI argument handling is separated from transcription logic so each component has a focused responsibility.
- The application converts Whisper's output into a small, consistent JSON structure containing the transcript and segment timestamps.

## Current scope

- Processes one WAV or MP3 file per invocation.
- Uses the Whisper `base` model in CPU mode for portable execution.
- Writes the result to `output/<base-name>.json`; rerunning the same input replaces the existing result.