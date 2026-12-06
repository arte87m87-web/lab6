const express = require('express');
const db = require('../db');
const {
  sendError, isValidUrl, isValidAlias, generateCode, toLink,
} = require('../helpers');

const router = express.Router();

const UNIQUE_VIOLATION = '23505';

router.post('/', async (req, res) => {
  const { url, alias } = req.body || {};

  if (!isValidUrl(url)) {
    return sendError(res, 400, 'INVALID_URL',
      'Field "url" must be a valid http or https address up to 2048 characters');
  }
  if (alias !== undefined && !isValidAlias(alias)) {
    return sendError(res, 400, 'INVALID_ALIAS',
      'Alias must be 3-32 characters: letters, digits, "_" or "-", and not a reserved word');
  }

  const insert = (code) => db.one(
    'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *',
    [code, url],
  );

  let row;
  if (alias !== undefined) {
    try {
      row = await insert(alias);
    } catch (err) {
      if (err.code === UNIQUE_VIOLATION) {
        return sendError(res, 409, 'ALIAS_TAKEN', 'Alias is already in use');
      }
      throw err;
    }
  } else {
    for (let attempt = 0; attempt < 5 && !row; attempt++) {
      try {
        row = await insert(generateCode());
      } catch (err) {
        if (err.code !== UNIQUE_VIOLATION) throw err;
      }
    }
    if (!row) {
      throw new Error('Could not generate a unique code');
    }
  }

  res.status(201)
    .location(`/api/links/${row.code}`)
    .json(toLink(row));
});


router.get('/', async (req, res) => {
  const rows = await db.any(
    'SELECT * FROM links ORDER BY created_at DESC, id DESC',
  );
  res.json(rows.map(toLink));
});

router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'SELECT * FROM links WHERE code = $1',
    [req.params.code],
  );
  if (!row) {
    return sendError(res, 404, 'LINK_NOT_FOUND', 'Link not found');
  }
  return res.json(toLink(row));
});


router.put('/:code', async (req, res) => {
  const { url } = req.body || {};

  if (!isValidUrl(url)) {
    return sendError(res, 400, 'INVALID_URL',
      'Field "url" must be a valid http or https address up to 2048 characters');
  }

  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING *',
    [url, req.params.code],
  );
  if (!row) {
    return sendError(res, 404, 'LINK_NOT_FOUND', 'Link not found');
  }
  return res.json(toLink(row));
});


router.delete('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'DELETE FROM links WHERE code = $1 RETURNING id',
    [req.params.code],
  );
  if (!row) {
    return sendError(res, 404, 'LINK_NOT_FOUND', 'Link not found');
  }
  return res.status(204).end();
});

module.exports = router;

router.delete('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'DELETE FROM links WHERE code = $1 RETURNING id',
    [req.params.code],
  );
  if (!row) {
    return sendError(res, 404, 'LINK_NOT_FOUND', 'Link not found');
  }
  return res.status(204).end();
});

module.exports = router;
