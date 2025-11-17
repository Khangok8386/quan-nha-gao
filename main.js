document.addEventListener("DOMContentLoaded", function() {

    // ----- PHẦN 1: LOGIC CHUYỂN TAB (Gạo / Ăn vặt) -----
    // (Giữ nguyên)
    const tabGao = document.getElementById("tab-gao");
    const tabAnVat = document.getElementById("tab-anvat");
    const sectionGao = document.getElementById("section-gao");
    const sectionAnVat = document.getElementById("section-anvat");

    if (tabGao) {
        tabGao.addEventListener("click", function() {
            tabGao.classList.add("active"); tabAnVat.classList.remove("active");
            sectionGao.classList.add("active"); sectionAnVat.classList.remove("active");
        });
    }
    if (tabAnVat) {
        tabAnVat.addEventListener("click", function() {
            tabGao.classList.remove("active"); tabAnVat.classList.add("active");
            sectionGao.classList.remove("active"); sectionAnVat.classList.add("active");
        });
    }

    // ----- PHẦN 2: LOGIC MODAL ĐẶT HÀNG -----

    const SERVICE_FEE = 2000;
    let extraItems = [];
    let extraItemsTotal = 0; 

    const modal = document.getElementById("buy-modal");
    const overlay = document.getElementById("modal-overlay");
    const closeButton = modal.querySelector(".close-button");
    const modalProductName = document.getElementById("modal-product-name");
    const modalProductPrice = document.getElementById("modal-product-price");
    const modalQuantity = document.getElementById("modal-quantity");
    const modalSubtotal = document.getElementById("modal-subtotal");
    const modalTotalPrice = document.getElementById("modal-total-price");
    const showUpsellBtn = document.getElementById("show-upsell-btn");
    const upsellSection = document.getElementById("upsell-section");
    const allUpsellItems = upsellSection.querySelectorAll(".upsell-item");
    const extraItemsList = document.getElementById("extra-items-list");
    const allUpsellButtons = document.querySelectorAll(".add-upsell-btn");
    const showAddressBtn = document.getElementById("show-address-btn");
    const addressSection = document.getElementById("address-section");
    const allBuyButtons = document.querySelectorAll(".buy-button");
    let currentBasePrice = 0;

    // (Giữ nguyên) Hàm mở Modal
    function openModal() {
        extraItems = []; extraItemsTotal = 0;
        extraItemsList.innerHTML = "";
        upsellSection.classList.add("hidden");
        modal.classList.remove("hidden");
        overlay.classList.remove("hidden");
    }

    // (Giữ nguyên) Hàm đóng Modal
    function closeModal() {
        modal.classList.add("hidden"); overlay.classList.add("hidden");
        addressSection.classList.add("hidden");
        showAddressBtn.classList.remove("hidden");
        modalQuantity.value = 1;
        upsellSection.classList.add("hidden");
        extraItemsList.innerHTML = "";
        extraItems = []; extraItemsTotal = 0;
    }

    // (Giữ nguyên) Hàm cập nhật tổng tiền
    function updateTotalPrice() {
        const quantity = parseInt(modalQuantity.value);
        const mainItemTotal = currentBasePrice * quantity;
        extraItemsTotal = 0;
        extraItems.forEach(item => {
            extraItemsTotal += (item.price * item.quantity);
        });
        const subtotal = mainItemTotal + extraItemsTotal;
        const total = subtotal + SERVICE_FEE;
        modalSubtotal.textContent = subtotal.toLocaleString('vi-VN');
        modalTotalPrice.textContent = total.toLocaleString('vi-VN');
    }

    // (Giữ nguyên) Hàm render danh sách mua thêm
    function renderExtraItemsList() {
        extraItemsList.innerHTML = "";
        extraItems.forEach(item => {
            const li = document.createElement("li");
            li.innerHTML = `
                <div class="item-info">
                    + ${item.name} <span>(x${item.quantity})</span>
                </div>
                <div class="item-total-price">
                    ${(item.price * item.quantity).toLocaleString('vi-VN')}đ
                </div>
            `;
            extraItemsList.appendChild(li);
        });
    }

    // (CẬP NHẬT) Sự kiện bấm "Mua Ngay" (Thêm logic lọc)
    allBuyButtons.forEach(button => {
        button.addEventListener("click", function() {
            const productCard = button.closest(".product-card");
            const productName = productCard.querySelector("h2").textContent;
            const priceText = productCard.querySelector(".price").textContent;
            const priceString = priceText.replace(/\./g, '').split('đ')[0].trim();
            currentBasePrice = parseInt(priceString);
            modalProductName.textContent = productName;
            modalProductPrice.textContent = currentBasePrice.toLocaleString('vi-VN');

            allUpsellItems.forEach(item => {
                const upsellName = item.dataset.name;
                if (upsellName === productName) {
                    item.classList.add("hidden");
                } else {
                    item.classList.remove("hidden");
                }
            });
            
            updateTotalPrice();
            openModal();
        });
    });

    // (Giữ nguyên) Các sự kiện trong Modal
    closeButton.addEventListener("click", closeModal);
    overlay.addEventListener("click", closeModal);
    modalQuantity.addEventListener("input", updateTotalPrice);
    showAddressBtn.addEventListener("click", function() {
        addressSection.classList.remove("hidden");
        showAddressBtn.classList.add("hidden");
    });
    showUpsellBtn.addEventListener("click", function() {
        upsellSection.classList.toggle("hidden");
    });

    // (Giữ nguyên) Sự kiện bấm dấu (+)
    allUpsellButtons.forEach(button => {
        button.addEventListener("click", function() {
            const itemDiv = button.closest(".upsell-item");
            const itemName = itemDiv.dataset.name;
            const itemPrice = parseInt(itemDiv.dataset.price);

            let existingItem = extraItems.find(item => item.name === itemName);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                extraItems.push({ name: itemName, price: itemPrice, quantity: 1 });
            }
            renderExtraItemsList();
            updateTotalPrice();
        });
    });

    // ----- (CẬP NHẬT LỚN) LOGIC GỬI ĐƠN HÀNG -----

    const orderForm = document.getElementById("order-form");
    const confirmOrderBtn = document.getElementById("confirm-order-btn");
    
    orderForm.addEventListener("submit", function(e) {
        e.preventDefault(); // Ngăn form gửi theo cách truyền thống

        // 1. Kiểm tra (validate) thông tin
        const name = document.getElementById("modal-name").value;
        const phone = document.getElementById("modal-phone").value;
        const address = document.getElementById("modal-address").value;

        if (!name || !phone || !address) {
            alert("Vui lòng nhập đầy đủ Tên, Số điện thoại và Địa chỉ!");
            return; // Dừng lại
        }
        
        // 2. Tạo chi tiết đơn hàng
        let orderDetails = `Sản phẩm chính: ${modalProductName.textContent} (Số lượng: ${modalQuantity.value})\n`;
        if (extraItems.length > 0) {
            orderDetails += "\nCác món mua thêm:\n";
            extraItems.forEach(item => {
                orderDetails += `- ${item.name} (x${item.quantity})\n`;
            });
        }
        orderDetails += `\n----------------------`;
        orderDetails += `\nTổng tiền hàng: ${modalSubtotal.textContent}đ`;
        orderDetails += `\nPhí giao hàng: ${SERVICE_FEE.toLocaleString('vi-VN')}đ`;
        orderDetails += `\nThành Tiền: ${modalTotalPrice.textContent}đ`;

        // 3. Chuẩn bị dữ liệu để gửi
        const formData = new FormData(orderForm);
        
        // Thêm các dữ liệu "ẩn" mà Formspree cần
        formData.append("ChiTietDonHang", orderDetails);
        formData.append("MonChinh", modalProductName.textContent);
        formData.append("ThanhTien", modalTotalPrice.textContent);

        // Thay đổi nút để báo cho khách
        confirmOrderBtn.textContent = "Đang gửi đơn...";
        confirmOrderBtn.disabled = true;

        // 4. Gửi dữ liệu đến Formspree
        fetch("https://formspree.io/f/xqawjkpq", { // <-- !!! THAY URL CỦA BẠN VÀO ĐÂY !!!
            method: "POST",
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => {
            if (response.ok) {
                // Gửi thành công
                alert("Đặt hàng thành công! Shop sẽ liên hệ với bạn ngay.");
                closeModal(); // Đóng modal
            } else {
                // Gửi thất bại
                alert("Đã có lỗi xảy ra. Vui lòng thử lại hoặc gọi trực tiếp cho shop!");
            }
        })
        .catch(error => {
            // Lỗi mạng
            alert("Lỗi kết nối. Vui lòng kiểm tra mạng và thử lại.");
        })
        .finally(() => {
            // Dù thành công hay thất bại, trả lại nút như cũ
            confirmOrderBtn.textContent = "Xác nhận đặt hàng";
            confirmOrderBtn.disabled = false;
        });
    });


    // ----- PHẦN 3: LOGIC HIỂN THỊ ẢNH (LIGHTBOX) -----
    // (Giữ nguyên)
    const imageModal = document.getElementById("image-modal");
    const imageModalOverlay = document.getElementById("image-modal-overlay");
    const modalImageContent = document.getElementById("modal-image-content");
    const closeImageModalBtn = document.getElementById("close-image-modal");
    const allProductImages = document.querySelectorAll(".product-card img");

    allProductImages.forEach(img => {
        img.addEventListener("click", function() {
            const imageSrc = this.src;
            modalImageContent.src = imageSrc;
            imageModal.classList.remove("hidden");
            imageModalOverlay.classList.remove("hidden");
        });
    });

    function closeImageModal() {
        imageModal.classList.add("hidden");
        imageModalOverlay.classList.add("hidden");
        modalImageContent.src = "";
    }

    closeImageModalBtn.addEventListener("click", closeImageModal);
    imageModalOverlay.addEventListener("click", closeImageModal);

}); // <-- Dấu đóng của hàm "DOMContentLoaded"