import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env relative to this file
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

let pool = null;

function cleanVal(v) {
  if (!v || typeof v !== 'string') return v;
  return v.split('#')[0].replace(/^["']|["']$/g, '').trim();
}

export function getPool() {
  if (pool) return pool;

  const rawUser = cleanVal(process.env.DB_USER);
  const rawPassword = cleanVal(process.env.DB_PASSWORD);
  const rawDatabase = cleanVal(process.env.DB_NAME);
  const rawHost = cleanVal(process.env.DB_HOST) || '127.0.0.1';
  const rawPort = parseInt(cleanVal(process.env.DB_PORT) || '3306', 10);
  let rawSocket = cleanVal(process.env.DB_SOCKET);

  // Check known socket locations on Linux / cPanel
  if (!rawSocket || !fs.existsSync(rawSocket)) {
    const candidates = ['/var/lib/mysql/mysql.sock', '/tmp/mysql.sock', '/var/run/mysqld/mysqld.sock'];
    for (const c of candidates) {
      if (fs.existsSync(c)) {
        rawSocket = c;
        break;
      }
    }
  }

  // 1. Try Unix Socket if socket file exists on disk
  if (rawSocket && fs.existsSync(rawSocket) && rawUser && rawDatabase) {
    try {
      const socketConfig = {
        user: rawUser,
        password: rawPassword,
        database: rawDatabase,
        socketPath: rawSocket,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        connectTimeout: 5000,
      };
      console.log(`🔌 Connecting to MySQL via Unix Socket (${rawUser}@${rawSocket}/${rawDatabase})...`);
      pool = mysql.createPool(socketConfig);
      return pool;
    } catch (e) {
      console.warn('Unix socket pool creation failed, trying TCP fallback:', e.message);
    }
  }

  // 2. DATABASE_URL format if provided
  let dbUrl = cleanVal(process.env.DATABASE_URL);
  if (dbUrl && typeof dbUrl === 'string' && dbUrl.trim().length > 0) {
    if (dbUrl.includes('@localhost') && !dbUrl.includes('socketPath=')) {
      dbUrl = dbUrl.replace('@localhost', '@127.0.0.1');
    }

    try {
      pool = mysql.createPool({
        uri: dbUrl,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        connectTimeout: 5000,
      });
      console.log('✅ MySQL Pool connected via DATABASE_URL URI.');
      return pool;
    } catch (err) {
      console.warn('⚠️ Could not connect via DATABASE_URL URI, trying TCP fallback:', err.message);
    }
  }

  // 3. TCP Fallback (127.0.0.1)
  const tcpConfig = {
    host: rawHost === 'localhost' ? '127.0.0.1' : rawHost,
    port: rawPort,
    user: rawUser,
    password: rawPassword,
    database: rawDatabase,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    connectTimeout: 5000,
  };

  console.log(`🔌 Connecting to MySQL via TCP (${rawUser}@${tcpConfig.host}:${rawPort}/${rawDatabase})...`);
  pool = mysql.createPool(tcpConfig);
  return pool;
}

export async function query(sql, params = []) {
  const connectionPool = getPool();
  const [rows] = await connectionPool.execute(sql, params);
  return rows;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}

export default {
  getPool,
  query,
  queryOne,
};
