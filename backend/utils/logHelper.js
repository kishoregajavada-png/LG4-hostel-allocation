const fs = require('fs');
const path = require('path');

const LOGS_DIR = path.join(__dirname, '..', 'logs');

const appendLog = async (file, text) => {
  const safeFile = file.replace(/^logs[\\/]/, '');
  const targetPath = path.join(LOGS_DIR, safeFile);

  await fs.promises.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.promises.appendFile(targetPath, `${text}\n`, 'utf8');
};

module.exports = { appendLog };
