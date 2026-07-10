import * as fs from 'node:fs';
import * as path from 'node:path';
import * as util from 'node:util';

/**
 * Windows File Time representation: 100-nanosecond intervals since January 1, 1601 (UTC)
 * Unix epoch is January 1, 1970
 * The difference in milliseconds is 11644473600000
 */
function getFileTime(): bigint {
    return (BigInt(Date.now()) + 11644473600000n) * 10000n;
}

export class HybridLogger {
    private _logFolder: string;
    private _logStream: fs.WriteStream | null = null;

    constructor(logFolder?: string) {
        this._logFolder = logFolder || '';
    }

    private fileLog(...args: any[]): void {
        if (!this._logStream) {
            return; // Logging is disabled
        }

        const message = util.format(...args);
        const timestamp = new Date().toISOString();
        // Mimicking the original behavior, outputting to a file line by line
        this._logStream.write(`${timestamp}\t${message}\n`);
    }

    public log(...args: any[]): void {
        this.fileLog(...args);
        console.log('[GSDK]', ...args);
    }

    public error(...args: any[]): void {
        this.fileLog(...args);
        console.error('[GSDK Error]', ...args);
    }

    public start(): void {
        if (this._logStream) {
            return;
        }

        const currentDirectory = process.cwd();
        if (!this._logFolder || this._logFolder.trim() === '') {
            this._logFolder = currentDirectory;
        }

        try {
            if (!fs.existsSync(this._logFolder)) {
                fs.mkdirSync(this._logFolder, { recursive: true });
            }
        } catch (ex) {
            this._logFolder = currentDirectory;
            throw ex;
        }

        const datePart = getFileTime();
        const fileName = path.join(this._logFolder, `GSDK_output_${datePart}.txt`);

        this._logStream = fs.createWriteStream(fileName, { flags: 'a' });
    }
}
