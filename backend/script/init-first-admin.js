const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

// Vérification que MONGO_URI est bien chargé
console.log("🔍 Vérification des variables d'environnement :");
console.log("MONGO_URI:", process.env.MONGO_URI ? "✅ Défini" : "❌ NON DÉFINI");
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "✅ Défini" : "❌ NON DÉFINI");

const User = require("../models/User");

async function initFirstAdmin() {
    console.log("🚀 Démarrage de l'initialisation du premier admin...");
    
    try {
        // Vérifier que MONGO_URI existe
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI n'est pas défini dans le fichier .env");
        }

        // Connexion à MongoDB
        console.log("📦 Connexion à MongoDB...");
        console.log("URI:", process.env.MONGO_URI);
        
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connecté à MongoDB");
        
        // Vérifier s'il y a déjà des admins
        const adminCount = await User.countDocuments({ role: "admin" });
        console.log(`📊 Nombre d'admins existants: ${adminCount}`);
        
        if (adminCount === 0) {
            console.log("👤 Aucun admin trouvé, création du premier admin...");
            
            // Mot de passe par défaut
            const defaultPassword = "Admin123!";
            const hashedPassword = await bcrypt.hash(defaultPassword, 10);
            
            const admin = await User.create({
                name: "Super Administrateur",
                email: "admin@monsite.com",
                password: hashedPassword,
                role: "admin"
            });
            
            console.log("\n✅✅✅ PREMIER ADMIN CRÉÉ AVEC SUCCÈS !");
            console.log("📧 Email: admin@monsite.com");
            console.log("🔑 Mot de passe: Admin123!");
            console.log("⚠️  IMPORTANT: Changez ce mot de passe après connexion !\n");
        } else {
            console.log(`ℹ️  Des administrateurs existent déjà (${adminCount})`);
        }
        
    } catch (error) {
        console.error("\n❌❌❌ ERREUR ❌❌❌");
        console.error("Message:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Déconnexion de MongoDB");
    }
}

initFirstAdmin();