
"use strict";

// CART
const cart = [];

// ORDER ELEMENTS
const orderSection = document.getElementById("orderSection");
const orderType = document.getElementById("orderType");
const tableChoice = document.getElementById("tableChoice");
const tableNumber = document.getElementById("tableNumber");
const orderItems = document.getElementById("orderItems");
const orderTotal = document.getElementById("orderTotal");
const orderMessage = document.getElementById("orderMessage");
const submitButton = document.getElementById("submitOrder");
const specialInstructions = document.getElementById("specialInstructions");

// CONFIRMATION ELEMENTS
const orderConfirmation = document.getElementById("orderConfirmation");
const confirmedOrderDetails =
    document.getElementById("confirmedOrderDetails");
const newOrderButton = document.getElementById("newOrderButton");

// PAYMENT ELEMENTS
const paymentMethod = document.getElementById("paymentMethod");
const paymentInstructions =
    document.getElementById("paymentInstructions");
const telebirrDetails = document.getElementById("telebirrDetails");
const cbeDetails = document.getElementById("cbeDetails");
const paymentReceipt = document.getElementById("paymentReceipt");
const receiptMessage = document.getElementById("receiptMessage");


// FORMAT PRICE
function formatBirr(amount) {
    return amount.toLocaleString() + " Birr";
}


// CALCULATE TOTAL
function calculateTotal() {
    return cart.reduce(function (sum, item) {
        return sum + item.price * item.quantity;
    }, 0);
}


// UPDATE ORDER TYPE
function updateOrderType() {
    const isDineIn = orderType.value === "Dine in";

    tableChoice.hidden = !isDineIn;

    if (!isDineIn) {
        tableNumber.value = "";
    }
}

orderType.addEventListener("change", updateOrderType);


// PAYMENT METHOD
paymentMethod.addEventListener("change", function () {

    const method = paymentMethod.value;

    paymentInstructions.hidden =
        method !== "Telebirr" && method !== "CBE";

    telebirrDetails.hidden = method !== "Telebirr";
    cbeDetails.hidden = method !== "CBE";

    paymentReceipt.required =
        method === "Telebirr" || method === "CBE";

    paymentReceipt.value = "";
    receiptMessage.textContent = "";

});


// RECEIPT UPLOAD VALIDATION
paymentReceipt.addEventListener("change", function () {

    const file = paymentReceipt.files[0];

    if (!file) {
        receiptMessage.textContent = "";
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        alert("Please upload a JPG, PNG, or WEBP image.");

        paymentReceipt.value = "";
        receiptMessage.textContent = "";

        return;
    }

    if (file.size > 5 * 1024 * 1024) {

        alert("Receipt image must be smaller than 5 MB.");

        paymentReceipt.value = "";
        receiptMessage.textContent = "";

        return;
    }

    receiptMessage.textContent =
        "Receipt selected: " + file.name;

});


