import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function copyRecursive(src, dest) {
  const resolvedSrc = path.resolve(__dirname, src);
  const resolvedDest = path.resolve(__dirname, dest);
  
  const exists = fs.existsSync(resolvedSrc);
  if (!exists) {
    console.log(`Source not found: ${resolvedSrc}`);
    return;
  }
  
  const stats = fs.statSync(resolvedSrc);
  const isDirectory = stats.isDirectory();
  
  if (isDirectory) {
    if (!fs.existsSync(resolvedDest)) {
      fs.mkdirSync(resolvedDest, { recursive: true });
    }
    fs.readdirSync(resolvedSrc).forEach(child => {
      copyRecursive(path.join(src, child), path.join(dest, child));
    });
  } else {
    fs.copyFileSync(resolvedSrc, resolvedDest);
  }
}

try {
    copyRecursive('.next/static', '.next/standalone/.next/static');
    copyRecursive('public', '.next/standalone/public');
    console.log('Files copied successfully');
  } catch (err) {
    console.error('Copy error:', err?.message || err);
    process.exit(1);
  }