const fs = require('fs');
const path = require('path');

// Paths to the Mollie files that need patching
const esmPath = path.join(__dirname, '../node_modules/@mollie/api-client/dist/mollie.esm.js');
const cjsPath = path.join(__dirname, '../node_modules/@mollie/api-client/dist/mollie.cjs.js');

// Replacement code (commented out)
const replacement = `// PATCHED: Commented out for Cloudflare Workers compatibility
  // if (['node', 'io.js'].includes((_process = process) === null || _process === void 0 || (_process = _process.release) === null || _process === void 0 ? void 0 : _process.name) == false) {
  //   var _process2;
  //   throw new Error(\`Unexpected process release name \${(_process2 = process) === null || _process2 === void 0 || (_process2 = _process2.release) === null || _process2 === void 0 ? void 0 : _process2.name}. This may indicate that the Mollie API client is integrated into a website or app. This is not recommended, please see https://github.com/mollie/mollie-api-node/#a-note-on-use-outside-of-nodejs. If this is a mistake, please let us know: https://github.com/mollie/mollie-api-node/issues\`);
  // }`;

function patchFile(filePath) {
    try {
        if (!fs.existsSync(filePath)) {
            console.log(`File not found: ${filePath}`);
            return;
        }

        let content = fs.readFileSync(filePath, 'utf8');

        // Check if already patched
        if (content.includes('PATCHED: Commented out for Cloudflare Workers compatibility')) {
            console.log(`Already patched: ${filePath}`);
            return;
        }

        // Apply the patch by replacing the problematic if statement
        const patchedContent = content.replace(
            /if \(\['node', 'io\.js'\]\.includes\(\(_process = process\) === null \|\| _process === void 0 \|\| \(_process = _process\.release\) === null \|\| _process === void 0 \? void 0 : _process\.name\) == false\) \{\s*var _process2;\s*throw new Error\(`[^`]+`\);\s*\}/gs,
            replacement
        );

        if (patchedContent !== content) {
            fs.writeFileSync(filePath, patchedContent, 'utf8');
            console.log(`Successfully patched: ${filePath}`);
        } else {
            console.log(`No changes needed for: ${filePath}`);
        }
    } catch (error) {
        console.error(`Error patching ${filePath}:`, error.message);
    }
}

console.log('Applying Mollie API client patches for Cloudflare Workers compatibility...');
patchFile(esmPath);
patchFile(cjsPath);
console.log('Patch application complete.');