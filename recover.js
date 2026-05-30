const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\Thilak\\.gemini\\antigravity-ide\\brain\\ccc1ad54-f4e3-47e0-9cab-0f22d8f3109d\\scratch\\chunk_2385.txt', 'utf8');
console.log('--- START ---');
console.log(content.substring(0, 500));
console.log('--- END ---');
console.log(content.substring(content.length - 500));
