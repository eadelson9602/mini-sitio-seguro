# Mini Sitio Web Seguro (Node.js + TypeScript)

Este documento reúne los pasos técnicos mínimos para generar un certificado digital (autofirmado), integrarlo a un servidor HTTPS en Node.js con TypeScript y validar su funcionamiento.

## 1. Descripción de la aplicación

- **Nombre del sistema**: Mini Sitio Web Seguro
- **Stack**: Node.js + TypeScript + Express
- **Funcionalidades mínimas**:
  - Servir contenido estático desde `src/public/`
  - Ruta `GET /` (página de inicio)
  - Ruta `GET /secure` (respuesta por HTTPS)

Estructura relevante:

```
src/
  public/
    index.html
  server.ts        // servidor HTTP/HTTPS
certs/             // certificados (no se versionan)
```

## 2. Requisitos previos

- Node.js 18+ (recomendado)
- TypeScript 5+
- OpenSSL disponible en tu entorno (Windows: Git Bash/WSL o instalar OpenSSL; macOS/Linux: viene por defecto)
- Alternativa opcional: `mkcert` para certificados de desarrollo confiables por el SO

## 3. Instalación de dependencias

```bash
npm install
```

## 4. Generación del certificado digital

Hay dos opciones. Para desarrollo local, se recomienda mkcert; para fines académicos también puedes usar OpenSSL.

### Opción 1 (recomendada): Certificado con mkcert

mkcert genera certificados confiables por tu sistema operativo para dominios locales (p. ej. `localhost`).

Instalación de mkcert:

- Windows (winget):
  ```bash
  winget install FiloSottile.mkcert
  ```
- Windows (Chocolatey):
  ```bash
  choco install mkcert -y
  ```
- macOS (Homebrew):
  ```bash
  brew install mkcert nss
  ```
- Linux (Debian/Ubuntu):
  ```bash
  sudo apt update && sudo apt install -y libnss3-tools
  # instala binario mkcert (via package manager o desde https://github.com/FiloSottile/mkcert)
  ```

Inicializa la CA local (una sola vez):

```bash
mkcert -install
```

Genera certificados para localhost (usa el script ya agregado):

```bash
npm run gen:cert:mkcert
```

Esto creará `certs/cert.pem` y `certs/key.pem` válidos para `localhost`, `127.0.0.1` y `::1`.

### Opción 2: Certificado autofirmado con OpenSSL

Comando (crea `certs/key.pem` y `certs/cert.pem`):

```bash
npm run gen:cert:openssl
```

Equivale a:

```bash
# Crea carpeta certs y genera par clave/certificado por 365 días
openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes \
  -keyout certs/key.pem -out certs/cert.pem \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

Notas Windows: si `openssl` no se reconoce, usa Git Bash/WSL o instala OpenSSL para Windows.

## 5. Configuración del servidor HTTPS

El servidor lee `certs/cert.pem` y `certs/key.pem` automáticamente:

```12:22:src/server.ts
app.get("/secure", (req, res) => {
  res.send(
    "<h1>Ruta segura via HTTPS</h1><p>Esta página se sirve sobre HTTPS.</p>"
  );
});
```

```29:44:src/server.ts
const certDir = path.resolve(__dirname, "..", "certs");
const certPath = path.join(certDir, "cert.pem");
const keyPath = path.join(certDir, "key.pem");
...
httpsServer = https.createServer(credentials, app);
httpsServer.listen(PORT_HTTPS, () => {
  console.log(`HTTPS server running on https://localhost:${PORT_HTTPS}`);
});
```

## 6. Compilar y ejecutar

- Desarrollo (TS en caliente con ts-node + nodemon):

```bash
npm run dev
```

- Compilar TypeScript a `dist/`:

```bash
npm run build
```

- Ejecutar compilado:

```bash
npm start
```

Puertos por defecto:

- HTTP: `http://localhost:8080` (redirige a HTTPS por defecto)
- HTTPS: `https://localhost:8443`

## 7. Pruebas y validación

- Navegador: abre `https://localhost:8443` y `https://localhost:8443/secure`
  - Para certificado autofirmado, el navegador mostrará advertencia: continúa para fines académicos.
- cURL (ver handshake y certificado):

```bash
curl -vk https://localhost:8443/
```

- Redirección HTTP→HTTPS:

```bash
curl -v http://localhost:8080/
```

## 8. Buenas prácticas y seguridad

- Nunca subas `certs/` a Git (está ignorado en `.gitignore`).
- Protege `key.pem` con permisos restrictivos en entornos reales.
- Certificados autofirmados NO son confiables para usuarios finales; usa Let’s Encrypt o una CA en producción.
- Renueva y rota claves periódicamente; documenta fechas y responsables.

## 9. Alternativa Let’s Encrypt (producción)

- En servidores públicos (con DNS), usa `certbot` + Nginx/Apache o un proxy TLS que termine HTTPS y reenvíe tráfico a tu app Node.js.
- No se incluye un paso a paso aquí por requerir dominio y puerto 80/443 abiertos.

## 10. Metadatos para la entrega (orientativo)

- Grupo, curso, fecha de entrega.
- Evidencias: capturas de consola (generación de cert), pantallas del candado/advertencia en navegador y salida de `curl -vk`.
- Nombre de entrega sugerido: `Taller_Certificados_Web_Segura.pdf`.

---

Checklist rápido:

- [ ] `npm run gen:cert:openssl` o `npm run gen:cert:mkcert`
- [ ] `npm run dev` y validar `https://localhost:8443`
- [ ] Capturar evidencias y documentar en PDF
