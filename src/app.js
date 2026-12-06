const fs = require('fs');
const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const db = require('./db');
const { sendError } = require('./helpers');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');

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
app.use('/api/links', linksRouter);
app.use('/', redirectRouter);

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
});

module.exports = app;
