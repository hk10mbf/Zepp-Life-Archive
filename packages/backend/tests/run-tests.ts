#!/usr/bin/env node

/**
 * Simple test runner
 * Runs all compiled test files (*.test.js) under dist/tests/
 */

import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('\n╔════════════════════════════════════════════════════════════════╗');
console.log('║          Zepp Life Archive - Test Suite                       ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

// Find all test files
function findTestFiles(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findTestFiles(filePath, fileList);
    } else if (file.endsWith('.test.js')) {
      fileList.push(filePath);
    }
  }

  return fileList;
}

const testFiles = findTestFiles(__dirname);

console.log(`Found ${testFiles.length} test file(s)\n`);

let passed = 0;
let failed = 0;

// Run tests sequentially
async function runTests(): Promise<void> {
  for (const testFile of testFiles) {
    const relPath = path.relative(__dirname, testFile);
    console.log(`\n${'─'.repeat(70)}`);
    console.log(`Running: ${relPath}`);
    console.log('─'.repeat(70));

    try {
      await new Promise<void>((resolve, reject) => {
        exec(`node "${testFile}"`, (error, stdout, stderr) => {
          if (stdout) console.log(stdout);
          if (stderr) console.error(stderr);

          if (error) {
            console.error(`\n❌ FAILED: ${relPath}`);
            failed++;
            reject(error);
          } else {
            console.log(`✓ PASSED: ${relPath}`);
            passed++;
            resolve();
          }
        });
      });
    } catch {
      // Continue with next test
    }
  }

  // Summary
  console.log(`\n${'═'.repeat(70)}`);
  console.log('TEST SUMMARY');
  console.log('═'.repeat(70));
  console.log(`Total:  ${testFiles.length}`);
  console.log(`Passed: ${passed} ✓`);
  console.log(`Failed: ${failed} ${failed > 0 ? '✗' : ''}`);
  console.log('═'.repeat(70) + '\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
