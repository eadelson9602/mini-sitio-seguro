import fs from "fs";
import http from "http";
import https from "https";
import path from "path";
import express from "express";

const app = express();
const PORT_HTTP = 8083;
const PORT_HTTPS = 8443;

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, "public")));

app.get("/secure", (req, res) => {
  res.send(
    "<h1>Ruta segura via HTTPS</h1><p>Esta página se sirve sobre HTTPS.</p>"
  );
});

// Ruta raíz
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Opcional: Si quieres redirigir HTTP a HTTPS
const enableHttpToHttpsRedirect = true;

// Cargar certificados (path relativo al directorio de ejecución)
const certDir = path.resolve(__dirname, "..", "certs");
const certPath = path.join(certDir, "cert.pem");
const keyPath = path.join(certDir, "key.pem");

let httpsServer: https.Server | null = null;

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  const privateKey = fs.readFileSync(keyPath, "utf8");
  const certificate = fs.readFileSync(certPath, "utf8");
  const credentials = { key: privateKey, cert: certificate };

  httpsServer = https.createServer(credentials, app);
  httpsServer.listen(PORT_HTTPS, () => {
    console.log(`HTTPS server running on https://localhost:${PORT_HTTPS}`);
  });
} else {
  console.warn(
    "No se encontraron certificados en ./certs. Ejecuta la guía para generarlos."
  );
}

if (enableHttpToHttpsRedirect) {
  const httpApp = express();
  httpApp.use((req, res) => {
    // redirigir a https manteniendo la ruta
    const host = req.headers.host?.split(":")[0] ?? "localhost";
    res.redirect(`https://${host}:${PORT_HTTPS}${req.url}`);
  });
  http.createServer(httpApp).listen(PORT_HTTP, () => {
    console.log(
      `HTTP server (redirect) running on http://localhost:${PORT_HTTP}`
    );
  });
} else {
  app.listen(PORT_HTTP, () => {
    console.log(`HTTP server running on http://localhost:${PORT_HTTP}`);
  });
}
