require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./backend/config/db");
const path = require("path"); // ← AJOUTER CETTE LIGNE

const os = require('os'); // Pour trouver l'IP automatiquement

const app = express();
connectDB();

// ✅ CONFIGURATION CORS AMÉLIORÉE
app.use(cors({
    origin: '*',  // Permet toutes les origines en développement
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.static(__dirname));

// Logger les requêtes
app.use((req, res, next) => {
  console.log("📨 REQUEST:", req.method, req.url);
  next();
});

// Routes
app.use("/api/auth", require("./backend/routes/auth"));
app.use("/api/products", require("./backend/routes/products"));
app.use("/api/orders", require("./backend/routes/orders"));

// ✅ Servir les images uploadées
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Fonction pour trouver l'IP locale
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name in interfaces) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1';
}

// ✅ Démarrer le serveur sur toutes les interfaces
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';  // Écoute sur toutes les interfaces réseau
const localIP = getLocalIP();

app.listen(PORT, HOST, () => {
    console.log("\n🚀 ==================================");
    console.log(`✅ Serveur démarré avec succès !`);
    console.log("=====================================");
    console.log(`📍 Sur votre PC:`);
    console.log(`   📁 Local: http://localhost:${PORT}`);
    console.log(`   🌐 Réseau: http://${localIP}:${PORT}`);
    console.log("=====================================");
    console.log(`📱 Pour votre téléphone:`);
    console.log(`   Utilisez: http://${localIP}:${PORT}`);
    console.log(`   Exemple API: http://${localIP}:${PORT}/api/products`);
    console.log("=====================================\n");
});