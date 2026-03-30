const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    let fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (fullPath.endsWith('.jsx')) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk('./src');
let changedCount = 0;

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  let original = content;

  // 1fr 1fr
  content = content.replace(/gridTemplateColumns:\s*(['"])1fr 1fr(['"])/g, 'gridTemplateColumns: $1var(--grid-2, 1fr 1fr)$2');
  // 1fr 1fr 1fr
  content = content.replace(/gridTemplateColumns:\s*(['"])1fr 1fr 1fr(['"])/g, 'gridTemplateColumns: $1var(--grid-3, 1fr 1fr 1fr)$2');
  // repeat(3,1fr)
  content = content.replace(/gridTemplateColumns:\s*(['"])repeat\(3,\s*1fr\)(['"])/g, 'gridTemplateColumns: $1var(--grid-3, repeat(3,1fr))$2');
  // repeat(4,1fr)
  content = content.replace(/gridTemplateColumns:\s*(['"])repeat\(4,\s*1fr\)(['"])/g, 'gridTemplateColumns: $1var(--grid-4, repeat(4,1fr))$2');
  // 200px 1fr
  content = content.replace(/gridTemplateColumns:\s*(['"])200px 1fr(['"])/g, 'gridTemplateColumns: $1var(--grid-200, 200px 1fr)$2');

  if (content !== original) {
    fs.writeFileSync(f, content);
    changedCount++;
    console.log('Updated', f);
  }
});

console.log('Total files changed:', changedCount);
