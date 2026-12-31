const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

// Cấu hình các dataset và mapping
const DATASETS = [
  {
    name: 'ACTIVITY',
    folder: 'ACTIVITY',
    tableName: 'activity',
    columns: ['date', 'steps', 'distance', 'runDistance', 'calories'],
    primaryKey: ['date']
  },
  {
    name: 'ACTIVITY_MINUTE',
    folder: 'ACTIVITY_MINUTE',
    tableName: 'activity_minute',
    columns: ['date', 'time', 'steps'],
    primaryKey: ['date', 'time']
  },
  {
    name: 'ACTIVITY_STAGE',
    folder: 'ACTIVITY_STAGE',
    tableName: 'activity_stage',
    columns: ['date', 'start', 'stop', 'distance', 'calories', 'steps'],
    primaryKey: ['date', 'start', 'stop']
  },
  {
    name: 'BODY',
    folder: 'BODY',
    tableName: 'body',
    columns: ['time', 'weight', 'height', 'bmi', 'fatRate', 'bodyWaterRate', 'boneMass', 'metabolism', 'muscleRate', 'visceralFat'],
    primaryKey: ['time']
  },
  {
    name: 'HEALTH_DATA',
    folder: 'HEALTH_DATA',
    tableName: 'health_data',
    columns: ['date', 'time', 'arm', 'calf', 'chest', 'hip', 'thigh', 'waist'],
    primaryKey: ['date', 'time']
  },
  {
    name: 'HEARTRATE',
    folder: 'HEARTRATE',
    tableName: 'heartrate',
    columns: ['time', 'heartRate'],
    primaryKey: ['time']
  },
  {
    name: 'HEARTRATE_AUTO',
    folder: 'HEARTRATE_AUTO',
    tableName: 'heartrate_auto',
    columns: ['date', 'time', 'heartRate'],
    primaryKey: ['date', 'time']
  },
  {
    name: 'SLEEP',
    folder: 'SLEEP',
    tableName: 'sleep',
    columns: ['date', 'deepSleepTime', 'shallowSleepTime', 'wakeTime', 'start', 'stop', 'REMTime', 'naps'],
    primaryKey: ['date']
  },
  {
    name: 'SLEEP_MINUTE',
    folder: 'SLEEP_MINUTE',
    tableName: 'sleep_minute',
    columns: ['date', 'time', 'stage', 'hr', 'respiratory_rate'],
    primaryKey: ['date', 'time']
  },
  {
    name: 'SPORT',
    folder: 'SPORT',
    tableName: 'sport',
    columns: ['type', 'startTime', 'sportTime(s)', 'maxPace(/meter)', 'minPace(/meter)', 'distance(m)', 'avgPace(/meter)', 'calories(kcal)'],
    primaryKey: ['startTime']
  },
  {
    name: 'USER',
    folder: 'USER',
    tableName: 'user',
    columns: ['userId', 'gender', 'height', 'weight', 'nickName', 'avatar', 'birthday'],
    primaryKey: ['userId']
  }
];

// Mapping kiểu dữ liệu SQL
const COLUMN_TYPES = {
  // Các cột timestamp
  'time': 'TEXT',
  'start': 'TEXT',
  'stop': 'TEXT',
  'startTime': 'TEXT',
  'birthday': 'TEXT',
  
  // Các cột date
  'date': 'TEXT',
  
  // Các cột số nguyên
  'steps': 'INTEGER',
  'calories': 'INTEGER',
  'deepSleepTime': 'INTEGER',
  'shallowSleepTime': 'INTEGER',
  'wakeTime': 'INTEGER',
  'REMTime': 'INTEGER',
  'heartRate': 'INTEGER',
  'hr': 'INTEGER',
  'type': 'INTEGER',
  'gender': 'INTEGER',
  'userId': 'INTEGER',
  'visceralFat': 'INTEGER',
  
  // Các cột số thực
  'distance': 'REAL',
  'runDistance': 'REAL',
  'weight': 'REAL',
  'height': 'REAL',
  'bmi': 'REAL',
  'fatRate': 'REAL',
  'bodyWaterRate': 'REAL',
  'boneMass': 'REAL',
  'metabolism': 'REAL',
  'muscleRate': 'REAL',
  'respiratory_rate': 'REAL',
  'sportTime(s)': 'REAL',
  'maxPace(/meter)': 'REAL',
  'minPace(/meter)': 'REAL',
  'distance(m)': 'REAL',
  'avgPace(/meter)': 'REAL',
  'calories(kcal)': 'REAL',
  'arm': 'REAL',
  'calf': 'REAL',
  'chest': 'REAL',
  'hip': 'REAL',
  'thigh': 'REAL',
  'waist': 'REAL',
  
  // Cột text
  'stage': 'TEXT',
  'nickName': 'TEXT',
  'avatar': 'TEXT',
  'naps': 'TEXT'
};

