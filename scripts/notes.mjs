import { readFileSync } from 'node:fs';
const v = process.argv[2], m = new RegExp(`^## ${v.replace(/\./g, '\\.')}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm').exec(readFileSync('CHANGELOG.md', 'utf8').replace(/\r/g, ''));
if (!m) throw Error('CHANGELOG.md에 ' + v + ' 항목이 없어요'); process.stdout.write(m[1].trim() + '\n');
