const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'military_assets.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            base TEXT
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS opening_balances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            base TEXT NOT NULL,
            equipment_type TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            UNIQUE(base, equipment_type)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS purchases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            equipment_type TEXT NOT NULL,
            base TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            user_id INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS transfers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            equipment_type TEXT NOT NULL,
            from_base TEXT NOT NULL,
            to_base TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            user_id INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            equipment_type TEXT NOT NULL,
            base TEXT NOT NULL,
            assigned_to TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            status TEXT NOT NULL, -- 'Assigned' or 'Expended'
            user_id INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed initial admin user if not exists
        db.get("SELECT * FROM users WHERE username = 'admin'", async (err, row) => {
            if (!row) {
                const hashed = await bcrypt.hash('admin123', 10);
                db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hashed, 'Admin']);
                
                // Seed some dummy users
                const bcHash = await bcrypt.hash('commander123', 10);
                db.run("INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)", ['commander_a', bcHash, 'Base Commander', 'Base Alpha']);
                db.run("INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)", ['commander_b', bcHash, 'Base Commander', 'Base Bravo']);

                const logHash = await bcrypt.hash('logistics123', 10);
                db.run("INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)", ['logistics_a', logHash, 'Logistics Officer', 'Base Alpha']);
                
                // Seed Opening Balances
                db.run("INSERT INTO opening_balances (base, equipment_type, quantity) VALUES ('Base Alpha', 'M4 Rifle', 100)");
                db.run("INSERT INTO opening_balances (base, equipment_type, quantity) VALUES ('Base Alpha', 'Humvee', 10)");
                db.run("INSERT INTO opening_balances (base, equipment_type, quantity) VALUES ('Base Bravo', 'M4 Rifle', 80)");
                db.run("INSERT INTO opening_balances (base, equipment_type, quantity) VALUES ('Base Bravo', 'Humvee', 5)");
                
                // Seed an initial purchase
                db.run("INSERT INTO purchases (date, equipment_type, base, quantity, user_id) VALUES ('2023-10-01', 'M4 Rifle', 'Base Alpha', 20, 1)");
            }
        });
    });
}

module.exports = db;
