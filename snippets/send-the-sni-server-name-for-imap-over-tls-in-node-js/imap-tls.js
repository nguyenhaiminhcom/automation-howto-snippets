'use strict';
const net = require('node:net');
const tls = require('node:tls');

// SNI must be a DNS name. An IP address is never sent as SNI.
function sniName(host, servername) {
  const name = servername || host;
  if (!name || net.isIP(name) !== 0) {
    throw new Error('Set servername to the DNS name on the certificate');
  }
  return name;
}

function buildTlsOptions({ host, port = 993, servername, socket }) {
  const options = { servername: sniName(host, servername) };
  if (socket) {
    options.socket = socket; // STARTTLS or proxy: upgrade the existing socket
  } else {
    options.host = host;
    options.port = port;
  }
  return options;
}

// Certificate checks stay on. Node.js verifies the certificate against servername.
function connectImapTls(target, tlsImpl = tls) {
  return new Promise((resolve, reject) => {
    const socket = tlsImpl.connect(buildTlsOptions(target), () => resolve(socket));
    socket.once('error', reject);
  });
}

module.exports = { sniName, buildTlsOptions, connectImapTls };

// Usage:
//   const socket = await connectImapTls({ host: 'example.com', port: 993 });
//   // After STARTTLS on a plain socket:
//   const secure = await connectImapTls({ host: 'example.com', socket: plainSocket });
