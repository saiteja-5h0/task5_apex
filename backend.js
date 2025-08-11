// Product data with categories
const products = [
    { id: 1, title: "Men's Cotton Kurta", price: 899, category: "clothing", image: "https://sojanya.com/cdn/shop/files/B-LUX-LK-PanelEMB-1092-White-1_0d8138a6-78d2-4a40-a0ad-537b411a48b7.jpg?v=1751284389" },
    { id: 2, title: "Women's Silk Saree", price: 2499, category: "clothing", image: "https://5.imimg.com/data5/SELLER/Default/2022/3/OI/PC/ZF/116454969/face-deal-designer-banarasi-silk-saree-for-women-.jpeg" },
    { id: 3, title: "Handmade Wooden Decor", price: 1299, category: "home", image: "https://i.ytimg.com/vi/ri0idD3jz8o/maxresdefault.jpg" },
    { id: 4, title: "Ayurvedic Face Wash", price: 299, category: "beauty", image: "https://images-static.nykaa.com/media/catalog/product/1/2/12d4e028907122006076_1.jpg?tr=w-500" },
    { id: 5, title: "Stainless Steel Lunch Box", price: 599, category: "home", image: "https://www.jiomart.com/images/product/original/rvku24a5xo/ideal-prime-leak-proof-stainless-steel-insulated-lunch-box-with-small-veggie-box-900-ml-elegant-steel-thermoware-tiffin-box-for-office-school-kids-pack-of-1-product-images-orvku24a5xo-p605388448-4-202310021553.jpg?im=Resize=(420,420)" },
    { id: 6, title: "Traditional Indian Spice Set", price: 499, category: "food", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxlfJoKYxs5kg-aFX7slUerEglnUtpjVnjiQ&s" }
];

const productsContainer = document.getElementById('products-container');
const cartIcon = document.getElementById('cart-icon');
const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const closeCart = document.getElementById('close-cart');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutButton = document.getElementById('checkout-button');
const paymentModal = document.getElementById('payment-modal');
const paymentOptions = document.querySelectorAll('.payment-option');
const upiInput = document.getElementById('upi-input');
const payButton = document.getElementById('pay-button');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const notFoundSection = document.getElementById('not-found');
const googleSearchButton = document.getElementById('google-search-button');
const categoryButtons = document.querySelectorAll('.category-btn');

let cart = [];
let selectedPayment = null;

function init() {
    renderProducts(products);
    setupEventListeners();
    loadCart();
}

function renderProducts(productsToRender) {
    productsContainer.innerHTML = '';
    if (productsToRender.length === 0) {
        notFoundSection.style.display = 'block';
        productsContainer.style.display = 'none';
    } else {
        notFoundSection.style.display = 'none';
        productsContainer.style.display = 'grid';
        productsToRender.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <img src="${product.image}" alt="${product.title}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${product.title}</h3>
                    <p class="product-price">₹${product.price}</p>
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            `;
            productsContainer.appendChild(productCard);
        });
    }
}

function setupEventListeners() {
    document.addEventListener('click', e => {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.getAttribute('data-id'));
            addToCart(productId);
        }
        if (e.target.classList.contains('remove-item')) {
            const productId = parseInt(e.target.getAttribute('data-id'));
            removeFromCart(productId);
        }
    });

    cartIcon.addEventListener('click', () => {
        cartModal.style.display = 'block';
        renderCart();
    });
    closeCart.addEventListener('click', () => cartModal.style.display = 'none');
    checkoutButton.addEventListener('click', () => {
        if (cart.length === 0) return alert('Your cart is empty!');
        cartModal.style.display = 'none';
        paymentModal.style.display = 'flex';
    });

    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
            selectedPayment = this.getAttribute('data-payment');
        });
    });

    payButton.addEventListener('click', () => {
        if (!selectedPayment) return alert('Please select a payment method');
        const upiId = upiInput.value.trim();
        if (!upiId || !isValidUpiId(upiId)) return alert('Please enter a valid UPI ID');
        processPayment(selectedPayment, upiId);
    });

    searchButton.addEventListener('click', searchProducts);
    searchInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') searchProducts();
    });

    googleSearchButton.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query) window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
    });

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');
            if (category === 'all') renderProducts(products);
            else renderProducts(products.filter(p => p.category === category));
        });
    });
}

function searchProducts() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return renderProducts(products);
    const filtered = products.filter(p => p.title.toLowerCase().includes(query));
    renderProducts(filtered);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) existingItem.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
    updateCartCount();
    showToast(`${product.title} added to cart`);
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.background = '#4CAF50';
    toast.style.color = 'white';
    toast.style.padding = '10px 20px';
    toast.style.borderRadius = '6px';
    toast.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
    toast.style.transition = 'opacity 0.5s, transform 0.5s';
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(20px)'; }, 2000);
    setTimeout(() => document.body.removeChild(toast), 2500);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function renderCart() {
    cartItems.innerHTML = '';
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    let total = 0;
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-image">
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.title}</h3>
                <p class="cart-item-price">₹${item.price} x ${item.quantity}</p>
                <button class="remove-item" data-id="${item.id}">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
        total += item.price * item.quantity;
    });
    cartTotal.textContent = total;
}

function updateCartCount() {
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartCount();
    }
}

function isValidUpiId(upiId) {
    return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(upiId);
}

function processPayment(paymentMethod, upiId) {
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const urls = {
        phonepe: `phonepe://pay?pa=${upiId}&pn=OffersMart&am=${totalAmount}&cu=INR`,
        gpay: `tez://upi/pay?pa=${upiId}&pn=OffersMart&am=${totalAmount}&cu=INR`,
        paytm: `paytmmp://pay?pa=${upiId}&pn=OffersMart&am=${totalAmount}&cu=INR`
    };
    try {
        window.location.href = urls[paymentMethod];
        setTimeout(() => {
            if (!document.hidden) {
                alert(`Please complete the payment of ₹${totalAmount} using ${paymentMethod} to UPI ID: ${upiId}`);
                paymentModal.style.display = 'none';
                cart = [];
                saveCart();
                updateCartCount();
            }
        }, 1000);
    } catch {
        alert(`Please complete the payment of ₹${totalAmount} using ${paymentMethod} to UPI ID: ${upiId}`);
    }
}

init();