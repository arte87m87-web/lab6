const express = require('express');
const db = require('../db');
const { sendError } = require('../helpers');

const router = express.Router();

router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code],
  );
  if (!row) {
    return sendError(res, 404, 'LINK_NOT_FOUND', 'Link not found');
  }
  return res.redirect(302, row.original_url);
});

module.exports = router;
