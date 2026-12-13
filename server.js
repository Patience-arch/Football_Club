const express = require('express');
const { readDb, writeDb } = require('./dbFunctions');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(__dirname));

app.get('/api/members', async (req, res) => {
    try {
        const members = await readDb();
        res.json(members);
    } catch (error) {
        res.status(500).json({ message: 'Unable to retrieve members' });
    }
});

app.post('/api/members', async (req, res) => {
    try {
        const members = await readDb();

        const newMember = {
            id: Date.now(),
            ...req.body,
            dateRegistered: new Date().toISOString()
        };

        members.push(newMember);

        await writeDb(members);

        res.status(201).json({
            message: 'Membership registered successfully',
            member: newMember
        });
    } catch (error) {
        res.status(500).json({ message: 'Unable to save membership' });
    }
});

app.listen(PORT, () => {
    console.log(`Apex FC server running at http://localhost:${PORT}`);
});