// Validation script kiểm tra header Content-Type trong server.js
const fs = require('fs');

const serverPath = 'D:/laragon/laragon/www/test_backend/server.js';
const content = fs.readFileSync(serverPath, 'utf8');

const lines = content.split('\n');
let found = 0;

console.log('KIỂM TRA HEADER CONTENT-TYPE TRONG server.js:');
console.log('==========================================');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  if (line.includes('res.sendFile') && line.includes('res.set')) {
    console.log(`Dòng ${i+1}: ${line}`);
    found++;
  } else if (line.includes('res.sendFile') && !line.includes('res.set')) {
    console.log(`Dòng ${i+1}: ${line} <- CHÚ Ý: CÓ FILE SENT NHƯNG KHÔNG CÓ CHARSET`);
  }
  
  if (line.includes('res.set("Content-Type"')) {
    console.log(`Dòng ${i+1}: ${line} <- ĐÃ ĐƯỢC THÊM CHARSET`);
  }
}

console.log(`\nTổng cộng: ${found} đoạn có res.sendFile + res.set`);

// Kiểm tra nếu vẫn còn đoạn không có charset
const hasFix = content.includes('res.set("Content-Type", "text/html; charset=utf-8")');
console.log(`\nKIỂM TRA CHÍNH XÁC:\n- Có chứa charset utf-8 trong res.set: ${hasFix ? '✅ CÓ' : '❌ KHÔNG'}`);

console.log('\nKIỂM TRA BUILD FILE DIST:');
console.log('------------------------');
const distPath = 'D:/laragon/laragon/www/test_backend/client/dist/index.html';
const distContent = fs.readFileSync(distPath, 'utf8');
const hasMetaCharset = distContent.includes('<meta charset="UTF-8" />');
console.log(`- File index.html có meta charset: ${hasMetaCharset ? '✅ CÓ' : '❌ KHÔNG'}`);

// Kiểm tra connection header - nếu cần thêm
console.log('\nCÁC LỖI CÓ THỂ:')
console.log('1. MIME type có thể không đúng')
console.log('2. Cache server hoặc proxy có thể bị lỗi')
console.log('3. Browser đang dùng cấu hình backup deprecated')

console.log('\nPHƯƠNG ÁN TEST BƯỚC CUỐI:')
console.log('1. Đặt server trên port khác') 
console.log('2. Dùng Incognito浏览器')
console.log('3. Clear all caches')
console.log('4. Dùng curl kiểm tra response header')
console.log('   curl -H "Accept: text/html" http://localhost:5000/lp-admin-secure -I')