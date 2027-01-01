const { Transform } = require('stream');

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  values.push(current.trim());
  return values;
}

class CsvTransform extends Transform {
  constructor(options = {}) {
    super({ ...options, readableObjectMode: true });
    this.buffer = '';
    this.headers = null;
  }

  _processLine(rawLine) {
    const cleanLine = rawLine.replace(/^\uFEFF/, '').trim();
    if (!cleanLine) return;

    const cells = parseCsvLine(cleanLine);

    if (!this.headers) {
      this.headers = cells.map((h) => h.trim().toLowerCase());
      return;
    }

    const rowObject = {};
    for (let i = 0; i < this.headers.length; i += 1) {
      const key = this.headers[i];
      if (key) {
        rowObject[key] = cells[i] !== undefined ? cells[i].trim() : '';
      }
    }
    this.push(rowObject);
  }

  _transform(chunk, encoding, callback) {
    try {
      this.buffer += chunk.toString('utf8');
      const lines = this.buffer.split(/\r?\n/);
      this.buffer = lines.pop() || '';

      for (const line of lines) {
        this._processLine(line);
      }
      callback();
    } catch (err) {
      callback(err);
    }
  }

  _flush(callback) {
    try {
      if (this.buffer.trim()) {
        this._processLine(this.buffer);
      }
      this.buffer = '';
      callback();
    } catch (err) {
      callback(err);
    }
  }
}

module.exports = CsvTransform;
