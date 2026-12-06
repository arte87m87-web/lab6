const fs = require('fs');
const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const db = require('./db');

const app = express();

const specPath = path.join(__dirname, '..', 'openapi.yaml');
const spec = YAML.parse(fs.readFileSync(specPath, 'utf8'));

app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

module.exports = app;
