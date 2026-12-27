import { supabase } from "./supabase.js";
console.log("Mina's Restaurant Supabase connection loaded!");
// MINA'S RESTAURANT SHOPPING CART

let cart = JSON.parse(localStorage.getItem("minasCart")) || [];

// Find all Add to Cart buttons
const addButtons = document.querySelectorAll(".add-btn");

// Add a meal to the cart
addButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const name = button.dataset.name;
    const selectId = button.dataset.select;

    const sizeSelect = document.getElementById(selectId);
    const size = sizeSelect.value;

    const prices = JSON.parse(button.dataset.prices);
    const price = prices[size];

    // Check whether this exact meal and size already exists
    const existingItem = cart.find(function (item) {
      return item.name === name && item.size === size;
    });

    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        name: name,
        size: size,
        price: price,
        quantity: 1,
      });
    }

    updateCart();

    alert(name + " added to your cart!");
  });
});

// Display the cart
function updateCart() {
  localStorage.setItem("minasCart", JSON.stringify(cart));

  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");
  const cartCount = document.getElementById("cart-count");

  if (!cartItems || !cartTotal || !cartCount) {
    return;
  }
  cartItems.innerHTML = "";

  let total = 0;
  let count = 0;

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your cart is currently empty.</p>';
  }

  cart.forEach(function (item, index) {
    const itemTotal = item.price * item.quantity;

    total += itemTotal;
    count += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    const details = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = item.name;

    const description = document.createElement("p");
    description.textContent =
      item.size + " × " + item.quantity + " — £" + itemTotal.toFixed(2);

    details.appendChild(title);
    details.appendChild(description);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-btn";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function () {
      cart.splice(index, 1);
      updateCart();
    });

    row.appendChild(details);
    row.appendChild(removeButton);

    cartItems.appendChild(row);
  });

  cartTotal.textContent = "£" + total.toFixed(2);
  cartCount.textContent = count;
}

// Clear the entire cart
const clearCartButton = document.getElementById("clear-cart");

if (clearCartButton) {
  clearCartButton.addEventListener("click", function () {
    cart = [];
    updateCart();
  });
}

// Checkout button
// CHECKOUT AUTHENTICATION

const checkoutButton = document.getElementById("checkout-btn");

if (checkoutButton) {
  checkoutButton.addEventListener("click", async function () {
    if (cart.length === 0) {
      alert("Please add a meal to your cart first.");
      return;
    }

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      alert(error.message);
      return;
    }

    if (!data.session) {
      alert("Please log in or create an account before checkout.");

      window.location.href = "account.html";
      return;
    }
    window.location.href = "checkout.html";
  });
}

// Initial cart display
updateCart();

// MINA'S RESTAURANT EVENT BOOKING FORM

eventForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const message = document.getElementById("event-message");

  const { data: sessionData } = await supabase.auth.getSession();

  const selectedServices = Array.from(
    eventForm.querySelectorAll('input[name="services"]:checked'),
  ).map(function (checkbox) {
    return checkbox.value;
  });

  if (selectedServices.length === 0) {
    message.textContent = "Please select at least one service.";
    return;
  }

  const booking = {
    user_id: sessionData.session?.user.id || null,
    customer_name: document.getElementById("event-name").value.trim(),
    customer_email: document.getElementById("event-email").value.trim(),
    customer_phone: document.getElementById("event-phone").value.trim(),
    event_type: document.getElementById("event-type").value,
    event_date: document.getElementById("event-date").value,
    event_location: document.getElementById("event-location").value.trim(),
    guest_count: Number(document.getElementById("guest-count").value),
    services: selectedServices,
    event_budget: document.getElementById("event-budget").value || null,
    event_details: document.getElementById("event-details").value.trim(),
  };

  message.textContent = "Submitting your booking request...";

  const { error } = await supabase.from("event_bookings").insert([booking]);

  if (error) {
    message.textContent = "Booking failed: " + error.message;
    return;
  }

  message.textContent = "Your event booking request has been submitted!";
  eventForm.reset();
});

// MINA'S RESTAURANT CONTACT FORM

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value;
    const message = document.getElementById("contact-message").value.trim();

    const feedback = document.getElementById("contact-feedback");

    if (!name || !email || !subject || !message) {
      feedback.textContent = "Please complete all required fields.";
      feedback.style.color = "red";
      return;
    }

    const whatsappMessage =
      "Hello Mina's Restaurant!\n\n" +
      "Name: " +
      name +
      "\n" +
      "Email: " +
      email +
      "\n" +
      "Enquiry: " +
      subject +
      "\n" +
      "Message: " +
      message;

    const whatsappURL =
      "https://wa.me/447765741660?text=" + encodeURIComponent(whatsappMessage);

    window.open(whatsappURL, "_blank");

    feedback.textContent = "Your WhatsApp message is ready to send.";
    feedback.style.color = "green";
  });
}

// CUSTOMER REGISTRATION

const registerForm = document.getElementById("register-form");

if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    const message = document.getElementById("account-message");

    message.textContent = "Creating your account...";

    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      message.textContent = error.message;
      return;
    }

    message.textContent =
      "Registration successful! Please check your email to confirm your account.";

    registerForm.reset();
  });
}
// CUSTOMER LOGIN

