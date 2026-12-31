#!/usr/bin/env node

const path = require('path');
const { scanAllDatasets } = require('../core/scanner');
const { sha256File } = require('../core/hasher');
const { parseCSV } = require('../core/parser');
const logger = require('../core/logger');

const config = require('../../config/default.json');
const datasetsConfig = require('../../config/datasets.json');

function inspect() {
  logger.step('Zepp Life Data Inspector');
  
  const incomingPath = path.resolve(process.cwd(), config.paths.incoming);
  
  console.log(`\n📂 Scanning: ${incomingPath}\n`);
  
  // Scan all datasets
  const scanResults = scanAllDatasets(incomingPath, datasetsConfig.datasets);
  
  let totalFiles = 0;
  let totalSize = 0;
  
  for (const dataset of datasetsConfig.datasets) {
    const files = scanResults[dataset.name];
    
    console.log(`\n${'─'.repeat(70)}`);
    console.log(`📊 ${dataset.name} - ${dataset.description}`);
    console.log('─'.repeat(70));
    
    if (files.length === 0) {
      console.log('  ⚠️  No files found');
      continue;
    }
    
    totalFiles += files.length;
    
    for (const file of files) {
      totalSize += file.size;
      
      console.log(`\n  📄 ${file.filename}`);
      console.log(`     Size: ${(file.size / 1024).toFixed(2)} KB`);
      console.log(`     Modified: ${file.mtime.toLocaleString()}`);
      
      // Calculate hash
      try {
        const hash = sha256File(file.filepath);
        console.log(`     SHA-256: ${hash.substring(0, 16)}...`);
      } catch (error) {
        console.log(`     ⚠️ Cannot calculate hash: ${error.message}`);
      }
      
      // Parse and analyze
      try {
        const records = parseCSV(file.filepath);
        console.log(`     Records: ${records.length}`);
        
        if (records.length > 0) {
          // Show columns
          const columns = Object.keys(records[0]);
          console.log(`     Columns: ${columns.join(', ')}`);
          
          // Show sample
          console.log(`\n     Sample (first 2 records):`);
          for (let i = 0; i < Math.min(2, records.length); i++) {
            console.log(`       ${i + 1}. ${JSON.stringify(records[i])}`);
          }
        }
      } catch (error) {
        console.log(`     ⚠️ Cannot parse: ${error.message}`);
      }
    }
  }
  
  // Summary
  console.log(`\n${'═'.repeat(70)}`);
  console.log('📈 SUMMARY');
  console.log('═'.repeat(70));
  console.log(`Total files: ${totalFiles}`);
  console.log(`Total size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Datasets: ${datasetsConfig.datasets.length}`);
  
  // Check which datasets have data
  const datasetsWithData = datasetsConfig.datasets.filter(d => scanResults[d.name].length > 0);
  console.log(`\nDatasets with data: ${datasetsWithData.length}/${datasetsConfig.datasets.length}`);
  
  for (const dataset of datasetsWithData) {
    const files = scanResults[dataset.name];
    const totalRecords = files.reduce((sum, file) => {
      try {
        const records = parseCSV(file.filepath);
        return sum + records.length;
      } catch {
        return sum;
      }
    }, 0);
    
    console.log(`  ✓ ${dataset.name}: ${files.length} file(s), ~${totalRecords.toLocaleString()} records`);
  }
  
  console.log(`\n✅ Inspection complete!\n`);
}

// Run
inspect();
