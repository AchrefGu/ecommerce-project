const express = require("express");
const Product = require("../models/Product");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// CONFIG MULTER - Chemin corrigé
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Chemin absolu pour éviter les problèmes
    const uploadPath = path.join(__dirname, "../../uploads/");
    
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Nom de fichier plus propre
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'product-' + uniqueSuffix + ext);
  }
});

// Filtre pour n'accepter que les images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Seules les images sont autorisées"), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 Mo max
});

// ✅ Ajouter produit (admin seulement)
router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    console.log("📝 POST /api/products - Tentative d'ajout");
    console.log("👤 Utilisateur:", req.user ? req.user.id : "Non authentifié");
    console.log("👑 Rôle:", req.user ? req.user.role : "N/A");
    
    // Vérifier si l'utilisateur est admin
    if (req.user.role !== "admin") {
      console.log("❌ Accès refusé - L'utilisateur n'est pas admin");
      return res.status(403).json({ message: "Accès refusé - Réservé aux administrateurs" });
    }

    // Validation des champs requis
    if (!req.body.name || !req.body.price) {
      return res.status(400).json({ message: "Nom et prix requis" });
    }

    // Créer le produit
    const product = new Product({
      name: req.body.name,
      price: parseFloat(req.body.price),
      description: req.body.description || "",
      image: req.file ? req.file.filename : null
    });

    await product.save();
    console.log("✅ Produit ajouté avec succès. ID:", product._id);
    
    res.status(201).json({ 
      message: "Produit ajouté avec succès",
      product: product 
    });

  } catch (err) {
    console.error("❌ Erreur ajout produit:", err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ GET tous les produits (public)
router.get("/", async (req, res) => {
  try {
    console.log("📦 GET /api/products - Demande de la liste");
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error("❌ Erreur récupération produits:", err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ GET un produit par ID (public)
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ DELETE un produit (admin seulement)
router.delete("/:id", auth, async (req, res) => {
  try {
    console.log("🗑️ DELETE /api/products - Tentative de suppression");
    
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    // Supprimer l'image si elle existe
    if (product.image) {
      const imagePath = path.join(__dirname, "../../uploads/", product.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log("🖼️ Image supprimée:", product.image);
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    console.log("✅ Produit supprimé:", req.params.id);
    
    res.json({ message: "Produit supprimé avec succès" });
  } catch (err) {
    console.error("❌ Erreur suppression:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;