require('dotenv').config();
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'output');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const runId = new Date().toISOString().replace(/[:.]/g, '-');
const logFile = path.join(outDir, `run_${runId}.log`);

function write(msg) {
  fs.appendFileSync(logFile, msg + '\n');
}

const logger = {
  info: (msg) => {
    const l = chalk.cyan(`[INFO]  ${msg}`);
    console.log(l);
    write(`[INFO]  ${msg}`);
  },
  success: (msg) => {
    const l = chalk.green(`[✓]     ${msg}`);
    console.log(l);
    write(`[✓]     ${msg}`);
  },
  warn: (msg) => {
    const l = chalk.yellow(`[WARN]  ${msg}`);
    console.log(l);
    write(`[WARN]  ${msg}`);
  },
  error: (msg) => {
    const l = chalk.red(`[✗]     ${msg}`);
    console.log(l);
    write(`[✗]     ${msg}`);
  },
  stage: (n, msg) => {
    const l = chalk.bold.magenta(`\n━━━ STAGE ${n}: ${msg} ━━━`);
    console.log(l);
    write(`\n━━━ STAGE ${n}: ${msg} ━━━`);
  },
  runId,
  outDir
};

module.exports = logger;