function getColumnType(columnName) {
  return COLUMN_TYPES[columnName] || 'TEXT';
}

function escapeSQL(value) {
  if (value === null || value === undefined || value === '' || value === 'null') {
    return 'NULL';
  }
  
  const str = String(value);
  
  // Nếu là số, không cần quote
  if (!isNaN(str) && str.trim() !== '') {
    return str;
  }
  
  // Escape single quotes và wrap trong quotes
  return "'" + str.replace(/'/g, "''") + "'";
}

function generateCreateTableSQL(dataset) {
  const columnDefs = dataset.columns.map(col => {
    const type = getColumnType(col);
    // Escape column names có ký tự đặc biệt
    const colName = col.includes('(') || col.includes('/') ? `"${col}"` : col;
    return `  ${colName} ${type}`;
  });
  
  // Escape primary key column names
  const pkColumns = dataset.primaryKey.map(col => {
    return col.includes('(') || col.includes('/') ? `"${col}"` : col;
  }).join(', ');
  
  const sql = `-- Table: ${dataset.tableName}
CREATE TABLE IF NOT EXISTS ${dataset.tableName} (
${columnDefs.join(',\n')},
  PRIMARY KEY (${pkColumns})
);

`;
  
  return sql;
}

function readCSVFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Remove BOM if present
    if (content.charCodeAt(0) === 0xFEFF) {
      content = content.slice(1);
    }
    
    if (!content.trim()) {
      return [];
    }
    
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
      bom: true
    });
    
    return records;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return [];
  }
}

function generateInsertSQL(dataset, records) {
  if (records.length === 0) {
    return '';
  }
  
  const insertStatements = [];
  
  for (const record of records) {
    const values = dataset.columns.map(col => {
      const value = record[col];
      return escapeSQL(value);
    });
    
    // Escape column names
    const columns = dataset.columns.map(col => {
      return col.includes('(') || col.includes('/') ? `"${col}"` : col;
    }).join(', ');
    
    const sql = `INSERT OR IGNORE INTO ${dataset.tableName} (${columns}) VALUES (${values.join(', ')});`;
    insertStatements.push(sql);
  }
  
  return insertStatements.join('\n') + '\n';
}

function main() {
  console.log('🔄 Bắt đầu chuyển đổi CSV sang SQL...\n');
  
  const outputPath = path.join(__dirname, 'zepp-life-data.sql');
  let sqlContent = `-- Zepp Life Health Data Export
-- Generated: ${new Date().toISOString()}
-- Source: Multiple CSV files from Zepp Life app export

`;
  
  // Tạo các bảng
  sqlContent += '-- ==========================================\n';
  sqlContent += '-- CREATE TABLES\n';
  sqlContent += '-- ==========================================\n\n';
  
  for (const dataset of DATASETS) {
    sqlContent += generateCreateTableSQL(dataset);
  }
  
  // Import dữ liệu
  sqlContent += '\n-- ==========================================\n';
  sqlContent += '-- INSERT DATA\n';
  sqlContent += '-- ==========================================\n\n';
  
  let totalRecords = 0;
  
  for (const dataset of DATASETS) {
    console.log(`📂 Đang xử lý ${dataset.name}...`);
    
    const folderPath = path.join(__dirname, dataset.folder);
    
    if (!fs.existsSync(folderPath)) {
      console.log(`   ⚠️  Thư mục không tồn tại, bỏ qua.`);
      continue;
    }
    
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.csv'));
    
    if (files.length === 0) {
      console.log(`   ⚠️  Không có file CSV, bỏ qua.`);
      continue;
    }
    
    sqlContent += `-- Dataset: ${dataset.name}\n`;
    
    let datasetRecords = 0;
    
    for (const file of files) {
      const filePath = path.join(folderPath, file);
      const records = readCSVFile(filePath);
      
      if (records.length > 0) {
        sqlContent += `-- Source: ${file}\n`;
        sqlContent += generateInsertSQL(dataset, records);
        datasetRecords += records.length;
      }
    }
    
    console.log(`   ✅ Đã xử lý ${datasetRecords} bản ghi từ ${files.length} file(s)`);
    totalRecords += datasetRecords;
    
    sqlContent += '\n';
  }
  
  // Viết file SQL
  fs.writeFileSync(outputPath, sqlContent, 'utf-8');
  
  console.log('\n✨ Hoàn thành!');
  console.log(`📊 Tổng số bản ghi: ${totalRecords}`);
  console.log(`📄 File SQL đã được tạo: ${outputPath}`);
  console.log(`📏 Kích thước: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
}

// Chạy script
main();
