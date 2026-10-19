const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Servir les fichiers statiques (HTML, CSS, JS) du dossier parent
app.use(express.static(path.join(__dirname, '..')));

// Routes pour servir index.html et admin.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'admin.html'));
});

// Initialisation de la base SQLite
const dbPath = path.join(__dirname, 'verifications.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erreur lors de la connexion à SQLite:', err.message);
    } else {
        console.log('Connecté à la base SQLite.');
    }
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS verifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        value TEXT NOT NULL,
        result TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        user_agent TEXT
    )`);
});

// Route pour enregistrer une vérification
app.post('/api/verifications', (req, res) => {
    const { type, value, result, timestamp, user_agent } = req.body;
    if (!type || !value || !result || !timestamp) {
        return res.status(400).json({ error: 'Champs manquants.' });
    }
    db.run(
        `INSERT INTO verifications (type, value, result, timestamp, user_agent) VALUES (?, ?, ?, ?, ?)`,
        [type, value, result, timestamp, user_agent || ''],
        function (err) {
            if (err) {
                console.error('Erreur lors de l\'insertion:', err.message);
                return res.status(500).json({ error: 'Erreur lors de l\'insertion.' });
            }
            res.json({ success: true, id: this.lastID });
        }
    );
});

// Route pour récupérer toutes les vérifications (optionnel)
app.get('/api/verifications', (req, res) => {
    db.all('SELECT * FROM verifications ORDER BY id DESC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Erreur lors de la récupération.' });
        }
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Serveur backend démarré sur http://localhost:${PORT}`);
});
