const API = "/api";

// ======================
// AUTH
// ======================

function saveToken(token) {
  localStorage.setItem("token", token);
}

function getToken() {
  return localStorage.getItem("token");
}

function logout() {
  localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("username");
    document.getElementById('username').textContent = 'Compte';
    alert("Déconnecté avec succès");
  window.location.href = "login.html";
}

// ======================
// PRODUCTS
// ======================




// Mettre à jour la quantité
function updateQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || {};
    
    if (!cart[productId]) {
        cart[productId] = { quantity: 0 };
    }
    
    // Nouvelle quantité
    const newQuantity = Math.max(0, (cart[productId].quantity || 0) + change);
    
    if (newQuantity === 0) {
        delete cart[productId];
    } else {
        // Trouver le produit pour avoir le prix
        const product = products.find(p => p._id === productId);
        cart[productId] = {
            quantity: newQuantity,
            price: product.price,
            name: product.name,
            image: product.image
        };
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Mettre à jour l'affichage
    document.getElementById(`qty-${productId}`).textContent = newQuantity;
    
    // Mettre à jour le bouton -
    const minusBtn = event.target.closest('.quantity-btn')?.previousElementSibling || 
                     document.querySelector(`[onclick*="'${productId}'"][onclick*="-1"]`);
    if (minusBtn) {
        minusBtn.disabled = newQuantity === 0;
    }
    
    // Mettre à jour le total pour ce produit
    const product = products.find(p => p._id === productId);
    const totalElement = document.getElementById(`total-${productId}`);
    if (totalElement) {
        totalElement.textContent = (newQuantity * product.price).toFixed(2) + ' €';
    }
    
    // Mettre à jour le compteur du panier
    updateCartCount();
}

// Récupérer un item du panier
function getCartItem(productId) {
    const cart = JSON.parse(localStorage.getItem('cart')) || {};
    return cart[productId];
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || {};
    const count = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

// Commander un produit
function commander(productId) {
    const token = localStorage.getItem("token");
    
    if (!token) {
        alert("Veuillez vous connecter pour commander");
        showLoginModal();
        return;
    }
    
    // Rediriger vers la page panier
    window.location.href = "carte.html";
}

// Filtrer les produits
function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const sortBy = document.getElementById('sortSelect').value;
    
    let filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        (p.description && p.description.toLowerCase().includes(searchTerm))
    );
    
    // Tri
    switch(sortBy) {
        case 'priceAsc':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'priceDesc':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'nameAsc':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    displayProducts(filtered);
}

function goToCart() {
    window.location.href = "cart.html";
}





// ========================================
// AMÉLIORATIONS POUR MOBILE
// ========================================

// Détecter si c'est un appareil mobile
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

if (isMobile) {
    document.body.classList.add('mobile-device');
    
    // Empêcher le zoom sur les inputs (pour éviter le zoom automatique)
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.style.fontSize = '16px'; // Empêche le zoom automatique sur iOS
    });
    
    // Améliorer le touch pour les dropdowns
    const dropdownToggles = document.querySelectorAll('[data-bs-toggle="dropdown"]');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('touchstart', (e) => {
            e.preventDefault();
            // Gérer l'ouverture du dropdown
        });
    });
}

// ========================================
// GESTION DU SWIPE POUR LE MENU (optionnel)
// ========================================

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchEndX - touchStartX;
    
    // Swipe gauche-droite pour naviguer
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe droite - aller à l'accueil
            console.log('Swipe droite détecté');
        } else {
            // Swipe gauche - aller au panier
            console.log('Swipe gauche détecté');
        }
    }
}


















// ======================
// CART
// ======================

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function addToCart(product) {
  let cart = getCart();
  cart.push(product);
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Produit ajouté au panier");
}

function loadCart() {
  let cart = getCart();
  let total = 0;
  let html = "";

  cart.forEach(p => {
    total += p.price;
    html += `
      <tr>
        <td>${p.name}</td>
        <td>${p.price} €</td>
      </tr>
    `;
  });

  document.getElementById("cartItems").innerHTML = html;
  document.getElementById("total").innerText = total + " €";
}

async function checkout() {
  const token = getToken();
  if (!token) return alert("Connectez-vous");

  let cart = getCart();
  let total = cart.reduce((sum, p) => sum + p.price, 0);

  await fetch(API + "/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": token
    },
    body: JSON.stringify({ products: cart, total })
  });

  localStorage.removeItem("cart");
  alert("Commande envoyée !");
  window.location.href = "dashboard.html";
}
