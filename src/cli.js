import AudioTranscriber from "./AudioTranscriber.js";

async function main() {
    const args = process.argv.slice(2);
    if(args.length !== 1) {
        console.error("Usage: node cli.js <audio_file_path>");
        process.exit(1);
    }

    const audioFilePath = args[0];
    process.stderr.write(`Transcribing audio file: ${audioFilePath}\n`);

    try {
        const transcriber = new AudioTranscriber();
        await transcriber.transcribe(audioFilePath);
        transcriber.saveTranscription();

    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

main();
