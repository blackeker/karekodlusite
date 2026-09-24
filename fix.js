const fs = require('fs');
const file = 'app/pos/page.js';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/bg-stone-50 border border-stone-200/g, 'bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal');
fs.writeFileSync(file, content);

