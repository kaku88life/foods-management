// ============================================
// Data Models and Storage
// ============================================

let foods = [];
let categories = [];
let editingFoodId = null;

// Default categories - 六大類營養
const DEFAULT_CATEGORIES = [
    { id: 'cat-1', name: '全穀雜糧類', color: '#f59e0b' },
    { id: 'cat-2', name: '豆魚蛋肉類', color: '#ef4444' },
    { id: 'cat-3', name: '蔬菜類', color: '#10b981' },
    { id: 'cat-4', name: '水果類', color: '#ec4899' },
    { id: 'cat-5', name: '乳品類', color: '#3b82f6' },
    { id: 'cat-6', name: '油脂與堅果種子類', color: '#8b5cf6' }
];

// Common food suggestions by category
const FOOD_SUGGESTIONS = [
    // 全穀雜糧類
    '白米', '糙米', '燕麥', '麵條', '麵包', '饅頭', '吐司', '玉米', '地瓜', '馬鈴薯', '南瓜', '芋頭',
    // 豆魚蛋肉類
    '雞蛋', '雞胸肉', '雞腿', '豬肉', '牛肉', '魚', '鮭魚', '鯖魚', '蝦', '豆腐', '豆干', '豆漿', '毛豆',
    // 蔬菜類
    '高麗菜', '大白菜', '青江菜', '菠菜', '空心菜', '花椰菜', '綠花椰', '紅蘿蔔', '番茄', '小黃瓜', '茄子', '洋蔥', '蒜頭', '薑', '青椒', '彩椒', '玉米筍', '豆芽菜', '香菇', '金針菇',
    // 水果類
    '蘋果', '香蕉', '橘子', '柳橙', '葡萄', '奇異果', '芒果', '鳳梨', '西瓜', '草莓', '藍莓', '百香果', '木瓜', '火龍果', '櫻桃', '水蜜桃',
    // 乳品類
    '鮮奶', '優格', '優酪乳', '起司', '奶油', '乳酪',
    // 油脂與堅果種子類
    '橄欖油', '麻油', '沙拉油', '花生油', '芝麻油', '核桃', '杏仁', '腰果', '花生', '芝麻', '南瓜籽', '葵花籽',
    // 調味料
    '醬油', '鹽', '糖', '醋', '味精', '米酒', '料理酒', '蠔油', '番茄醬', '美乃滋', '沙茶醬', '辣椒醬'
];

// Historical records
let historyRecords = { added: {}, expired: {}, usageDays: {} };

// ============================================
// LocalStorage Manager
// ============================================

function saveToLocalStorage() {
    localStorage.setItem('foods', JSON.stringify(foods));
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('historyRecords', JSON.stringify(historyRecords));
}

function loadFromLocalStorage() {
    const savedFoods = localStorage.getItem('foods');
    const savedCategories = localStorage.getItem('categories');
    const savedHistory = localStorage.getItem('historyRecords');

    foods = savedFoods ? JSON.parse(savedFoods) : [];
    categories = savedCategories ? JSON.parse(savedCategories) : DEFAULT_CATEGORIES;
    const loadedHistory = savedHistory ? JSON.parse(savedHistory) : { added: {}, expired: {}, usageDays: {} };

    // Ensure backwards compatibility - add usageDays if missing
    historyRecords = {
        added: loadedHistory.added || {},
        expired: loadedHistory.expired || {},
        usageDays: loadedHistory.usageDays || {}
    };

    // If no categories, set defaults
    if (categories.length === 0) {
        categories = DEFAULT_CATEGORIES;
    }
}

// ============================================
// Theme Manager (Unified Cycling)
// ============================================

const THEMES = ['light', 'dark', 'midnight'];
const THEME_LABELS = { light: '淺色', dark: '深色', midnight: '午夜' };
const THEME_ICONS = { light: 'sun', dark: 'moon', midnight: 'moon-star' };

function cycleTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    const currentIndex = THEMES.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    const nextTheme = THEMES[nextIndex];

    setTheme(nextTheme);
}

// ============================================
// Theme Manager
// ============================================

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Update theme button
    const icon = document.getElementById('theme-icon');
    const label = document.getElementById('theme-label');
    if (icon) icon.setAttribute('data-lucide', THEME_ICONS[theme]);
    if (label) label.textContent = THEME_LABELS[theme];

    lucide.createIcons(); // Re-render icons
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
}

// ============================================
// Food Suggestions Autocomplete
// ============================================

