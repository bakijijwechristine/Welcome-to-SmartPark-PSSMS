const mysql = require('mysql2');

const passwords = ['', 'root', 'password', 'mysql', 'admin', '123456', 'P@ssw0rd', 'root123'];

console.log('🔍 Testing MySQL passwords...\n');

passwords.forEach(pwd => {
    const connection = mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: pwd,
        port: 3306
    });
    
    connection.connect((err) => {
        if (err) {
            console.log(`❌ Password: "${pwd === '' ? '(empty)' : pwd}" - FAILED`);
        } else {
            console.log(`\n✅✅✅ CORRECT PASSWORD FOUND: "${pwd === '' ? '(empty)' : pwd}" ✅✅✅\n`);
            connection.end();
            process.exit(0);
        }
    });
});

console.log('\n💡 No password worked. Make sure MySQL is running.');