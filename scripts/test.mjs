// 테스트: npm test (뒤에 붙인 값은 vitest에 그대로 넘긴다: npm test -- web)
// Windows에서 터미널의 작업 폴더가 c:\ 로 잡히면 vitest가 c: · C: 두 벌로 불려 모든 테스트가 실패한다. 드라이브 문자를 대문자로 맞춘 폴더에서 켠다.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/^[a-z]:/, (d) => d.toUpperCase());
const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
const r = spawnSync(process.execPath, [vitest, 'run', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
process.exit(r.status ?? 1);
