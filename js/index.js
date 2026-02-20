// --- DATOS ---
const products = [
    { id: 1, nombre: 'Sony WH-1000XM5', precio: 350, categoria: 'Audio', stock: 12, image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=500' },
    { id: 2, nombre: 'iPhone 15 Pro', precio: 999, categoria: 'Móvil', stock: 5, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=500' },
    { id: 3, nombre: 'MacBook Air M2', precio: 1200, categoria: 'PC', stock: 8, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=500' },
    { id: 4, nombre: 'Logitech MX Master', precio: 90, categoria: 'PC', stock: 25, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=500' },
    { id: 5, nombre: 'JBL Flip 6', precio: 110, categoria: 'Audio', stock: 15, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=500' },
    { id: 6, nombre: 'Samsung S24', precio: 850, categoria: 'Móvil', stock: 10, image: 'https://images.samsung.com/ar/smartphones/galaxy-s24-ultra/images/galaxy-s24-ultra-highlights-color-titanium-gray-back-mo.jpg?imbypass=true' },
    { id: 7, nombre: 'AirPods Pro 2', precio: 250, categoria: 'Audio', stock: 18, image: 'https://celulandiaweb.com.ar/wp-content/uploads/2024/09/A5TA.jpg' },
    { id: 8, nombre: 'Dell XPS 13', precio: 1350, categoria: 'PC', stock: 6, image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?q=80&w=500' },
    { id: 9, nombre: 'iPad Pro 11\"', precio: 950, categoria: 'PC', stock: 9, image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?q=80&w=500' },
    { id: 10, nombre: 'Samsung Galaxy Buds 2', precio: 140, categoria: 'Audio', stock: 22, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=500' },
    { id: 11, nombre: 'Google Pixel 8', precio: 799, categoria: 'Móvil', stock: 7, image: 'https://i.blogs.es/259ab2/pixel-8/500_333.jpeg' },
    { id: 12, nombre: 'Lenovo ThinkPad X1', precio: 1450, categoria: 'PC', stock: 4, image: 'https://sm.pcmag.com/pcmag_me/review/l/lenovo-thi/lenovo-thinkpad-x1-2-in-1-gen-9_qjpn.jpg' },
];

let cart = [];
let isB2B = false;

// --- RENDERIZADO ---
const container = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');
const checkboxes = document.querySelectorAll('.cat-filter');
const toggleView = document.getElementById('toggleView');

function renderProducts() {
    container.innerHTML = '';

    // 1. Filtrar
    const searchText = searchInput.value.toLowerCase();
    const checkedCats = Array.from(checkboxes).filter(c => c.checked).map(c => c.value);

    const filtered = products.filter(p => {
        const matchesSearch = p.nombre.toLowerCase().includes(searchText);
        const matchesCat = checkedCats.length === 0 || checkedCats.includes(p.categoria);
        return matchesSearch && matchesCat;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">No se encontraron productos.</p>';
        return;
    }

    // 2. Renderizar según vista
    if (!isB2B) {
        // VISTA GRILLA (Card)
        const grid = document.createElement('div');
        grid.className = 'products-grid';
        filtered.forEach(p => {
            grid.innerHTML += `
                    <div class="card">
                        <img src="${p.image}" alt="${p.nombre}">
                        <div class="card-body">
                            <span class="card-cat">${p.categoria}</span>
                            <h4 class="card-title">${p.nombre}</h4>
                            <div class="card-price">$${p.precio}</div>
                            <button class="btn-add" onclick="addToCart(${p.id}, 1)">Agregar al Carrito</button>
                        </div>
                    </div>`;
        });
        container.appendChild(grid);
    } else {
        // VISTA TABLA (B2B)
        const wrapper = document.createElement('div');
        wrapper.className = 'table-wrapper';
        let html = `<table><thead><tr><th>Producto</th><th>Categoría</th><th>Stock</th><th>Precio</th><th>Acción</th></tr></thead><tbody>`;

        filtered.forEach(p => {
            html += `
                    <tr>
                        <td style="font-weight:600">${p.nombre}</td>
                        <td><span style="background:#f1f5f9; padding:4px 8px; border-radius:4px; font-size:0.8rem;">${p.categoria}</span></td>
                        <td>${p.stock} u.</td>
                        <td style="font-weight:700">$${p.precio}</td>
                        <td style="display:flex; gap:10px;">
                            <input type="number" id="qty-${p.id}" class="table-qty" value="1" min="1" max="${p.stock}">
                            <button class="btn-add btn-sm" style="margin:0" onclick="addFromTable(${p.id})">+</button>
                        </td>
                    </tr>`;
        });
        html += '</tbody></table>';
        wrapper.innerHTML = html;
        container.appendChild(wrapper);
    }
}

// --- EVENTOS FILTROS ---
searchInput.addEventListener('input', renderProducts);
checkboxes.forEach(c => c.addEventListener('change', renderProducts));

toggleView.addEventListener('change', (e) => {
    isB2B = e.target.checked;
    renderProducts();
});

// --- CARRITO ---
function addToCart(id, qty) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ ...product, qty: qty });
    }

    updateCartUI();
    showToast(`Agregado: ${product.nombre}`);
}

function addFromTable(id) {
    const qtyInput = document.getElementById(`qty-${id}`);
    const qty = parseInt(qtyInput.value) || 1;
    addToCart(id, qty);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function updateCartUI() {
    const cartContainer = document.getElementById('cartItemsContainer');
    const countBadge = document.getElementById('cartCount');
    const totalEl = document.getElementById('cartTotal');

    cartContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.precio * item.qty;
        count += item.qty;
        cartContainer.innerHTML += `
                <div class="cart-item">
                    <img src="${item.image}">
                    <div style="flex:1">
                        <div style="font-weight:600; font-size:0.9rem">${item.nombre}</div>
                        <div style="color:#64748b; font-size:0.8rem">$${item.precio} x ${item.qty}</div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" style="border:none; background:none; color:red; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>`;
    });

    countBadge.textContent = count;
    totalEl.textContent = `$${total}`;
}

// --- UI HELPERS ---
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');

function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerHTML = `<i class="fa-solid fa-check-circle"></i> ${msg}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// --- CHECKOUT WIZARD ---
const modal = document.getElementById('checkoutModal');

function openCheckout() {
    if (cart.length === 0) return alert("El carrito está vacío");
    toggleCart();
    modal.style.display = 'flex';
    showStep(1);
}

function closeCheckout() {
    modal.style.display = 'none';
}

function nextStep(step) {
    showStep(step);
}

function showStep(stepNum) {
    document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
    document.getElementById(`step${stepNum}`).classList.add('active');

    document.querySelectorAll('.step').forEach((el, index) => {
        if (index + 1 === stepNum) el.classList.add('active');
        else el.classList.remove('active');
    });
}

function finishCheckout() {
    closeCheckout();
    cart = []; // Vaciar carrito
    updateCartUI();
    alert("¡Compra realizada con éxito!");
}

// Init
renderProducts();

