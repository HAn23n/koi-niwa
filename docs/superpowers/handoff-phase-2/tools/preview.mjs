// Builds the site into its own folder and serves it for one command. Usage: node preview.mjs PORT command...
import { build, preview } from 'vite';
import { spawn } from 'node:child_process';
process.env.VITE_SPOTIFY_CLIENT_ID = 'test-client';
const [port, ...command] = process.argv.slice(2),
  outDir = `${import.meta.dirname}/../dist-${port}`;
await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } });
const server = await preview({ build: { outDir }, preview: { port: +port, strictPort: true }, logLevel: 'error' });
const child = spawn(command.map((a) => (/[\s|&<>]/.test(a) ? `"${a}"` : a)).join(' '), {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, LAB: `http://localhost:${port}` },
});
child.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 1);
});
