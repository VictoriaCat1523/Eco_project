// Compile lib files to a temporary folder before running this test.
const assert = require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(process.argv[2]);
const a = require(path.join(dir, 'aiEngine.js'));
const t = require(path.join(dir, 'types.js'));
const s = require(path.join(dir, 'shuffle.js'));
assert.equal(a.offlineSort('стеклянная бутылка').material, 'Стекло');
assert.equal(a.offlineSort('алюминиевая банка').material, 'Металл');
assert.equal(a.offlineSort('батарейка в коробке').material, 'Опасные отходы');
assert.equal(a.offlineSort('неизвестно').confident, false);
assert.equal(a.offlineQuiz(1).length, 3);
assert.equal(a.offlineDiy('стул').length, 5);
assert.equal(t.levelFor(1000).name, 'Эко-герой');
assert.deepEqual(s.shuffle([1,2,3]).sort(), [1,2,3]);
console.log('8 checks passed');
