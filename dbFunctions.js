
const fs = require('fs').promises;
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');

// Read membership records
async function readDb() {
    try {
        const data = await fs.readFile(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

// Save membership records
async function writeDb(data) {
    await fs.writeFile(
        dbPath,
        JSON.stringify(data, null, 2),
        'utf8'
    );
}

module.exports = { readDb, writeDb };
