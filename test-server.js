const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send('Faith Fusion Youth App - Test Server Running!');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Test server is working' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Test server running on http://localhost:${port}`);
});