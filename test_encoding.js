const fs = require('fs');

// Test kiểm tra file AdminDashboardView.jsx có bị lỗi encoding không
const filePath = 'D:/laragon/laragon/www/test_backend/client/src/views/AdminDashboardView.jsx';

try {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log('KIỂM TRA FILE ADMIN DASHBOARD VIEW:');
  console.log('==================================');
  
  // Kiểm tra 1 vài đoạn text thương gặp
  const tests = [
    { text: 'Cấp Lại MK', name: 'Nút cấp lại MK' },
    { text: 'Khóa TK', name: 'Nút khóa tài khoản' },
    { text: 'Mở Khóa', name: 'Nút mở khóa' },
    { text: 'Bị Khóa', name: 'Trạng thái bị khóa' },
    { text: 'Hoạt Động', name: 'Trạng thái hoạt động' }
  ];
  
  let allFound = true;
  tests.forEach(test => {
    const count = (content.match(new RegExp(test.text, 'g')) || []).length;
    if (count > 0) {
      console.log(`✅ ${test.name}: ${count} lần`);
    } else {
      console.log(`❌ ${test.name}: KHÔNG TÌM THẤY`);
      allFound = false;
    }
  });
  
  console.log('\nKIỂM TRA ĐỘ DÀI FILE:');
  const lines = content.split('\n');
  console.log(`${lines.length} dòng`);
  
  // Kiểm tra nếu có ký tự lạ có thể gây lỗi
  const problematicChars = content.match(/[^\x00-\x7F]/g);
  if (problematicChars) {
    console.log(`\n🔍 Đã phát hiện ${problematicChars.length} ký tự không phải ASCII:`);
    const uniqueChars = [...new Set(problematicChars)].slice(0, 10);
    console.log(uniqueChars.join(' '));
  } else {
    console.log('\n✅ Không thấy ký tự không ASCII - có thể không lỗi mã hóa');
  }
  
  console.log('\nKIỂM TRA MÂU RA CONTENT');
  const firstLines = lines.slice(0, 50).join('\n');
  if (firstLines.includes('Cấp Lại MK') || firstLines.includes('Khóa TK')) {
    console.log('✅ Đã tìm thấy text tiếng Việt trong phần đầu file');
  } else {
    console.log('❌ Không thấy text tiếng Việt đầu file');
  }
  
} catch (err) {
  console.error('Lỗi đọc file:', err.message);
}