function showFoodSuggestions(input) {
    const suggestionsDiv = document.getElementById('food-suggestions');

    if (!input || input.length < 1) {
        suggestionsDiv.classList.add('hidden');
        return;
    }

    const matches = FOOD_SUGGESTIONS.filter(food =>
        food.includes(input)
    ).slice(0, 10); // Limit to 10 suggestions

    if (matches.length === 0) {
        suggestionsDiv.classList.add('hidden');
        return;
    }

    suggestionsDiv.innerHTML = matches.map(food => `
        <div class="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
             onclick="selectFoodSuggestion('${food}')">
            ${food}
        </div>
    `).join('');

    suggestionsDiv.classList.remove('hidden');
}

function selectFoodSuggestion(foodName) {
    document.getElementById('food-name').value = foodName;
    hideFoodSuggestions();
}

function hideFoodSuggestions() {
    document.getElementById('food-suggestions').classList.add('hidden');
}

// ============================================
// Historical Records Manager
// ============================================

function trackFoodAdded(foodName) {
    if (!historyRecords.added[foodName]) {
        historyRecords.added[foodName] = 0;
    }
    historyRecords.added[foodName]++;
    saveToLocalStorage();
}

function trackFoodExpired(foodName) {
    if (!historyRecords.expired[foodName]) {
        historyRecords.expired[foodName] = 0;
    }
    historyRecords.expired[foodName]++;
    saveToLocalStorage();
}

function trackFoodUsageDays(foodName, days) {
    if (!historyRecords.usageDays[foodName]) {
        historyRecords.usageDays[foodName] = { total: 0, count: 0 };
    }
    historyRecords.usageDays[foodName].total += days;
    historyRecords.usageDays[foodName].count++;
    saveToLocalStorage();
}

// ============================================
// Date Calculator
// ============================================

function calculateDaysUntilExpiry(expiryDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
}

function getExpiryStatus(daysUntilExpiry) {
    if (daysUntilExpiry < 0) {
        return {
            label: `已過期 ${Math.abs(daysUntilExpiry)} 天`,
            class: 'badge-expired',
            icon: 'x-circle'
        };
    } else if (daysUntilExpiry === 0) {
        return {
            label: '當天到期',
            class: 'badge-critical',
            icon: 'alert-circle'
        };
    } else if (daysUntilExpiry <= 2) {
        return {
            label: `極危險 (${daysUntilExpiry} 天)`,
            class: 'badge-danger',
            icon: 'alert-triangle'
        };
    } else if (daysUntilExpiry <= 7) {
        return {
            label: `即將過期 (${daysUntilExpiry} 天)`,
            class: 'badge-warning',
            icon: 'clock'
        };
    } else {
        return {
            label: `安全 (${daysUntilExpiry} 天)`,
            class: 'badge-safe',
            icon: 'check-circle'
        };
    }
}

// ============================================
// Category Manager
// ============================================

function addCategory(name) {
    const colors = ['#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#ec4899'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newCategory = {
        id: 'cat-' + Date.now(),
        name: name,
        color: randomColor
    };

    categories.push(newCategory);
    saveToLocalStorage();
    renderCategoryList();
    updateCategorySelects();
    updateStats();
}

function deleteCategory(categoryId) {
    // Check if any food items use this category
    const foodsInCategory = foods.filter(f => f.categoryId === categoryId);

    if (foodsInCategory.length > 0) {
        alert(`無法刪除此類別，因為有 ${foodsInCategory.length} 個食材正在使用此類別。請先刪除或更改這些食材的類別。`);
        return;
    }

    categories = categories.filter(c => c.id !== categoryId);
    saveToLocalStorage();
    renderCategoryList();
    updateCategorySelects();
    updateStats();
}

function renderCategoryList() {
    const container = document.getElementById('category-list');

    if (categories.length === 0) {
        container.innerHTML = '<p class="text-center py-4" style="color: var(--text-secondary)">尚無類別</p>';
        return;
    }

    container.innerHTML = categories.map(cat => `
        <div class="card rounded-lg p-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-4 h-4 rounded-full" style="background-color: ${cat.color}"></div>
                <span class="font-semibold">${cat.name}</span>
            </div>
            <button onclick="deleteCategory('${cat.id}')"
                    class="p-2 hover:bg-red-100 rounded-lg text-red-500">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>
    `).join('');

    lucide.createIcons();
}

function updateCategorySelects() {
    const selects = ['food-category', 'category-filter'];

    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        const currentValue = select.value;

        // Clear and add options
        if (selectId === 'food-category') {
            select.innerHTML = '<option value="">請選擇類別</option>';
        } else {
            select.innerHTML = '<option value="">所有類別</option>';
        }

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });

        // Restore previous value if it still exists
        if (currentValue && categories.find(c => c.id === currentValue)) {
            select.value = currentValue;
        }
    });
}

