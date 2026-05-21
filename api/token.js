module.exports = function handler(req, res) {
  res.status(200).json({ token: process.env.STRATZ_TOKEN });
}
