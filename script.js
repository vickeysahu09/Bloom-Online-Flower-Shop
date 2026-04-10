// ================= CART =================

// ADD TO CART
function addToCart(name, price, image) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  let existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ name, price, image, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(name + " added to cart 🛒");
}

// LOAD CART
function loadCart() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let container = document.getElementById("cart-items");

  if (!container) return;

  let total = 0;
  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<h5>Your cart is empty 🛒</h5>";
    document.getElementById("total").innerText = "";
    document.getElementById("total-final").innerText = "";
    return;
  }

  cart.forEach((item, index) => {
    total += item.price * item.quantity;

    container.innerHTML += `
      <div class="cart-card d-flex align-items-center justify-content-between mb-3 p-3">

        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" style="width:70px;height:70px;object-fit:cover;border-radius:10px;">
          <div>
            <h6>${item.name}</h6>
            <p class="price">₹${item.price}</p>
          </div>
        </div>

        <div class="qty-box">
          <button onclick="changeQty(${index}, -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty(${index}, 1)">+</button>
        </div>

        <button onclick="removeItem(${index})" class="btn btn-danger btn-sm">
          Remove
        </button>

      </div>
    `;
  });

  document.getElementById("total").innerText = "₹" + total;
  document.getElementById("total-final").innerText = "₹" + total;
}

// CHANGE QTY
function changeQty(index, change) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

// REMOVE ITEM
function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.splice(index, 1);

  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

// ================= PLACE ORDER =================

function placeOrder() {

  let name = document.getElementById("name").value;
  let phone = document.getElementById("phone").value;
  let address = document.getElementById("address").value;

  let paymentEl = document.getElementById("payment");
  let payment = paymentEl ? paymentEl.value : "Cash on Delivery";

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!name || !phone || !address) {
    alert("Please fill all details ❗");
    return;
  }

  // 🔥 SEND TO SERVER
  fetch("http://localhost:5000/order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      phone,
      address,
      payment,
      total,
      cart
    })
  })
  .then(res => res.text())
  .then(data => {

    // ✅ SHOW RECEIPT
    showReceipt(name, phone, address, cart, total);

    // CLEAR CART
    localStorage.removeItem("cart");

  })
  .catch(err => {
    console.log(err);
    alert("Server error ❌");
  });
}

// ================= RECEIPT =================

// SHOW RECEIPT
function showReceipt(name, phone, address, cart, total) {

  document.getElementById("receipt").style.display = "block";

  document.getElementById("r-name").innerText = name;
  document.getElementById("r-phone").innerText = phone;
  document.getElementById("r-address").innerText = address;
  document.getElementById("r-total").innerText = total;

  let itemsHTML = "";

  cart.forEach(item => {
    itemsHTML += `
      <p>${item.name} x ${item.quantity} = ₹${item.price * item.quantity}</p>
    `;
  });

  document.getElementById("r-items").innerHTML = itemsHTML;
}

// CLOSE RECEIPT
function closeReceipt() {
  document.getElementById("receipt").style.display = "none";
  window.location.href = "books.html";
}

// PRINT RECEIPT
function printReceipt() {
  window.print();
}

// ================= LOGIN =================

function loginUser() {
  let name = document.getElementById("username").value;
  let password = document.getElementById("password").value;

  if (name === "" || password === "") {
    alert("Please fill all fields ❗");
    return;
  }

  localStorage.setItem("loggedIn", "true");
  localStorage.setItem("username", name);

  window.location.href = "books.html";
}

// LOGOUT
function logout() {
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("username");
  window.location.href = "login.html";
}

// CART COUNT
function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let count = cart.reduce((sum, item) => sum + item.quantity, 0);

  let badge = document.getElementById("cart-count");
  if (badge) badge.innerText = count;
}

// RUN
updateCartCount();