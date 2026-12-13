import readline from 'node:readline';

// One shared interface for the whole script: opening several in a row on the
// same stdin can lose input. Call closePrompt() when the script is done.
let rl;
let muted = false;
let currentPrompt = '';

const getInterface = () => {
  if (!rl) {
    rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
    const write = rl._writeToOutput.bind(rl);
    // While muted (password entry), show "*" instead of the typed characters.
    rl._writeToOutput = (text) => {
      if (!muted) return write(text);
      if (text.startsWith(currentPrompt)) return write(currentPrompt + '*'.repeat(rl.line.length));
      if (text.includes('\n') || text.includes('\r')) return write('\n');
      return write('*'.repeat(text.length));
    };
  }
  return rl;
};

const question = (text) =>
  new Promise((resolve) => {
    currentPrompt = text;
    getInterface().question(text, resolve);
  });

/** Asks a question on the terminal and resolves with the trimmed answer. */
export const ask = async (text) => (await question(text)).trim();

/** Like ask(), but typed characters are shown as "*" (for passwords). */
export const askHidden = async (text) => {
  getInterface();
  muted = true;
  try {
    const answer = await question(text);
    if (!process.stdin.isTTY) process.stdout.write('\n');
    return answer;
  } finally {
    muted = false;
  }
};

export const closePrompt = () => {
  rl?.close();
  rl = undefined;
};
