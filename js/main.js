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
      const label = document.getElementById('selected-product-label');
      if (label) label.textContent = 'Товар: ' + productName;
      if (successMessage) successMessage.hidden = true;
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
    const count = Array.from(catalogProducts).filter(product => !product.hidden).length;
    document.getElementById('catalog-count').textContent = count
      ? 'Найдено: ' + count
      : 'Товары не найдены. Измените фильтры.';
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
// Подробная информация о товаре, выбранном в каталоге.
const productDetails = document.getElementById('product-details');
if (productDetails && typeof shopProducts !== 'undefined') {
  const productId = new URLSearchParams(location.search).get('product');
  const product = shopProducts.find(item => item.id === productId) || shopProducts[0];
  const average = product.reviews.reduce((sum, review) => sum + review[1], 0) / product.reviews.length;
  const formatScore = value => value.toFixed(1).replace('.', ',');
  const makeStars = value => '★'.repeat(Math.floor(value)) + '☆'.repeat(5 - Math.floor(value));
  const categories = { popular: 'Популярные товары', new: 'Новинки', accessories: 'Аксессуары' };

  document.title = product.name + ' — ShopProject';
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-crumb').textContent = product.name;
  document.getElementById('product-description').textContent = product.description;
  document.getElementById('product-price').textContent = 'Цена: ' + product.price + ' руб.';
  const image = document.getElementById('product-image');
  image.src = 'images/products/' + product.id + '.webp';
  image.alt = product.name;
  document.getElementById('product-order').href = 'order.html?product=' + encodeURIComponent(product.name);

  function showRating(element, value, suffix) {
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    stars.setAttribute('aria-hidden', 'true');
    stars.textContent = makeStars(value);
    if (value % 1 === 0.5) {
      stars.classList.add('rating-stars--half');
      stars.textContent = '★★★★★';
    }
    const number = document.createElement('strong');
    number.textContent = formatScore(value) + '/5';
    element.replaceChildren(stars, ' ', number, suffix);
  }

  showRating(document.getElementById('product-rating'), average, ' (' + product.reviews.length + ' отзыва)');

  const specs = {
    'Название': product.name,
    'Категория': categories[product.category],
    ...product.specs,
    'Стоимость': product.price + ' руб.',
    'Наличие': 'В наличии'
  };

  Object.entries(specs).forEach(([name, value]) => {
    const row = document.getElementById('product-specs').insertRow();
    row.insertCell().textContent = name;
    row.insertCell().textContent = value;
  });

  product.reviews.forEach(([author, score, comment]) => {
    const card = document.createElement('article');
    card.className = 'review-card';
    const name = document.createElement('h3');
    name.className = 'review-card__author';
    name.textContent = author;
    const rating = document.createElement('p');
    rating.className = 'review-card__rating';
    showRating(rating, score, '');
    const text = document.createElement('p');
    text.className = 'review-card__text';
    text.textContent = comment;
    card.append(name, rating, text);
    document.getElementById('product-reviews').append(card);
  });
}

// Высота шапки учитывается при фиксации панели фильтров.
const header = document.querySelector('header');
if (header) {
  const updateHeaderHeight = () => {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  };
  updateHeaderHeight();
  window.addEventListener('resize', updateHeaderHeight);
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
}

// На небольших экранах панель фильтра можно свернуть.
const filtersPanel = document.querySelector('.catalog-filters__panel');
if (filtersPanel) {
  const mobile = window.matchMedia('(max-width: 860px)');
  const updatePanel = () => { filtersPanel.open = !mobile.matches; };
  updatePanel();
  mobile.addEventListener('change', updatePanel);
  catalogFilters.addEventListener('reset', () => {
    catalogProducts.forEach(product => { product.hidden = false; });
    document.getElementById('catalog-count').textContent = 'Найдено: ' + catalogProducts.length;
  });
}
