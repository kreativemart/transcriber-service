import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";

const allowedExt = new Set([".wav", ".mp3"]);
const inputPath = path.resolve(process.cwd(), "input");
const outputPath = path.resolve(process.cwd(), "output");

class AudioTranscriber {
    constructor() {
        this.audioFilePath = null;
        this.fullPath = null;
    }

    validateFileName() {
        if(!this.audioFilePath || this.audioFilePath.trim() === "") {
            throw new Error("Invalid file path.");
        }

        if(path.basename(this.audioFilePath) !== this.audioFilePath) {
            throw new Error("File path should not contain directories. Please provide only the file name.");
        }
    }

    validateAudioFile() {
        const fileExt = path.extname(this.audioFilePath).toLowerCase();
        if(!allowedExt.has(fileExt)) {
            throw new Error(`Unsupported file format. Please provide a ${[...allowedExt].join(" or ")} file.`);
        }
    }

    validatePath() {
        const fullPath = path.join(inputPath, this.audioFilePath);
        if(!fs.existsSync(fullPath)) {
            throw new Error(`File does not exist at path: ${fullPath}`);
        }

        if(!fs.statSync(fullPath).isFile()) {
            throw new Error(`Path is not a file: ${fullPath}`);
        }

        this.fullPath = fullPath;
    }

    async transcribe(audioFilePath) {
        this.audioFilePath = audioFilePath;
        this.validateFileName();
        this.validateAudioFile();
        this.validatePath();

        fs.mkdirSync(outputPath, { recursive: true });

        this.outputFilePath = path.join(
            outputPath,
            `${path.parse(this.audioFilePath).name}.json`
        );

        await this.whisperTranscribe();
        return this.result;
    }

    async whisperTranscribe() {
        const whisperArgs = [
            this.fullPath,
            "--model", "base",
            "--output_format", "json",
            "--output_dir", outputPath,
            "--verbose", "False",
            "--fp16", "False",
        ];

        await new Promise((resolve, reject) => {
            const whisperProcess = spawn("whisper", whisperArgs, {
                stdio: ["ignore", "inherit", "inherit"]
            });

        whisperProcess.once("error", (error) => {
            reject(
                new Error(`Whisper could not be started: ${error.message}`)
            );
        });

        whisperProcess.once("close", (code) => {
            if (code !== 0) {
                reject(new Error(`Whisper exited with code ${code}`));
                return;
            }

            resolve();
        });
      });

        const rawJson = fs.readFileSync(this.outputFilePath, "utf8");
        this.result = this.normalizeResult(rawJson);
    }

    normalizeResult(rawJson) {
        const whisperResult = JSON.parse(rawJson);

        return {
            text: whisperResult.text.trim(),
            segments: whisperResult.segments.map((segment) => ({
                startSeconds: segment.start,
                endSeconds: segment.end,
                text: segment.text.trim()
            }))
        };
    }

    saveTranscription() {
        fs.mkdirSync(outputPath, { recursive: true });
        fs.writeFileSync(this.outputFilePath, JSON.stringify(this.result, null, 2));
    }

}

export default AudioTranscriber;