const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterBar = document.getElementById('filter-bar');

let petSupplies = [
    { id: 1, text: 'Сухий корм холістик для котів (2 кг)', completed: true },
    { id: 2, text: 'Іграшка з пір’ям', completed: false },
    { id: 3, text: 'Вітамінний комплекс для шерсті', completed: false }
];
let currentFilter = 'all';

function renderSupplies() {
    todoList.replaceChildren();

    const filtered = petSupplies.filter((item) => {
        if (currentFilter === 'active') return !item.completed;
        if (currentFilter === 'completed') return item.completed;
        return true;
    });

    filtered.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'todo-item' + (item.completed ? ' completed' : '');

        const leftDiv = document.createElement('div');
        leftDiv.className = 'todo-left';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = item.completed;
        checkbox.addEventListener('change', () => {
            item.completed = checkbox.checked;
            renderSupplies();
        });

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = item.text;

        leftDiv.append(checkbox, span);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = 'Видалити';
        deleteBtn.addEventListener('click', () => {
            petSupplies = petSupplies.filter((s) => s.id !== item.id);
            renderSupplies();
        });

        li.append(leftDiv, deleteBtn);
        todoList.append(li);
    });
}

todoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = todoInput.value.trim();
    if (!value) return;

    petSupplies.push({
        id: Date.now(),
        text: value,
        completed: false
    });

    todoInput.value = '';
    renderSupplies();
});

filterBar.addEventListener('click', (event) => {
    const btn = event.target.closest('.btn-filter');
    if (!btn) return;

    currentFilter = btn.dataset.filter;
    filterBar.querySelectorAll('.btn-filter').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderSupplies();
});

renderSupplies();

const tbody = document.getElementById('perf-tbody');
const timeDirectEl = document.getElementById('time-direct');
const timeFragmentEl = document.getElementById('time-fragment');
const ROWS_COUNT = 2000;

const sampleProducts = [
    { name: 'Корм Royal Canin Sterilised', category: 'Коти', price: '640 грн' },
    { name: 'Повідець-рулетка Flexi 5 м', category: 'Собаки', price: '520 грн' },
    { name: 'Мінеральний камінь з кальцієм', category: 'Птахи', price: '85 грн' },
    { name: 'Наповнювач силікагелевий 5 л', category: 'Коти', price: '310 грн' },
    { name: 'Дерев’яний будиночок-тунель', category: 'Гризуни', price: '290 грн' }
];

function createProductRow(index) {
    const tr = document.createElement('tr');
    const product = sampleProducts[index % sampleProducts.length];

    const tdNum = document.createElement('td');
    tdNum.textContent = String(index);

    const tdName = document.createElement('td');
    tdName.textContent = `${product.name} (Арт. #${1000 + index})`;

    const tdCategory = document.createElement('td');
    tdCategory.textContent = product.category;

    const tdPrice = document.createElement('td');
    tdPrice.textContent = product.price;

    tr.append(tdNum, tdName, tdCategory, tdPrice);
    return tr;
}

document.getElementById('btn-direct').addEventListener('click', () => {
    tbody.replaceChildren();

    console.time('Direct DOM Insertion');
    const start = performance.now();

    for (let i = 1; i <= ROWS_COUNT; i++) {
        const row = createProductRow(i);
        tbody.append(row);
        void tbody.offsetHeight;
    }

    const duration = (performance.now() - start).toFixed(2);
    console.timeEnd('Direct DOM Insertion');
    timeDirectEl.textContent = `${duration} мс`;
});

document.getElementById('btn-fragment').addEventListener('click', () => {
    tbody.replaceChildren();

    console.time('DocumentFragment Insertion');
    const start = performance.now();

    const fragment = document.createDocumentFragment();
    for (let i = 1; i <= ROWS_COUNT; i++) {
        const row = createProductRow(i);
        fragment.append(row);
    }
    tbody.append(fragment);

    const duration = (performance.now() - start).toFixed(2);
    console.timeEnd('DocumentFragment Insertion');
    timeFragmentEl.textContent = `${duration} мс`;
});

document.getElementById('btn-clear-table').addEventListener('click', () => {
    tbody.replaceChildren();
});

const spaNav = document.getElementById('spa-nav');
const spaContent = document.getElementById('spa-content');

const routesData = {
    home: {
        title: 'Головна - Вітрина зоомагазину "Лапка"',
        description: 'Цього тижня діє знижка 15% на всі ласощі та вітаміни для котів і собак. Безкоштовна доставка при замовленні від 800 грн'
    },
    profile: {
        title: 'Профіль власника та улюбленців',
        description: 'Картка постійного клієнта №4821 (бонусний баланс: 245 грн). Домашні улюбленці: шотландський кіт, хвилястий папуга'
    },
    settings: {
        title: 'Налаштування доставки та нагадувань',
        description: 'Автозамовлення корму: кожні 30 днів. Спосіб доставки: кур’єр по м. Львів'
    }
};

function renderRoute(routeKey, pushToHistory = true) {
    const route = routesData[routeKey] || routesData.home;

    if (pushToHistory) {
        const newUrl = `?tab=${routeKey}`;
        window.history.pushState({ route: routeKey }, '', newUrl);
    }

    spaNav.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.route === routeKey);
    });

    spaContent.replaceChildren();
    const h3 = document.createElement('h3');
    h3.textContent = route.title;
    const p = document.createElement('p');
    p.textContent = route.description;
    spaContent.append(h3, p);
}

spaNav.addEventListener('click', (event) => {
    const btn = event.target.closest('.tab-btn');
    if (!btn) return;
    renderRoute(btn.dataset.route, true);
});

window.addEventListener('popstate', (event) => {
    const routeFromState = event.state?.route;
    const params = new URLSearchParams(window.location.search);
    const routeFromUrl = params.get('tab') || 'home';
    renderRoute(routeFromState || routeFromUrl, false);
});

const initialTab = new URLSearchParams(window.location.search).get('tab') || 'home';
renderRoute(initialTab, false);

const factsContainer = document.getElementById('container');
const factDetails = document.getElementById('fact-details');

factsContainer.addEventListener('click', (event) => {
    const clickedItem = event.target.closest('.item');
    if (!clickedItem || !factsContainer.contains(clickedItem)) return;

    factsContainer.querySelectorAll('.item').forEach((el) => el.classList.remove('selected'));
    clickedItem.classList.add('selected');

    factDetails.textContent = clickedItem.dataset.fact;
});
