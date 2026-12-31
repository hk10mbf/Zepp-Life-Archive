const fs = require('fs');
const path = require('path');

function analyzeSQLFile() {
  console.log('🔍 Phân tích file SQL...\n');
  
  const sqlFile = path.join(__dirname, 'zepp-life-data.sql');
  
  if (!fs.existsSync(sqlFile)) {
    console.error('❌ File zepp-life-data.sql không tồn tại!');
    console.log('   Chạy lệnh: npm run convert để tạo file SQL');
    return;
  }
  
  // Đọc SQL file
  console.log('📖 Đọc file SQL...');
  const sql = fs.readFileSync(sqlFile, 'utf-8');
  const lines = sql.split('\n');
  
  console.log(`   Kích thước: ${(sql.length / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Số dòng: ${lines.length.toLocaleString()}\n`);
  
  // Phân tích CREATE TABLE
  const createTableRegex = /CREATE TABLE IF NOT EXISTS (\w+) \(/g;
  const tables = [];
  let match;
  
  while ((match = createTableRegex.exec(sql)) !== null) {
    tables.push(match[1]);
  }
  
  console.log(`📊 Tìm thấy ${tables.length} bảng:\n`);
  tables.forEach((table, index) => {
    console.log(`   ${index + 1}. ${table}`);
  });
  
  // Phân tích INSERT statements
  console.log('\n📈 Thống kê số lượng INSERT:\n');
  
  const insertCounts = {};
  for (const table of tables) {
    const regex = new RegExp(`INSERT OR IGNORE INTO ${table} `, 'g');
    const matches = sql.match(regex);
    insertCounts[table] = matches ? matches.length : 0;
  }
  
  // Sắp xếp theo số lượng
  const sorted = Object.entries(insertCounts).sort((a, b) => b[1] - a[1]);
  
  let totalInserts = 0;
  for (const [table, count] of sorted) {
    console.log(`   ${table.padEnd(20)} ${count.toLocaleString().padStart(10)} INSERT statements`);
    totalInserts += count;
  }
  
  console.log(`   ${'─'.repeat(32)}`);
  console.log(`   ${'TỔNG'.padEnd(20)} ${totalInserts.toLocaleString().padStart(10)} statements`);
  
  // Lấy mẫu dữ liệu
  console.log('\n📝 Mẫu dữ liệu (3 dòng đầu của mỗi bảng):\n');
  
  for (const table of tables) {
    const regex = new RegExp(`INSERT OR IGNORE INTO ${table} [^;]+;`, 'g');
    const matches = [...sql.matchAll(regex)];
    
    if (matches.length > 0) {
      console.log(`   ▸ ${table}:`);
      const samples = matches.slice(0, 2);
      samples.forEach(m => {
        // Rút ngắn để dễ đọc
        let statement = m[0];
        if (statement.length > 100) {
          statement = statement.substring(0, 100) + '...';
        }
        console.log(`     ${statement}`);
      });
      if (matches.length > 2) {
        console.log(`     ... và ${matches.length - 2} dòng nữa`);
      }
      console.log('');
    }
  }
  
  // Kiểm tra cú pháp cơ bản
  console.log('✅ Kiểm tra cơ bản:\n');
  
  const checks = [
    {
      name: 'Header comments',
      test: sql.includes('-- Zepp Life Health Data Export'),
      message: 'Header comments có sẵn'
    },
    {
      name: 'CREATE TABLE statements',
      test: tables.length === 11,
      message: `Tìm thấy ${tables.length}/11 bảng (kỳ vọng: 11)`
    },
    {
      name: 'INSERT statements',
      test: totalInserts > 0,
      message: `Có ${totalInserts.toLocaleString()} INSERT statements`
    },
    {
      name: 'PRIMARY KEY constraints',
      test: (sql.match(/PRIMARY KEY/g) || []).length === 11,
      message: 'Tất cả bảng đều có PRIMARY KEY'
    },
    {
      name: 'INSERT OR IGNORE',
      test: sql.includes('INSERT OR IGNORE'),
      message: 'Sử dụng INSERT OR IGNORE để tránh trùng lặp'
    }
  ];
  
  checks.forEach(check => {
    const icon = check.test ? '✓' : '✗';
    console.log(`   ${icon} ${check.message}`);
  });
  
  console.log('\n📄 File SQL sẵn sàng để import vào database!');
  console.log('\n💡 Hướng dẫn import:\n');
  console.log('   SQLite:     sqlite3 zepp-life.db < zepp-life-data.sql');
  console.log('   MySQL:      mysql -u user -p database < zepp-life-data.sql');
  console.log('   PostgreSQL: psql -U user -d database -f zepp-life-data.sql');
}

// Run analysis
analyzeSQLFile();
