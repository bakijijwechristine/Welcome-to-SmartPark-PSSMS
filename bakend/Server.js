const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Empty password for XAMPP
    database: 'PSSMS',
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
        console.log('\n💡 Make sure MySQL is running:');
        console.log('   - Open XAMPP Control Panel');
        console.log('   - Click Start for MySQL');
        return;
    }
    console.log('✅ Connected to MySQL database');
    createTables();
});

function createTables() {
    // Create Car table
    const createCarTable = `
        CREATE TABLE IF NOT EXISTS Car (
            CarID INT AUTO_INCREMENT PRIMARY KEY,
            PlateNumber VARCHAR(20) NOT NULL UNIQUE,
            DriverName VARCHAR(100) NOT NULL,
            PhoneNumber VARCHAR(15) NOT NULL,
            CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Create ParkingSlot table
    const createParkingSlotTable = `
        CREATE TABLE IF NOT EXISTS ParkingSlot (
            SlotID INT AUTO_INCREMENT PRIMARY KEY,
            SlotNumber VARCHAR(10) NOT NULL UNIQUE,
            SlotStatus VARCHAR(20) DEFAULT 'Available',
            CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Create ParkingRecord table - UPDATED: Using 'Status' instead of 'RecordStatus'
    const createParkingRecordTable = `
        CREATE TABLE IF NOT EXISTS ParkingRecord (
            RecordID INT AUTO_INCREMENT PRIMARY KEY,
            PlateNumber VARCHAR(20) NOT NULL,
            SlotNumber VARCHAR(10) NOT NULL,
            EntryTime DATETIME NOT NULL,
            ExitTime DATETIME,
            Duration DECIMAL(10,2),
            Status ENUM('Active', 'Completed') DEFAULT 'Active',
            FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE,
            FOREIGN KEY (SlotNumber) REFERENCES ParkingSlot(SlotNumber) ON DELETE CASCADE,
            CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Create Payment table
    const createPaymentTable = `
        CREATE TABLE IF NOT EXISTS Payment (
            PaymentID INT AUTO_INCREMENT PRIMARY KEY,
            RecordID INT NOT NULL,
            PlateNumber VARCHAR(20) NOT NULL,
            AmountPaid DECIMAL(10,2) NOT NULL,
            PaymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
            PaymentMethod VARCHAR(50) DEFAULT 'Cash',
            FOREIGN KEY (RecordID) REFERENCES ParkingRecord(RecordID) ON DELETE CASCADE,
            FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE
        )
    `;
    
    // Create User table
    const createUserTable = `
        CREATE TABLE IF NOT EXISTS User (
            UserID INT AUTO_INCREMENT PRIMARY KEY,
            Username VARCHAR(50) NOT NULL UNIQUE,
            Password VARCHAR(255) NOT NULL,
            Role VARCHAR(20) DEFAULT 'Manager',
            CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Drop existing ParkingRecord table if it has the old structure (optional)
    // This ensures we start fresh with the correct schema
    db.query("DROP TABLE IF EXISTS Payment", () => {});
    db.query("DROP TABLE IF EXISTS ParkingRecord", () => {});
    
    // Create tables in correct order
    db.query(createCarTable);
    db.query(createParkingSlotTable);
    db.query(createParkingRecordTable);
    db.query(createPaymentTable);
    db.query(createUserTable);
    
    // Insert sample parking slots
    const sampleSlots = [
        "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ('A1', 'Available')",
        "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ('A2', 'Available')",
        "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ('A3', 'Available')",
        "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ('B1', 'Available')",
        "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ('B2', 'Available')"
    ];
    sampleSlots.forEach(slot => db.query(slot));
    
    // Insert default admin
    bcrypt.hash('admin123', 10, (err, hash) => {
        if (!err) {
            db.query("INSERT IGNORE INTO User (Username, Password, Role) VALUES ('admin', ?, 'Admin')", [hash]);
            console.log('✅ Default admin user: admin / admin123');
        }
    });
    
    console.log('✅ Database tables ready');
}

// ============= TEST ENDPOINT =============
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!', timestamp: new Date().toISOString() });
});

