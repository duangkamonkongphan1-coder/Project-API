import mysql from 'mysql2/promise';

// Create connection pool
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'stock_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize Database and Tables
export const initDB = async () => {
  try {
    // We connect to MySQL without specifying database first to create it if it doesn't exist
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    const dbName = process.env.DB_NAME || 'stock_db';
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`✅ Database ${dbName} checked/created`);
    
    await connection.end();

    // Now create table using the pool
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        stock INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `;
    
    await pool.query(createTableQuery);
    console.log('✅ Table products checked/created');

    // Seed mock data only if table is empty
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM products');
    const count = (rows as any[])[0].count;

    if (count === 0) {
      const mockProducts = [
        ['MacBook Pro 16" M3', 'แล็ปท็อปประสิทธิภาพสูง สำหรับงานสร้างสรรค์', 89900.00, 15],
        ['iPhone 15 Pro Max', 'สมาร์ตโฟน Apple ชิป A17 Pro กล้อง 48MP', 49900.00, 32],
        ['Samsung Galaxy S24 Ultra', 'สมาร์ตโฟน Android พร้อม S Pen และกล้อง 200MP', 39900.00, 28],
        ['Sony WH-1000XM5', 'หูฟังตัดเสียงรบกวนระดับพรีเมียม', 12900.00, 50],
        ['iPad Pro 12.9" M2', 'แท็บเล็ตระดับมืออาชีพ พร้อมรองรับ Apple Pencil', 37900.00, 20],
        ['Dell XPS 15 OLED', 'แล็ปท็อป Windows จอ OLED 3.5K Intel Core i9', 65900.00, 8],
        ['Logitech MX Master 3S', 'เมาส์ไร้สายระดับมืออาชีพ 8000 DPI', 3990.00, 75],
        ['Keychron Q1 Pro', 'คีย์บอร์ด Mechanical ไร้สาย Hot-swappable', 5490.00, 40],
        ['LG UltraWide 34"', 'จอมอนิเตอร์ Curved 3440x1440 IPS 144Hz', 19900.00, 12],
        ['Anker 737 Power Bank', 'พาวเวอร์แบงก์ 24,000mAh ชาร์จเร็ว 140W', 3290.00, 0],
      ];

      const insertQuery = 'INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)';
      for (const product of mockProducts) {
        await pool.query(insertQuery, product);
      }
      console.log('🌱 Seeded 10 mock products successfully');
    } else {
      console.log(`ℹ️  Skipped seeding — table already has ${count} product(s)`);
    }
  } catch (error) {
    console.error('❌ Error initializing database:', error);
  }
};
