// Script para ejecutar servicios con resolución de paths de TypeScript
const path = require('path');
const Module = require('module');

// Resolver paths de TypeScript en tiempo de ejecución
const originalRequire = Module.prototype.require;
const appRoot = path.join(__dirname, '..');

Module.prototype.require = function(id) {
  // Mapear los paths de las librerías compartidas
  if (id.startsWith('@order-lifecycle-platform/')) {
    const libName = id.replace('@order-lifecycle-platform/', '');
    const libPath = path.join(appRoot, 'dist', 'libs', libName, 'src', 'index.js');
    try {
      return originalRequire.call(this, libPath);
    } catch (e) {
      // Si falla, intentar sin la extensión .js
      const libPathWithoutExt = path.join(appRoot, 'dist', 'libs', libName, 'src', 'index');
      return originalRequire.call(this, libPathWithoutExt);
    }
  }
  return originalRequire.call(this, id);
};

// Ejecutar el servicio pasado como argumento
const servicePath = process.argv[2];
if (!servicePath) {
  console.error('Usage: node scripts/run-service.js <service-path>');
  process.exit(1);
}

require(path.join(appRoot, servicePath));

