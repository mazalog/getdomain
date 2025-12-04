const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar CORS para permitir iframes desde cualquier origen
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'ALLOWALL');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Función para extraer el dominio desde el Referer
function getDomainFromRequest(req) {
  // Intentar obtener desde el header Referer
  const referer = req.get('Referer') || req.get('Referrer');
  
  if (referer) {
    try {
      const url = new URL(referer);
      return url.origin; // Retorna protocolo + dominio + puerto
    } catch (e) {
      return referer; // Si no se puede parsear, retornar el valor original
    }
  }
  
  // Si no hay Referer, intentar con Origin
  const origin = req.get('Origin');
  if (origin) {
    return origin;
  }
  
  // Si no hay ninguno, usar el host de la petición actual
  return req.get('Host') || 'No detectado';
}

// Ruta principal que renderiza el HTML
app.get('/', (req, res) => {
  const domain = getDomainFromRequest(req);
  
  // Leer el archivo HTML y reemplazar el placeholder con el dominio
  const fs = require('fs');
  const htmlPath = path.join(__dirname, 'index.html');
  
  fs.readFile(htmlPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).send('Error al cargar la página');
    }
    
    // Reemplazar el placeholder {{DOMAIN}} con el dominio detectado
    const html = data.replace('{{DOMAIN}}', domain);
    res.send(html);
  });
});

// Ruta API para obtener el dominio en formato JSON
app.get('/api/domain', (req, res) => {
  const domain = getDomainFromRequest(req);
  res.json({
    domain: domain,
    referer: req.get('Referer') || req.get('Referrer') || null,
    origin: req.get('Origin') || null,
    host: req.get('Host') || null,
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Listo para recibir peticiones desde iframes`);
});

