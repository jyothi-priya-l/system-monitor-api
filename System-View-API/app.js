const { log, error } = require("console");
const http = require("http");
const os = require("os");
const process = require("process");
const url = require("url");

//! format bytes to human-readable format
function formatBytes(bytes, decimal = 2) {
  if (bytes === 0) return "0 bytes";
  //set base unit
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat(bytes / Math.pow(k, i)).toFixed(decimal) + " " + sizes[i];
}

//? format seconds to human readable time
function formatTime(seconds) {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const second = Math.floor(seconds % 60);
  return `${days}d ${hours}h ${minutes}m ${second}s`;
}
// console.log(os.cpus()[0]);

//* Get cpu info
const getCpuInfo = () => {
  const model = os.cpus()[0].model;
  //console.log(model);
  const cores = os.cpus().length;
  const architecture = os.arch();
  const loadAvg = os.loadavg();

  return { model, cores, architecture, loadAvg };
};

//* Get memory info
const getMemoryInfo = () => {
  const total = formatBytes(os.totalmem());
  //console.log(total);
  const free = formatBytes(os.freemem());
  //console.log({total,free});
  const usage = ((1 - os.freemem() / os.totalmem()) * 100).toFixed(2) + "%";
  return { total, free, usage };
};

//* Get os info
const getOsInfo = () => {
  const platform = os.platform();
  const type = os.type();
  const release = os.release();
  const hostname = os.hostname();
  const uptime = formatTime(os.uptime());

  return { platform, type, release, hostname, uptime };
};

//* Get user info
const getUserInfo = () => {
  const user = os.userInfo();
  return user;
};

//* Get network info
const getNetworkInfo = () => {
  const network = os.networkInterfaces();
  return network;
};
//* Get process info
const getProcessInfo = () => {
  const pid = process.pid;
  const title = process.title;
  const nodeVersion = process.version;
  const uptime = formatTime(process.uptime());
  cwd: process.cwd();
  return {
    pid,
    title,
    nodeVersion,
    uptime,
    memoryUsage: {
      rss: formatBytes(process.memoryUsage().rss),
      heapTotal: formatBytes(process.memoryUsage().heapTotal),
      heapUsed: formatBytes(process.memoryUsage().heapUsed),
      external: formatBytes(process.memoryUsage().external),
    },
    env: {
      NODE_ENV: process.env.NODE_ENV || "Not set",
    },
  };
};

//! HTTP Server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  //set the content
  res.setHeader("content-Type", "application/json");
  if (parsedUrl.pathname === "/") {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        name: "SYSTEM VIEW APPLICATION",
        description: "Access system stats via simple JSON Routes",
        routes: ["/cpu", "/os", "/memory", "/user", "/process", "/network"],
      })
    );
  } else if (parsedUrl.pathname === "/cpu") {
    res.statusCode = 200;
    res.end(JSON.stringify(getCpuInfo(), null, 2));
  } else if (parsedUrl.pathname === "/os") {
    res.statusCode = 200;
    res.end(JSON.stringify(getOsInfo(), null, 2));
  } else if (parsedUrl.pathname === "/user") {
    res.statusCode = 200;
    res.end(JSON.stringify(getUserInfo(), null, 2));
  } else if (parsedUrl.pathname === "/process") {
    res.statusCode = 200;
    res.end(JSON.stringify(getProcessInfo(), null, 2));
  } else if (parsedUrl.pathname === "/network") {
    res.statusCode = 200;
    res.end(JSON.stringify(getNetworkInfo(), null, 2));
  } else {
    res.statusCode = 404;
    res.end(
      JSON.stringify({
        error: "Route not found",
      })
    );
  }
});

//! Start the server
const PORT = 5000;
server.listen(PORT, () => {
  console.log(`System-View is running at http://localhost:${PORT}`);
});