// ============================================
// Food Inventory Manager
// ============================================

function addFood(foodData) {
    const newFood = {
        id: 'food-' + Date.now(),
        ...foodData
    };

    foods.push(newFood);
    trackFoodAdded(foodData.name); // Track addition
    saveToLocalStorage();
    filterAndRenderFoods();
    updateStats();
    renderExpiringItems();
}

function updateFood(id, foodData) {
    const index = foods.findIndex(f => f.id === id);
    if (index !== -1) {
        foods[index] = { id, ...foodData };
        saveToLocalStorage();
        filterAndRenderFoods();
        updateStats();
        renderExpiringItems();
    }
}

function deleteFood(id) {
    const food = foods.find(f => f.id === id);
    if (!food) return;

    // Show delete options modal
    showDeleteModal(food);
}

function showDeleteModal(food) {
    const modal = document.getElementById('delete-modal');
    const foodNameSpan = document.getElementById('delete-food-name');

    foodNameSpan.textContent = food.name;
    modal.classList.remove('hidden');

    // Store food ID for later use
    modal.dataset.foodId = food.id;
}

function closeDeleteModal() {
    document.getElementById('delete-modal').classList.add('hidden');
}

function confirmDelete(reason) {
    const modal = document.getElementById('delete-modal');
    const foodId = modal.dataset.foodId;
    const food = foods.find(f => f.id === foodId);

    if (!food) return;

    // Calculate usage days (from purchase date to today)
    const purchaseDate = new Date(food.purchaseDate);
    const today = new Date();
    purchaseDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const usageDays = Math.ceil((today - purchaseDate) / (1000 * 60 * 60 * 24));

    // Track based on reason
    if (reason === 'expired') {
        trackFoodExpired(food.name);
    }

    // Always track usage days
    trackFoodUsageDays(food.name, usageDays);

    // Remove food
    foods = foods.filter(f => f.id !== foodId);
    saveToLocalStorage();
    filterAndRenderFoods();
    updateStats();
    renderExpiringItems();

    closeDeleteModal();
}