// ============= CAR CRUD =============
app.get('/api/cars', (req, res) => {
    db.query('SELECT * FROM Car ORDER BY CreatedAt DESC', (err, results) => {
        if (err) {
            console.error('Error fetching cars:', err);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

app.post('/api/cars', (req, res) => {
    const { PlateNumber, DriverName, PhoneNumber } = req.body;
    console.log('📝 Adding car:', { PlateNumber, DriverName, PhoneNumber });
    
    if (!PlateNumber || !DriverName || !PhoneNumber) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    
    db.query('INSERT INTO Car (PlateNumber, DriverName, PhoneNumber) VALUES (?, ?, ?)', 
        [PlateNumber, DriverName, PhoneNumber], 
        (err, result) => {
            if (err) {
                console.error('Database error:', err);
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Plate number already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            console.log('✅ Car added, ID:', result.insertId);
            res.json({ message: 'Car added successfully', id: result.insertId });
        }
    );
});

app.put('/api/cars/:id', (req, res) => {
    const { DriverName, PhoneNumber } = req.body;
    db.query('UPDATE Car SET DriverName = ?, PhoneNumber = ? WHERE CarID = ?', 
        [DriverName, PhoneNumber, req.params.id], 
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Car updated successfully' });
        }
    );
});

app.delete('/api/cars/:id', (req, res) => {
    db.query('DELETE FROM Car WHERE CarID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Car deleted successfully' });
    });
});

// ============= PARKING SLOT CRUD =============
app.get('/api/slots', (req, res) => {
    db.query('SELECT * FROM ParkingSlot ORDER BY SlotNumber', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/slots', (req, res) => {
    const { SlotNumber, SlotStatus } = req.body;
    db.query('INSERT INTO ParkingSlot (SlotNumber, SlotStatus) VALUES (?, ?)', 
        [SlotNumber, SlotStatus], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Slot created', id: result.insertId });
        }
    );
});

app.put('/api/slots/:id', (req, res) => {
    const { SlotStatus } = req.body;
    db.query('UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotID = ?', 
        [SlotStatus, req.params.id], 
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Slot updated' });
        }
    );
});

app.delete('/api/slots/:id', (req, res) => {
    db.query('DELETE FROM ParkingSlot WHERE SlotID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Slot deleted' });
    });
});

