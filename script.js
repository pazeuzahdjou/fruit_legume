// Données des produits
const products = [
    {
        id: 1,
        name: "Mélon, Patate",
        price: 2500,
        image: "./images/melon.jpg",
        category: "fruits",
        bio: true
    },
    {
        id: 2,
        name: "Mais, Piments",
        price: 1500,
        image: "./images/assortiment-plat-de-differents-legumes-frais.jpg",
        category: "legumes",
        bio: false
    },
    {
        id: 3,
        name: "Salade, Carottes",
        price: 2000,
        image: "./images/des-legumes.jpg",
        category: "legumes",
        bio: true
    },
    {
        id: 4,
        name: "Grand fournisseur Bapetel",
        price: 3500,
        image: "./images/Belaba.jpg",
        category: "bio",
        bio: true
    },
    {
        id: 5,
        name: "Salade",
        price: 1000,
        image: "./images/image2.jpg",
        category: "legumes",
        bio: false
    },
    {
        id: 6,
        name: "Bananes",
        price: 2000,
        image: "./images/belaba.jpg",
        category: "fruits",
        bio: false
    },
    {
        id: 7,
        name: "Concombres",
        price: 500,
        image: "./images/Belaba2.jpg",
        category: "legumes",
        bio: true
    },
    {
        id: 8,
        name: "Myrtilles",
        price: 3000,
        image: "./images/Belaba3.jpg",
        category: "fruits",
        bio: true
    }
];

// Panier
let cart = [];
let cartCount = 0;
let totalPrice = 0;

// Éléments DOM
const productsGrid = document.getElementById('productsGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sortSelect');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCountElement = document.getElementById('cartCount');
const cartTotalElement = document.getElementById('cartTotal');
const navCart = document.querySelector('.nav-cart');
const contactForm = document.getElementById('contactForm');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    displayProducts(products);
    setupEventListeners();
    updateCartUI();
});

// Configuration des écouteurs d'événements
function setupEventListeners() {
    // Filtres
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Retirer la classe active de tous les boutons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Ajouter la classe active au bouton cliqué
            button.classList.add('active');
            
            const filter = button.getAttribute('data-filter');
            filterProducts(filter);
        });
    });
    
    // Tri
    sortSelect.addEventListener('change', () => {
        sortProducts(sortSelect.value);
    });
    
    // Panier
    navCart.addEventListener('click', (e) => {
        e.preventDefault();
        openCart();
    });
    
    closeCart.addEventListener('click', closeCartHandler);
    cartOverlay.addEventListener('click', closeCartHandler);
    
    // Menu mobile
    hamburger.addEventListener('click', toggleMobileMenu);
    
    // Formulaire de contact
    contactForm.addEventListener('submit', handleContactForm);
}

// Afficher les produits
function displayProducts(productsArray) {
    productsGrid.innerHTML = '';
    
    productsArray.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">${product.price.toFixed(2)} FCFA/kg</p>
                ${product.bio ? '<span class="product-bio">Bio</span>' : ''}
                <button class="btn add-to-cart" data-id="${product.id}">Ajouter au panier</button>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
    
    // Ajouter les écouteurs d'événements pour les boutons "Ajouter au panier"
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.getAttribute('data-id'));
            addToCart(productId);
        });
    });
}

// Filtrer les produits
function filterProducts(filter) {
    let filteredProducts;
    
    if (filter === 'all') {
        filteredProducts = products;
    } else if (filter === 'bio') {
        filteredProducts = products.filter(product => product.bio);
    } else {
        filteredProducts = products.filter(product => product.category === filter);
    }
    
    // Appliquer aussi le tri actuel
    const sortValue = sortSelect.value;
    if (sortValue !== 'default') {
        sortProducts(sortValue, filteredProducts);
    } else {
        displayProducts(filteredProducts);
    }
}

// Trier les produits
function sortProducts(sortValue, productsArray = products) {
    let sortedProducts = [...productsArray];
    
    switch(sortValue) {
        case 'price-asc':
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        default:
            // Pas de tri
            break;
    }
    
    displayProducts(sortedProducts);
}

// Gestion du panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartUI();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        updateCartUI();
    }
}

function updateCartUI() {
    // Mettre à jour le compteur du panier
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElement.textContent = cartCount;
    
    // Mettre à jour le total
    totalPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    cartTotalElement.textContent = totalPrice.toFixed(2);
    
    // Afficher les articles du panier
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
        return;
    }
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.name}</h4>
                <p class="cart-item-price">${item.price.toFixed(2)} FCFA</p>
                <div class="cart-item-actions">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}">&times;</button>
                </div>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    // Ajouter les écouteurs d'événements pour les boutons du panier
    document.querySelectorAll('.decrease').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            const item = cart.find(item => item.id === id);
            updateQuantity(id, item.quantity - 1);
        });
    });
    
    document.querySelectorAll('.increase').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            const item = cart.find(item => item.id === id);
            updateQuantity(id, item.quantity + 1);
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            removeFromCart(id);
        });
    });
    
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            const newQuantity = parseInt(e.target.value);
            
            if (isNaN(newQuantity) || newQuantity < 1) {
                e.target.value = 1;
                updateQuantity(id, 1);
            } else {
                updateQuantity(id, newQuantity);
            }
        });
    });
}

function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCartHandler() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Menu mobile
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

// Formulaire de contact
function handleContactForm(e) {
    e.preventDefault();
    
    // Récupérer les valeurs du formulaire
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
    };
    
    // Ici, vous enverriez normalement les données à un serveur
    console.log('Données du formulaire:', formData);
    
    // Afficher un message de confirmation
    alert('Merci pour votre message ! Nous vous répondrons dès que possible.');
    
    // Réinitialiser le formulaire
    contactForm.reset();
}

// Navigation fluide
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.getAttribute('href') === '#') return;
        
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80, // Ajuster pour la hauteur de la navbar
                behavior: 'smooth'
            });
            
            // Fermer le menu mobile si ouvert
            if (navMenu.classList.contains('active')) {
                toggleMobileMenu();
            }
        }
    });
});