const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');

function run(cwd, script, args) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

for (const name of ['pc', 'admin']) {
  const cwd = path.join(root, name);
  if (name === 'pc') run(cwd, 'node_modules/vue-tsc/bin/vue-tsc.js', ['-b']);
  run(cwd, 'node_modules/vite/bin/vite.js', ['build']);
}

if (fs.existsSync(output)) {
  if (fs.lstatSync(output).isSymbolicLink() || path.dirname(fs.realpathSync(output)) !== fs.realpathSync(root)) {
    throw new Error('Unexpected build output path');
  }
  fs.rmSync(output, { recursive: true });
}
fs.cpSync(path.join(root, 'pc', 'dist'), output, { recursive: true });
fs.cpSync(path.join(root, 'admin', 'dist'), path.join(output, 'admin'), { recursive: true });
fs.writeFileSync(path.join(output, '.nojekyll'), '');

