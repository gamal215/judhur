import fs from 'node:fs';
const lib = ['src/hijri.js', 'src/nasab.js', 'src/reference.js'].map(f => fs.readFileSync(f, 'utf8').replace(/^\/\/.*\n/gm, '').replace(/^import .*\n/gm, '').replace(/export /g, '')).join('\n');
fs.writeFileSync('index.html', fs.readFileSync('ui.html', 'utf8').replace('/*__LIB__*/', () => lib));
