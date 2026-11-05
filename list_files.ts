import fs from 'fs';
import path from 'path';

function walk(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      console.log('DIR:', fullPath);
      walk(fullPath);
    } else {
      console.log('FILE:', fullPath);
    }
  }
}

try {
  walk('./public');
} catch (e) {
  console.error(e);
}
