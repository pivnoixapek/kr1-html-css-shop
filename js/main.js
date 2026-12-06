// Элементы модального окна и формы.
const orderDialog = document.getElementById('order-dialog');
const orderForm = document.getElementById('order-form');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const successMessage = document.getElementById('success-message');

// Кнопки заказа.
const orderButtons = document.querySelectorAll('.product-card__button');

orderButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productName = button.dataset.product;

    if (orderDialog && selectedProductInput) {
      selectedProductInput.value = productName;
      orderDialog.showModal();
    } else {
      window.location.href =
        `order.html?product=${encodeURIComponent(productName)}`;
    }
  });
});

// Закрытие модального окна.
if (closeDialogButton && orderDialog) {
  closeDialogButton.addEventListener('click', () => {
    orderDialog.close();
  });
}

// Закрытие модального окна при нажатии на затемнённый фон.
if (orderDialog) {
  orderDialog.addEventListener('click', (event) => {
    if (event.target === orderDialog) {
      orderDialog.close();
    }
  });
}

// Отправка формы.
if (orderForm) {
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!orderForm.checkValidity()) {
      orderForm.reportValidity();
      return;
    }

    if (successMessage) {
      successMessage.hidden = false;
    }

    orderForm.reset();

    if (orderDialog && orderDialog.open) {
      orderDialog.close();
    }
  });
}

// Фильтрация товаров в каталоге.
const catalogFilters = document.querySelector('.filters-form');
const catalogProducts = document.querySelectorAll(
  '.products-grid .product-card'
);

if (catalogFilters && catalogProducts.length > 0) {
  catalogFilters.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(catalogFilters);

    const selectedCategories = formData.getAll('category');
    const minValue = formData.get('price-from');
    const maxValue = formData.get('price-to');

    const minPrice = minValue === '' ? 0 : Number(minValue);
    const maxPrice = maxValue === '' ? Infinity : Number(maxValue);

    catalogProducts.forEach((product) => {
      const category = product.dataset.category;
      const price = Number(product.dataset.price);

      const categoryMatches =
        selectedCategories.length === 0 ||
        selectedCategories.includes('all') ||
        selectedCategories.includes(category);

      const priceMatches =
        price >= minPrice && price <= maxPrice;

      product.hidden = !(categoryMatches && priceMatches);
    });
  });
}

// Получаем выбранный товар из адресной строки.
const productChoice = document.getElementById('product-choice');

if (productChoice) {
  const params = new URLSearchParams(window.location.search);
  const selectedProduct = params.get('product');

  if (selectedProduct) {
    productChoice.value = selectedProduct;
  }
}

// Кнопка возврата наверх.
const backToTopButton = document.getElementById('back-to-top');

if (backToTopButton) {
  window.addEventListener('scroll', () => {
    backToTopButton.classList.toggle(
      'is-visible',
      window.scrollY > 300
    );
  });

  backToTopButton.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}