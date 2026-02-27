const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  try {
    // Récupérer le header Authorization
    const authHeader = req.header("Authorization");
    console.log("🔍 Auth header reçu:", authHeader ? "Présent" : "Absent");
    
    if (!authHeader) {
      return res.status(401).json({ message: "Accès refusé - Token manquant" });
    }

    // Extraire le token (supporte "Bearer [token]" ou juste le token)
    let token = authHeader;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7); // Enlève "Bearer "
    }
    
    console.log("🔑 Token extrait, longueur:", token.length);

    // Vérifier le token
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token vérifié - Utilisateur ID:", verified.id, "Rôle:", verified.role);
    
    req.user = verified;
    next();
    
  } catch (err) {
    console.log("❌ Erreur vérification token:", err.message);
    
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expiré - Veuillez vous reconnecter" });
    }
    
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Token invalide" });
    }
    
    res.status(500).json({ message: "Erreur serveur" });
  }
};