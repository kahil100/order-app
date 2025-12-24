require('dotenv').config();
const { Client } = require('pg');

const setup = async () => {
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    database: 'postgres', // Connect to default DB to create new one
  });

  try {
    await client.connect();
    
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${process.env.DB_DATABASE}'`);
    if (res.rowCount === 0) {
      console.log(`Database ${process.env.DB_DATABASE} does not exist. Creating...`);
      await client.query(`CREATE DATABASE "${process.env.DB_DATABASE}"`);
      console.log(`Database ${process.env.DB_DATABASE} created successfully.`);
    } else {
      console.log(`Database ${process.env.DB_DATABASE} already exists.`);
    }
  } catch (err) {
    console.error('Error creating database:', err);
  } finally {
    await client.end();
  }
};

setup();