// ADD MENU ITEMS TO CART
document.querySelectorAll(".add-to-order").forEach(function (button) {

    button.addEventListener("click", function () {

        const card = button.closest(".menu-item");
        const quantityInput = card.querySelector(".quantity");

        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        const quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1) {

            alert("Please enter a whole-number quantity of at least 1.");

            quantityInput.focus();
            return;
        }

        const existingItem = cart.find(function (item) {
            return item.name === name;
        });

        if (existingItem) {

            existingItem.quantity += quantity;

        } else {

            cart.push({
                name: name,
                price: price,
                quantity: quantity
            });

        }

        quantityInput.value = 1;

        orderSection.hidden = false;
        orderConfirmation.hidden = true;

        renderCart();

        orderMessage.textContent =
            name + " added to your order.";

        orderSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});


// DISPLAY CART
function renderCart() {

    orderItems.replaceChildren();

    if (cart.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No items added yet.";

        row.appendChild(cell);
        orderItems.appendChild(row);

        orderTotal.textContent = "0";
        submitButton.disabled = true;

        return;
    }

    submitButton.disabled = false;

    cart.forEach(function (item) {

        const row = document.createElement("tr");

        // ITEM NAME
        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        // PRICE
        const priceCell = document.createElement("td");
        priceCell.textContent = formatBirr(item.price);

        // QUANTITY
        const quantityCell = document.createElement("td");

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";

        const quantityText = document.createElement("span");
        quantityText.textContent = " " + item.quantity + " ";

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";

        decreaseButton.addEventListener("click", function () {

            item.quantity--;

            if (item.quantity <= 0) {
                removeItem(item.name);
            } else {
                renderCart();
            }

        });

        increaseButton.addEventListener("click", function () {

            item.quantity++;
            renderCart();

        });

        quantityCell.append(
            decreaseButton,
            quantityText,
            increaseButton
        );

        // SUBTOTAL
        const subtotalCell = document.createElement("td");

        subtotalCell.textContent =
            formatBirr(item.price * item.quantity);

        // REMOVE BUTTON
        const removeCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function () {

            removeItem(item.name);

            orderMessage.textContent =
                item.name + " removed from your order.";

        });

        removeCell.appendChild(removeButton);

        row.append(
            nameCell,
            priceCell,
            quantityCell,
            subtotalCell,
            removeCell
        );

        orderItems.appendChild(row);

    });

    orderTotal.textContent = calculateTotal().toLocaleString();

}


// REMOVE ITEM
function removeItem(name) {

    const index = cart.findIndex(function (item) {
        return item.name === name;
    });

    if (index !== -1) {
        cart.splice(index, 1);
    }

    renderCart();

}


