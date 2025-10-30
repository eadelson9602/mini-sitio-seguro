const fs = require("fs");
const path = require("path");

const srcDir = path.resolve(__dirname, "..", "src", "public");
const destDir = path.resolve(__dirname, "..", "dist", "public");

function copyDir(source, destination) {
  if (!fs.existsSync(source)) {
    console.log(`No existe ${source}, nada que copiar.`);
    return;
  }
  fs.mkdirSync(destination, { recursive: true });
  if (typeof fs.cp === "function") {
    fs.cp(source, destination, { recursive: true }, (err) => {
      if (err) {
        console.error("Error copiando public:", err);
        process.exit(1);
      } else {
        console.log(`Copiado: ${source} -> ${destination}`);
      }
    });
  } else {
    const entries = fs.readdirSync(source, { withFileTypes: true });
    for (const entry of entries) {
      const srcPath = path.join(source, entry.name);
      const dstPath = path.join(destination, entry.name);
      if (entry.isDirectory()) {
        copyDir(srcPath, dstPath);
      } else {
        fs.copyFileSync(srcPath, dstPath);
      }
    }
    console.log(`Copiado: ${source} -> ${destination}`);
  }
}

copyDir(srcDir, destDir);
