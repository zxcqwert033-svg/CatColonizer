const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const port = 8765;

app.use(express.static(path.join(__dirname, 'public')));
let eventId = 0;
app.get('/status', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'ok', eventId });
});
function showCat(req, res) {
  // Optional ?source=... identifies the caller in the server log.
  if (typeof req.query.source === 'string')
    console.log('Colonize source:', req.query.source.slice(0, 100).replace(/[\r\n]/g, ' '));
  eventId = Math.max(Date.now(), eventId + 1);
  io.emit('show_cat', { eventId });
  res.status(200).json({ status: 'ok' });
}
app.get('/colonize', showCat);
app.post('/colonize', showCat);

server.listen(port, '0.0.0.0', () => {
  console.log(`Local: http://localhost:${port}`);
  for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal)
        console.log(`${name}: http://${address.address}:${port}`);
    }
  }
});
