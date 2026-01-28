import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
const port = process.env.PORT || 3000;
const secretKey = process.env.JWT_SECRET || 'secret';

app.use(cors());
app.use(express.json());

let items = [
    { id: 1, name: 'Item 1', description: 'Description 1' },
    { id: 2, name: 'Item 2', description: 'Description 2' },
    // Add more sample data here
];

app.get('/api/health', (req, res) => {
    res.status(200).json({ message: 'Server is up and running' });
});

app.get('/api/items', (req, res) => {
    try {
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const item = items.find(item => item.id === id);
        if (!item) return res.status(404).json({ error: 'Item not found' });
        res.status(200).json(item);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.post('/api/items', (req, res) => {
    const { name, description } = req.body;
    try {
        if (!name || !description) return res.status(400).json({ error: 'Name and description are required' });
        const newItem = { id: items.length + 1, name, description };
        items.push(newItem);
        res.status(201).json(newItem);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.put('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, description } = req.body;
    try {
        if (!name || !description) return res.status(400).json({ error: 'Name and description are required' });
        const itemIndex = items.findIndex(item => item.id === id);
        if (itemIndex === -1) return res.status(404).json({ error: 'Item not found' });
        items[itemIndex] = { ...items[itemIndex], name, description };
        res.status(200).json(items[itemIndex]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.delete('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const itemIndex = items.findIndex(item => item.id === id);
        if (itemIndex === -1) return res.status(404).json({ error: 'Item not found' });
        items.splice(itemIndex, 1);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/api/stats', (req, res) => {
    try {
        const stats = { totalItems: items.length };
        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.post('/api/search', (req, res) => {
    const query = req.query.q;
    try {
        if (!query) return res.status(400).json({ error: 'Query parameter is required' });
        const results = items.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});