const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const message = document.getElementById("account-message");

    message.textContent = "Logging in...";

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      message.textContent = error.message;
      return;
    }

    message.textContent = "Login successful! Welcome back.";

    loginForm.reset();
  });
}
// CUSTOMER SESSION MANAGEMENT

async function checkUserSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error(error.message);
    return;
  }

  const session = data.session;

  const userSession = document.getElementById("user-session");
  const userEmail = document.getElementById("user-email");
  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");

  if (!userSession) return;

  if (session) {
    userSession.style.display = "block";
    userEmail.textContent = "Logged in as: " + session.user.email;

    if (registerForm) registerForm.style.display = "none";
    if (loginForm) loginForm.style.display = "none";
  }
}

checkUserSession();
// CUSTOMER LOGOUT

const logoutButton = document.getElementById("logout-btn");

if (logoutButton) {
  logoutButton.addEventListener("click", async function () {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    window.location.reload();
  });
}
// CHECKOUT PAGE - DISPLAY ORDER

const checkoutItems = document.getElementById("checkout-items");

if (checkoutItems) {
  const savedCart = JSON.parse(localStorage.getItem("minasCart")) || [];

  const subtotalElement = document.getElementById("checkout-subtotal");

  let subtotal = 0;

  if (savedCart.length === 0) {
    checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    savedCart.forEach(function (item) {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      const row = document.createElement("p");

      row.textContent =
        item.name +
        " (" +
        item.size +
        ") × " +
        item.quantity +
        " — £" +
        itemTotal.toFixed(2);

      checkoutItems.appendChild(row);
    });
  }

  subtotalElement.textContent = "£" + subtotal.toFixed(2);

  // DELIVERY FEE AND ORDER TOTAL

  const deliveryFeeElement = document.getElementById("delivery-fee");
  const checkoutTotalElement = document.getElementById("checkout-total");

  const deliveryFee = 0; // Temporary until Mina confirms delivery rates

  if (deliveryFeeElement) {
    deliveryFeeElement.textContent = "To be calculated";
  }

  if (checkoutTotalElement) {
    checkoutTotalElement.textContent =
      "£" + (subtotal + deliveryFee).toFixed(2);
  }
}

// SAVE CUSTOMER ORDER TO SUPABASE

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session) {
      alert("Please log in before placing your order.");
      window.location.href = "account.html";
      return;
    }

    const savedCart = JSON.parse(localStorage.getItem("minasCart")) || [];

    if (savedCart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const order = {
      user_id: sessionData.session.user.id,
      customer_name: document.getElementById("customer-name").value.trim(),
      customer_phone: document.getElementById("customer-phone").value.trim(),
      delivery_address: document
        .getElementById("delivery-address")
        .value.trim(),
      delivery_postcode: document
        .getElementById("delivery-postcode")
        .value.trim(),
      delivery_instructions: document
        .getElementById("delivery-instructions")
        .value.trim(),
      items: savedCart,
      subtotal: savedCart.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
    };

    const { error } = await supabase.from("orders").insert([order]);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Your order has been submitted successfully!");
    localStorage.removeItem("minasCart");
    window.location.href = "menu.html";
  });
}

// DISPLAY CUSTOMER ORDER HISTORY

const myOrders = document.getElementById("my-orders");

if (myOrders) {
  async function loadMyOrders() {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session) {
      myOrders.textContent = "Please log in to view your orders.";
      return;
    }

    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      myOrders.textContent = "Could not load your orders.";
      console.error(error.message);
      return;
    }

    if (orders.length === 0) {
      myOrders.textContent = "You haven't placed any orders yet.";
      return;
    }

    myOrders.innerHTML = "";

    orders.forEach(function (order) {
      const orderCard = document.createElement("div");

      orderCard.innerHTML = `
        <h3>Order #${order.id.slice(0, 8)}</h3>
        <p>Status: ${order.status}</p>
        <p>Subtotal: £${Number(order.subtotal).toFixed(2)}</p>
        <p>Date: ${new Date(order.created_at).toLocaleDateString()}</p>
      `;

      myOrders.appendChild(orderCard);
    });
  }

  loadMyOrders();
}

// DISPLAY CUSTOMER EVENT BOOKINGS

const myEventBookings = document.getElementById("my-event-bookings");

if (myEventBookings) {
  async function loadMyEventBookings() {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session) {
      myEventBookings.textContent =
        "Please log in to view your event bookings.";
      return;
    }

    const { data: bookings, error } = await supabase
      .from("event_bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      myEventBookings.textContent = "Could not load your event bookings.";
      console.error(error.message);
      return;
    }

    if (bookings.length === 0) {
      myEventBookings.textContent = "You haven't made any event bookings yet.";
      return;
    }

    myEventBookings.innerHTML = "";

    bookings.forEach(function (booking) {
      const card = document.createElement("div");

      const heading = document.createElement("h3");
      heading.textContent = booking.event_type;

      const date = document.createElement("p");
      date.textContent = "Event date: " + booking.event_date;

      const location = document.createElement("p");
      location.textContent = "Location: " + booking.event_location;

      const status = document.createElement("p");
      status.textContent = "Status: " + booking.status;

      card.append(heading, date, location, status);
      myEventBookings.appendChild(card);
    });
  }

  loadMyEventBookings();
}
