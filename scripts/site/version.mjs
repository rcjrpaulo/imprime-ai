// The version that goes in the address of the browser files (assets/<version>/).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Digest of the name and content of everything in the folders: if anything changes, the address changes and the
 * cache does not serve the old one.
 */
export function filesVersion(root, folders) {
  const summary = createHash('sha256');
  for (const folder of folders) {
    const files = readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
      .filter(e => e.isFile())
      .map(e => join(e.parentPath, e.name))
      .sort();
    for (const file of files) summary.update(file.slice(root.length)).update(readFileSync(file));
  }
  return summary.digest('hex').slice(0, 10);
}
