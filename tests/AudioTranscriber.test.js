import test from "node:test";
import assert from "node:assert/strict";
import AudioTranscriber from "../src/AudioTranscriber.js";

test("rejects an unsupported audio format", async () => {
    const transcriber = new AudioTranscriber();
    await assert.rejects(() => {
        return transcriber.transcribe("audio.xyz");
    }, /Unsupported file format/);
});

test("file must exist in input directory and be a supported audio format", async () => {
    const transcriber = new AudioTranscriber();
    await assert.rejects(() => {
        return transcriber.transcribe("sample2.wav");
    }, /File does not exist/);
});

test("file path should not contain directories", async () => {
    const transcriber = new AudioTranscriber();
    await assert.rejects(() => {
        return  transcriber.transcribe("subdir/sample.wav");
    }, /File path should not contain directories/);
});

test("file path should not be empty", async () => {
    const transcriber = new AudioTranscriber();
    await assert.rejects(() => {
        return transcriber.transcribe("");
    }, /Invalid file path/);
});

test("normalize a whisper result JSON object", async () => {
    const transcriber = new AudioTranscriber();
     const rawJson = JSON.stringify({
          text: " Hello world. ",
          segments: [
              {
                  start: 0,
                  end: 1.5,
                  text: " Hello world. "
              }
          ]
      });

      const result = transcriber.normalizeResult(rawJson);

      assert.deepEqual(result, {
          text: "Hello world.",
          segments: [
              {
                  startSeconds: 0,
                  endSeconds: 1.5,
                  text: "Hello world."
              }
          ]
      });
});