// SUBMIT ORDER
submitButton.addEventListener("click", function () {

    // CHECK CART
    if (cart.length === 0) {

        alert("Please add at least one item.");

        return;
    }

    // CHECK TABLE
    if (orderType.value === "Dine in" && !tableNumber.value) {

        alert("Please select your table number.");

        tableNumber.focus();
        return;
    }

    // CHECK PAYMENT METHOD
    const selectedPayment = paymentMethod.value;

    if (!selectedPayment) {

        alert("Please choose a payment method.");

        paymentMethod.focus();
        return;
    }

    // CHECK RECEIPT
    const receipt = paymentReceipt.files[0];

    if (
        selectedPayment === "Telebirr" ||
        selectedPayment === "CBE"
    ) {

        if (!receipt) {

            alert("Please upload your payment receipt.");

            paymentReceipt.focus();
            return;
        }

        if (receipt.size > 5 * 1024 * 1024) {

            alert("Receipt must be smaller than 5 MB.");

            paymentReceipt.focus();
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(receipt.type)) {

            alert("Please upload a JPG, PNG, or WEBP image.");

            paymentReceipt.focus();
            return;
        }

    }

    // ORDER INFORMATION
    const total = calculateTotal();

    const type = orderType.value;

    const location = type === "Dine in"
        ? "Table " + tableNumber.value
        : "Takeaway";

    const instructions = specialInstructions.value.trim();

    const orderNumber =
        "BC-" + Date.now().toString().slice(-6);

    const receiptName = receipt
        ? receipt.name
        : "Not required for cash";

    const paymentStatus = selectedPayment === "Cash"
        ? "Pay at the café"
        : "Awaiting payment verification";

    // ORDERED ITEMS
    const summary = cart.map(function (item) {

        const subtotal = item.price * item.quantity;

        return item.quantity + " × " + item.name +
            " = " + formatBirr(subtotal);

    }).join("\n");


    // CONFIRM BEFORE SUBMITTING
    const confirmed = confirm(

        "Please confirm your order:\n\n" +

        "Order number: " + orderNumber + "\n" +
        "Order type: " + type + "\n" +
        "Location: " + location + "\n\n" +

        summary + "\n\n" +

        "Total: " + formatBirr(total) + "\n" +
        "Payment: " + selectedPayment + "\n" +
        "Payment status: " + paymentStatus + "\n" +
        "Receipt: " + receiptName + "\n" +
        "Special instructions: " + (instructions || "None") +

        "\n\nSubmit this order?"

    );

    if (!confirmed) {
        return;
    }


    // BUILD ORDER CONFIRMATION
    confirmedOrderDetails.replaceChildren();

    // ORDER NUMBER
    const orderInfo = document.createElement("p");

    orderInfo.textContent = "Order number: " + orderNumber;

    confirmedOrderDetails.appendChild(orderInfo);


    // ORDER TYPE
    const typeInfo = document.createElement("p");

    typeInfo.textContent =
        "Order type: " + type + " | " + location;

    confirmedOrderDetails.appendChild(typeInfo);


    // ORDER ITEMS
    const heading = document.createElement("h3");

    heading.textContent = "Items Ordered";

    confirmedOrderDetails.appendChild(heading);

    const list = document.createElement("ul");

    cart.forEach(function (item) {

        const listItem = document.createElement("li");

        listItem.textContent =
            item.quantity + " × " + item.name +
            " — " + formatBirr(item.price * item.quantity);

        list.appendChild(listItem);

    });

    confirmedOrderDetails.appendChild(list);


    // TOTAL
    const totalLine = document.createElement("h3");

    totalLine.textContent = "Total: " + formatBirr(total);

    confirmedOrderDetails.appendChild(totalLine);


    // PAYMENT DETAILS
    const paymentHeading = document.createElement("h3");

    paymentHeading.textContent = "Payment Information";

    confirmedOrderDetails.appendChild(paymentHeading);

    const paymentLine = document.createElement("p");

    paymentLine.textContent =
        "Payment method: " + selectedPayment;

    confirmedOrderDetails.appendChild(paymentLine);

    const statusLine = document.createElement("p");

    statusLine.textContent =
        "Payment status: " + paymentStatus;

    confirmedOrderDetails.appendChild(statusLine);


    if (selectedPayment === "Telebirr") {

        const accountLine = document.createElement("p");

        accountLine.textContent =
            "Telebirr account name: Bunna Corner";

        confirmedOrderDetails.appendChild(accountLine);

    }

    if (selectedPayment === "CBE") {

        const accountLine = document.createElement("p");

        accountLine.textContent =
            "CBE account name: Bunna Corner";

        confirmedOrderDetails.appendChild(accountLine);

    }


    // RECEIPT NAME
    const receiptLine = document.createElement("p");

    receiptLine.textContent =
        "Receipt selected: " + receiptName;

    confirmedOrderDetails.appendChild(receiptLine);


    // SPECIAL INSTRUCTIONS
    const instructionsLine = document.createElement("p");

    instructionsLine.textContent =
        "Special instructions: " + (instructions || "None");

    confirmedOrderDetails.appendChild(instructionsLine);


    // NOTICE
    const notice = document.createElement("p");

    notice.textContent =
        "Your order summary is ready. Please wait for café staff to confirm your order and verify your payment.";

    confirmedOrderDetails.appendChild(notice);


    // SHOW CONFIRMATION
    orderSection.hidden = true;
    orderConfirmation.hidden = false;

    orderConfirmation.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });


    // CLEAR CART AND FORM
    cart.length = 0;

    specialInstructions.value = "";

    paymentMethod.value = "";

    paymentReceipt.value = "";

    paymentReceipt.required = false;

    paymentInstructions.hidden = true;

    telebirrDetails.hidden = true;

    cbeDetails.hidden = true;

    receiptMessage.textContent = "";

    orderType.value = "Dine in";

    tableNumber.value = "";

    updateOrderType();

    renderCart();

});


// START NEW ORDER
newOrderButton.addEventListener("click", function () {

    orderConfirmation.hidden = true;
    orderSection.hidden = false;

    orderMessage.textContent =
        "Start adding items to your new order.";

    orderSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// INITIAL SETUP
updateOrderType();
renderCart();