app.get('/api/available-slots', (req, res) => {
    db.query("SELECT * FROM ParkingSlot WHERE SlotStatus = 'Available'", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ============= PARKING RECORD CRUD (UPDATED - Using 'Status' column) =============

// Get all parking records
app.get('/api/parking-records', (req, res) => {
    db.query('SELECT * FROM ParkingRecord ORDER BY EntryTime DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Record car entry - UPDATED: Using 'Status' instead of 'RecordStatus'
app.post('/api/parking-records', (req, res) => {
    const { PlateNumber, SlotNumber, EntryTime } = req.body;
    console.log('📝 Recording entry:', { PlateNumber, SlotNumber, EntryTime });
    
    // Check if slot is available
    db.query("SELECT SlotStatus FROM ParkingSlot WHERE SlotNumber = ?", [SlotNumber], (err, slots) => {
        if (err) {
            console.error('DB Error:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (slots.length === 0) {
            return res.status(400).json({ message: 'Slot not found' });
        }
        
        if (slots[0]?.SlotStatus !== 'Available') {
            return res.status(400).json({ message: 'Slot is not available' });
        }
        
        // Insert with 'Status' column
        db.query('INSERT INTO ParkingRecord (PlateNumber, SlotNumber, EntryTime, Status) VALUES (?, ?, ?, "Active")', 
            [PlateNumber, SlotNumber, EntryTime], 
            (err, result) => {
                if (err) {
                    console.error('Insert Error:', err);
                    return res.status(500).json({ error: err.message });
                }
                
                // Update slot status to occupied
                db.query('UPDATE ParkingSlot SET SlotStatus = "Occupied" WHERE SlotNumber = ?', [SlotNumber]);
                
                console.log('✅ Entry recorded, ID:', result.insertId);
                res.json({ message: 'Parking record created', id: result.insertId });
            }
        );
    });
});

// Process car exit - UPDATED: Using 'Status' instead of 'RecordStatus'
app.put('/api/parking-records/:id/exit', (req, res) => {
    const { ExitTime } = req.body;
    
    db.query('SELECT * FROM ParkingRecord WHERE RecordID = ?', [req.params.id], (err, records) => {
        if (err) {
            console.error('DB Error:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (records.length === 0) {
            return res.status(404).json({ message: 'Record not found' });
        }
        
        const record = records[0];
        const entry = new Date(record.EntryTime);
        const exit = new Date(ExitTime);
        const hours = Math.ceil((exit - entry) / (1000 * 60 * 60));
        const duration = hours < 1 ? 1 : hours;
        const amount = duration * 500;
        
        // Update with 'Status' column
        db.query('UPDATE ParkingRecord SET ExitTime = ?, Duration = ?, Status = "Completed" WHERE RecordID = ?', 
            [ExitTime, duration, req.params.id], 
            (err) => {
                if (err) {
                    console.error('Update Error:', err);
                    return res.status(500).json({ error: err.message });
                }
                
                // Update slot status back to available
                db.query('UPDATE ParkingSlot SET SlotStatus = "Available" WHERE SlotNumber = ?', [record.SlotNumber]);
                
                console.log('✅ Exit processed, Duration:', duration, 'hours, Amount:', amount, 'RWF');
                res.json({ message: 'Exit processed', duration, amount });
            }
        );
    });
});

// ============= PAYMENT CRUD =============
app.get('/api/payments', (req, res) => {
    db.query('SELECT * FROM Payment ORDER BY PaymentDate DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/payments', (req, res) => {
    const { RecordID, PlateNumber, AmountPaid, PaymentMethod } = req.body;
    db.query('INSERT INTO Payment (RecordID, PlateNumber, AmountPaid, PaymentMethod) VALUES (?, ?, ?, ?)', 
        [RecordID, PlateNumber, AmountPaid, PaymentMethod], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Payment recorded', id: result.insertId });
        }
    );
});

// ============= REPORTS =============
app.get('/api/bill/:recordId', (req, res) => {
    db.query(`SELECT pr.PlateNumber, pr.EntryTime, pr.ExitTime, pr.Duration, 
                     p.AmountPaid, p.PaymentDate, c.DriverName, c.PhoneNumber, pr.SlotNumber
              FROM ParkingRecord pr
              JOIN Car c ON pr.PlateNumber = c.PlateNumber
              LEFT JOIN Payment p ON pr.RecordID = p.RecordID
              WHERE pr.RecordID = ?`, 
        [req.params.recordId], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) return res.status(404).json({ message: 'Bill not found' });
            res.json(results[0]);
        }
    );
});

app.get('/api/daily-report', (req, res) => {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    
    db.query(`SELECT pr.PlateNumber, pr.EntryTime, pr.ExitTime, pr.Duration, 
                     p.AmountPaid, p.PaymentDate, c.DriverName
              FROM ParkingRecord pr
              JOIN Car c ON pr.PlateNumber = c.PlateNumber
              JOIN Payment p ON pr.RecordID = p.RecordID
              WHERE DATE(p.PaymentDate) = ?
              ORDER BY p.PaymentDate DESC`, 
        [date], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            const total = results.reduce((sum, r) => sum + (parseFloat(r.AmountPaid) || 0), 0);
            res.json({ date, records: results, total });
        }
    );
});

// ============= LOGIN & REGISTER =============
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM User WHERE Username = ?', [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        
        const user = results[0];
        bcrypt.compare(password, user.Password, (err, isValid) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!isValid) return res.status(401).json({ message: 'Invalid credentials' });
            
            const token = jwt.sign({ userId: user.UserID, username: user.Username, role: user.Role }, 'secret_key', { expiresIn: '24h' });
            res.json({ message: 'Login successful', token, username: user.Username, role: user.Role });
        });
    });
});

app.post('/api/register', (req, res) => {
    const { username, password, confirm_password, role } = req.body;
    
    if (!username || !password) return res.status(400).json({ message: 'Username and password required' });
    if (password !== confirm_password) return res.status(400).json({ message: 'Passwords do not match' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    
    db.query('SELECT * FROM User WHERE Username = ?', [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) return res.status(400).json({ message: 'Username already exists' });
        
        bcrypt.hash(password, 10, (err, hash) => {
            if (err) return res.status(500).json({ error: 'Error hashing password' });
            
            const userRole = role || 'Manager';
            db.query('INSERT INTO User (Username, Password, Role) VALUES (?, ?, ?)', [username, hash, userRole], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                
                const token = jwt.sign({ userId: result.insertId, username: username, role: userRole }, 'secret_key', { expiresIn: '24h' });
                res.json({ message: 'Registration successful!', token, username: username, role: userRole });
            });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log('📝 Available Endpoints:');
    console.log('   GET  http://localhost:5001/api/test');
    console.log('   GET  http://localhost:5001/api/cars');
    console.log('   POST http://localhost:5001/api/cars');
    console.log('   GET  http://localhost:5001/api/slots');
    console.log('   POST http://localhost:5001/api/parking-records');
    console.log('   PUT  http://localhost:5001/api/parking-records/:id/exit');
    console.log('\n🔐 Default login: admin / admin123\n');
});