function filterAndRenderFoods() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const sortBy = document.getElementById('sort-select').value;

    // Filter
    let filteredFoods = foods.filter(food => {
        const matchesSearch = food.name.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || food.categoryId === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    // Sort
    filteredFoods.sort((a, b) => {
        switch (sortBy) {
            case 'expiry-asc':
                return new Date(a.expiryDate) - new Date(b.expiryDate);
            case 'expiry-desc':
                return new Date(b.expiryDate) - new Date(a.expiryDate);
            case 'name-asc':
                return a.name.localeCompare(b.name);
            case 'name-desc':
                return b.name.localeCompare(a.name);
            default:
                return 0;
        }
    });

    renderFoods(filteredFoods);
}

function renderFoods(foodsToRender) {
    const container = document.getElementById('foods-grid');
    const emptyState = document.getElementById('empty-state');

    if (foodsToRender.length === 0) {
        container.classList.add('hidden');
        emptyState.classList.remove('hidden');
        lucide.createIcons();
        return;
    }

    container.classList.remove('hidden');
    emptyState.classList.add('hidden');

    container.innerHTML = foodsToRender.map(food => {
        const category = categories.find(c => c.id === food.categoryId);
        const daysUntilExpiry = calculateDaysUntilExpiry(food.expiryDate);
        const status = getExpiryStatus(daysUntilExpiry);

        return `
            <div class="card card-hover rounded-xl p-6">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full" style="background-color: ${category?.color || '#888'}"></div>
                        <span class="text-sm font-semibold" style="color: var(--text-secondary)">${category?.name || '未分類'}</span>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-bold ${status.class} flex items-center gap-1">
                        <i data-lucide="${status.icon}" class="w-3 h-3"></i>
                        ${status.label}
                    </span>
                </div>
                
                <h3 class="text-xl font-bold mb-3">${food.name}</h3>
                
                <div class="space-y-2 mb-4 text-sm" style="color: var(--text-secondary)">
                    <div class="flex items-center gap-2">
                        <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                        <span>購買：${food.purchaseDate}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <i data-lucide="calendar" class="w-4 h-4"></i>
                        <span>有效期：${food.expiryDate}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <i data-lucide="package" class="w-4 h-4"></i>
                        <span>數量：${food.quantity}</span>
                    </div>
                </div>
                
                <div class="flex gap-2 pt-4 border-t" style="border-color: var(--border-color)">
                    <button onclick="openEditFoodModal('${food.id}')" 
                            class="flex-1 px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2"
                            style="background-color: var(--bg-secondary)">
                        <i data-lucide="edit" class="w-4 h-4"></i>
                        編輯
                    </button>
                    <button onclick="deleteFood('${food.id}')" 
                            class="px-4 py-2 rounded-lg font-semibold text-red-500 hover:bg-red-50">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();
}

// ============================================
// Expiring Items Tracker
// ============================================

function renderExpiringItems() {
    const expiringFoods = foods.filter(food => {
        const days = calculateDaysUntilExpiry(food.expiryDate);
        return days <= 3 && days >= 0;
    });

    const section = document.getElementById('expiring-section');
    const listContainer = document.getElementById('expiring-items-list');

    if (expiringFoods.length === 0) {
        section.classList.add('hidden');
        return;
    }

    section.classList.remove('hidden');

    listContainer.innerHTML = expiringFoods.map(food => {
        const category = categories.find(c => c.id === food.categoryId);
        const days = calculateDaysUntilExpiry(food.expiryDate);
        const status = getExpiryStatus(days);

        return `
            <div class="flex items-center justify-between p-3 rounded-lg" style="background-color: var(--bg-secondary)">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 rounded-full" style="background-color: ${category?.color || '#888'}"></div>
                    <span class="font-semibold">${food.name}</span>
                    <span class="text-sm" style="color: var(--text-secondary)">${category?.name || '未分類'}</span>
                </div>
                <span class="px-2 py-1 rounded-full text-xs font-bold ${status.class}">${status.label}</span>
            </div>
        `;
    }).join('');

    lucide.createIcons();
}

// ============================================
// Recipe Suggestion Engine
// ============================================

function getSuggestions() {
    const expiringFoods = foods.filter(food => {
        const days = calculateDaysUntilExpiry(food.expiryDate);
        return days <= 3 && days >= 0;
    });

    if (expiringFoods.length === 0) {
        alert('目前沒有即將過期的食材。');
        return;
    }

    const foodNames = expiringFoods.map(f => f.name).join('、');
    const hasCritical = expiringFoods.some(f => calculateDaysUntilExpiry(f.expiryDate) <= 1);

    let suggestion = `即期食材清單：${foodNames}\n\n`;

    if (hasCritical) {
        suggestion += `⚠️ 有食材將在今天或明天過期！建議立即處理：\n\n`;
        suggestion += `💡 建議料理方式：\n`;
        suggestion += `• 快炒或煮湯（快速消耗）\n`;
        suggestion += `• 製作沙拉（如為新鮮蔬果）\n`;
        suggestion += `• 冷凍保存（延長保存期限）\n`;
        suggestion += `• 醃製或加工（調味料、肉類）\n\n`;
        suggestion += `⚠️ 若食材已有異味、變色、發霉等現象，建議丟棄。`;
    } else {
        suggestion += `📅 這些食材將在3-7天內到期\n\n`;
        suggestion += `💡 建議處理方式：\n`;
        suggestion += `• 優先安排在這週的料理中使用\n`;
        suggestion += `• 可製作一鍋燉或湯品，一次使用多種食材\n`;
        suggestion += `• 考慮冷凍保存延長期限\n`;
        suggestion += `• 可分享給親友或鄰居`;
    }

    alert(suggestion);
}

// ============================================
// Statistics Dashboard
// ============================================

function updateStats() {
    document.getElementById('stat-total').textContent = foods.length;

    const expiringCount = foods.filter(food => {
        const days = calculateDaysUntilExpiry(food.expiryDate);
        return days <= 7 && days >= 0;
    }).length;
    document.getElementById('stat-expiring').textContent = expiringCount;

    document.getElementById('stat-categories').textContent = categories.length;
}

// ============================================
// Modal Controllers
// ============================================

function openAddFoodModal() {
    editingFoodId = null;
    document.getElementById('food-modal-title').textContent = '新增食材';
    document.getElementById('food-submit-btn').textContent = '新增';
    document.getElementById('food-form').reset();

    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('food-purchase-date').value = today;

    document.getElementById('food-modal').classList.remove('hidden');
}

function openEditFoodModal(foodId) {
    editingFoodId = foodId;
    const food = foods.find(f => f.id === foodId);

    if (!food) return;

    document.getElementById('food-modal-title').textContent = '編輯食材';
    document.getElementById('food-submit-btn').textContent = '更新';

    document.getElementById('food-name').value = food.name;
    document.getElementById('food-category').value = food.categoryId;
    document.getElementById('food-purchase-date').value = food.purchaseDate;
    document.getElementById('food-expiry-date').value = food.expiryDate;
    document.getElementById('food-quantity').value = food.quantity;

    document.getElementById('food-modal').classList.remove('hidden');
}

function closeFoodModal() {
    document.getElementById('food-modal').classList.add('hidden');
    editingFoodId = null;
}

function openCategoryModal() {
    renderCategoryList();
    document.getElementById('category-modal').classList.remove('hidden');
}

function closeCategoryModal() {
    document.getElementById('category-modal').classList.add('hidden');
}

function openHistoryModal() {
    renderHistoryStats();
    document.getElementById('history-modal').classList.remove('hidden');
}

function closeHistoryModal() {
    document.getElementById('history-modal').classList.add('hidden');
}

function renderHistoryStats() {
    const addedList = document.getElementById('history-added-list');
    const expiredList = document.getElementById('history-expired-list');

    // Sort by frequency
    const sortedAdded = Object.entries(historyRecords.added)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const sortedExpired = Object.entries(historyRecords.expired)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    // Render added foods
    if (sortedAdded.length === 0) {
        addedList.innerHTML = '<p class="text-center py-4" style="color: var(--text-secondary)">尚無記錄</p>';
    } else {
        addedList.innerHTML = sortedAdded.map(([name, count], index) => {
            const usageData = historyRecords.usageDays ? historyRecords.usageDays[name] : null;
            const avgDays = (usageData && usageData.count > 0) ? Math.round(usageData.total / usageData.count) : null;

            return `
                <div class="flex items-center justify-between p-3 rounded-lg" style="background-color: var(--bg-secondary)">
                    <div class="flex items-center gap-3">
                        <span class="text-lg font-bold" style="color: var(--text-secondary)">${index + 1}</span>
                        <div>
                            <div class="font-semibold">${name}</div>
                            ${avgDays !== null ? `<div class="text-xs" style="color: var(--text-secondary)">平均 ${avgDays} 天使用完畢</div>` : ''}
                        </div>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white">${count} 次</span>
                </div>
            `;
        }).join('');
    }

    // Render expired foods
    if (sortedExpired.length === 0) {
        expiredList.innerHTML = '<p class="text-center py-4" style="color: var(--text-secondary)">尚無記錄</p>';
    } else {
        expiredList.innerHTML = sortedExpired.map(([name, count], index) => `
            <div class="flex items-center justify-between p-3 rounded-lg" style="background-color: var(--bg-secondary)">
                <div class="flex items-center gap-3">
                    <span class="text-lg font-bold" style="color: var(--text-secondary)">${index + 1}</span>
                    <span class="font-semibold">${name}</span>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold bg-red-500 text-white">${count} 次</span>
            </div>
        `).join('');
    }

    lucide.createIcons();
}

// ============================================
// Form Event Handlers
// ============================================

document.getElementById('food-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const foodData = {
        name: document.getElementById('food-name').value,
        categoryId: document.getElementById('food-category').value,
        purchaseDate: document.getElementById('food-purchase-date').value,
        expiryDate: document.getElementById('food-expiry-date').value,
        quantity: parseFloat(document.getElementById('food-quantity').value)
    };

    if (editingFoodId) {
        updateFood(editingFoodId, foodData);
    } else {
        addFood(foodData);
    }

    closeFoodModal();
});

document.getElementById('category-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const categoryName = document.getElementById('category-name').value.trim();

    if (categoryName) {
        addCategory(categoryName);
        document.getElementById('category-name').value = '';
    }
});

// ============================================
// Application Initialization
// ============================================

function init() {
    loadTheme();
    loadFromLocalStorage();
    updateCategorySelects();
    filterAndRenderFoods();
    updateStats();
    renderExpiringItems();
    lucide.createIcons();
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
