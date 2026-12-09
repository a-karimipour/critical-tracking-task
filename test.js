// node test.js  -> prints each check, exits with code 1 if any check fails.
const { runChecks } = require('./checks.js');
const res = runChecks();
for (const r of res) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}\n      ${r.detail}`);
const failed = res.filter((r) => !r.pass).length;
console.log(`\n${res.length - failed}/${res.length} checks passed`);
process.exit(failed ? 1 : 0);
