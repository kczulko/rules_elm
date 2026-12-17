const fs = require('node:fs');
const { extractExposedPossiblyTests } = require('../npm/node_modules/elm-test/lib/Parser')

const args = process.argv.slice(2);
const fileToExamine = args[0];
const fileToCreate = args[1]

console.log(fileToExamine)
console.log(fileToCreate)

/**
 * Reads a file in chunks as a synchronous Generator<Buffer, void>.
 * @param {string} filepath
 * @param {number} [chunkSize=4096]
 * @returns {Generator<Buffer, void>}
 */
function* readFileChunked(filepath, chunkSize = 4096) {
  const fd = fs.openSync(filepath, "r");
  const buffer = Buffer.alloc(chunkSize);

  try {
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buffer, 0, chunkSize, null)) > 0) {
      // Slice or copy so downstream consumers don't get mutated buffer data
      yield Buffer.from(buffer.subarray(0, bytesRead));
    }
  } finally {
    // Guaranteed to run when the generator finishes OR when readChunked.return() is called
    fs.closeSync(fd);
  }
}

const possiblyTests = extractExposedPossiblyTests(
    fileToExamine,
    readFileChunked(fileToExamine)
)

fs.writeFile(fileToCreate, JSON.stringify(possiblyTests), err => {
    if (err) {
        console.log(err)
        process.exit(-1);
    }
});
