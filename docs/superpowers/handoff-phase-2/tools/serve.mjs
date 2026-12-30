// A fresh dev server for one command (an edited file must not be loaded twice). Usage: node serve.mjs PORT command...
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
const [port, ...command] = process.argv.slice(2);
const server = await createServer({
  server: { port: +port, strictPort: true, hmr: false, watch: null },
  logLevel: 'error',
});
await server.listen();
const child = spawn(command.map((a) => (/[\s|&<>]/.test(a) ? `"${a}"` : a)).join(' '), {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, LAB: `http://localhost:${port}` },
});
child.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 1);
});
