const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Srini@2005",
  database: "royalshines",
});

db.connect((err) => {
  if (err) {
    console.error("❌ DB connection failed:", err);
    return;
  }
  console.log("✅ MySQL Connected to royalshine DB");

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS feedback (
      id INT AUTO_INCREMENT PRIMARY KEY,
      fullname VARCHAR(100),
      email VARCHAR(100),
      subject VARCHAR(150),
      rating INT,
      message TEXT,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  db.query(createTableQuery, (err, result) => {
    if (err) {
      console.error("❌ Error creating table:", err);
    } else {
      console.log("✅ Feedback table created successfully");
    }
    db.end();
  });
});
