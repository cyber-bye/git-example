

// logging middleware
function logger(req, res, next) {
  console.log(`${req.method} ${req.baseUrl} ${req.path} at ${new Date().toISOString()} ${req.ip} ${req.url}`);
  next();
}

module.exports = logger;