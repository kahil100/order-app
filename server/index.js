require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Database Connection ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- Database Initialization ---
const initDB = async () => {
  try {
    // 1. Create Menus Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS menus (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price INTEGER NOT NULL,
        description TEXT,
        image VARCHAR(255),
        stock_quantity INTEGER DEFAULT 0
      );
    `);

    // 2. Create Options Table (New!)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS options (
        id SERIAL PRIMARY KEY,
        menu_id INTEGER REFERENCES menus(id) ON DELETE CASCADE,
        name VARCHAR(50) NOT NULL,
        price INTEGER DEFAULT 0
      );
    `);

    // 3. Create Orders Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        items JSONB NOT NULL,
        total_amount INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT '주문 접수',
        ordered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Seed Initial Data
    const menuCount = await pool.query('SELECT COUNT(*) FROM menus');
    if (parseInt(menuCount.rows[0].count) === 0) {
      const initialMenus = [
        { name: '아메리카노(ICE)', price: 4000, description: '시원하고 깔끔한 아이스 아메리카노', image: 'https://images.unsplash.com/photo-1517959105821-eaf2591984ca?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 },
        { name: '아메리카노(HOT)', price: 4000, description: '따뜻하고 깊은 풍미의 핫 아메리카노', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 },
        { name: '카페라떼', price: 5000, description: '부드러운 우유와 에스프레소의 조화', image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 },
        { name: '카푸치노', price: 5000, description: '풍부한 거품을 즐기는 카푸치노', image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 },
        { name: '바닐라 라떼', price: 5500, description: '달콤한 바닐라 향이 가득한 라떼', image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 },
        { name: '카라멜 마키아또', price: 5500, description: '달콤한 카라멜 소스와 우유의 만남', image: 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?q=80&w=500&auto=format&fit=crop', stock_quantity: 10 }
      ];

      for (const menu of initialMenus) {
        const res = await pool.query(
          'INSERT INTO menus (name, price, description, image, stock_quantity) VALUES ($1, $2, $3, $4, $5) RETURNING id',
          [menu.name, menu.price, menu.description, menu.image, menu.stock_quantity]
        );
        const menuId = res.rows[0].id;

        // Seed Options for each menu
        await pool.query('INSERT INTO options (menu_id, name, price) VALUES ($1, $2, $3)', [menuId, '샷 추가', 500]);
        await pool.query('INSERT INTO options (menu_id, name, price) VALUES ($1, $2, $3)', [menuId, '시럽 추가', 0]);
      }
      console.log('Initial menus and options seeded.');
    }
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
  }
};

initDB();

// --- API Endpoints ---

// 1. Get Menus (with Options)
app.get('/api/menus', async (req, res) => {
  try {
    // Join menus with options and aggregate options into a JSON array
    const query = `
      SELECT m.*, 
             COALESCE(JSON_AGG(JSON_BUILD_OBJECT('id', o.id, 'name', o.name, 'price', o.price) ORDER BY o.id) FILTER (WHERE o.id IS NOT NULL), '[]') AS options
      FROM menus m
      LEFT JOIN options o ON m.id = o.menu_id
      GROUP BY m.id
      ORDER BY m.id ASC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Create Order
app.post('/api/orders', async (req, res) => {
  const { items, totalAmount } = req.body;
  
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'No items in order' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN'); 

    // Stock Validation & Deduction
    for (const item of items) {
      const menuRes = await client.query('SELECT * FROM menus WHERE id = $1', [item.id]);
      const menu = menuRes.rows[0];

      if (!menu) {
        throw new Error(`Menu item ${item.id} not found`);
      }
      if (menu.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${menu.name}`);
      }

      await client.query(
        'UPDATE menus SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, item.id]
      );
    }

    // Create Order
    const insertOrderQuery = `
      INSERT INTO orders (items, total_amount)
      VALUES ($1, $2)
      RETURNING *
    `;
    const orderRes = await client.query(insertOrderQuery, [JSON.stringify(items), totalAmount]);
    
    await client.query('COMMIT'); 

    res.status(201).json(orderRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// 3. Get All Orders
app.get('/api/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY ordered_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Get Order by ID
app.get('/api/orders/:id', async (req, res) => {
  const orderId = parseInt(req.params.id);
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Update Order Status
app.patch('/api/orders/:id/status', async (req, res) => {
  const orderId = parseInt(req.params.id);
  const { status } = req.body;
  
  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, orderId]
    );
    
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Update Menu Stock
app.patch('/api/menus/:id/stock', async (req, res) => {
  const menuId = parseInt(req.params.id);
  const { quantity, delta } = req.body;
  
  try {
    let query = '';
    let params = [];

    if (quantity !== undefined) {
      query = 'UPDATE menus SET stock_quantity = $1 WHERE id = $2 RETURNING *';
      params = [quantity, menuId];
    } else if (delta !== undefined) {
      query = 'UPDATE menus SET stock_quantity = GREATEST(0, stock_quantity + $1) WHERE id = $2 RETURNING *';
      params = [delta, menuId];
    } else {
      return res.status(400).json({ error: 'Missing quantity or delta' });
    }

    const result = await pool.query(query, params);

    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ error: 'Menu not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
