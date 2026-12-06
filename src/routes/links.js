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

module.exports = router;
