// Основной скрипт приложения
class EmissionTracker {
    constructor() {
        this.currentToken = CONFIG.DEFAULT_TOKEN;
        this.currentRegion = 'global';
        this.initializeEventListeners();
        this.setupDefaultToken();
    }

    initializeEventListeners() {
        // Обновление токена при вводе
        document.getElementById('token').addEventListener('input', (e) => {
            this.currentToken = e.target.value.trim() || CONFIG.DEFAULT_TOKEN;
        });

        // Обновление региона
        document.getElementById('region').addEventListener('change', (e) => {
            this.currentRegion = e.target.value;
        });

        // Автоматический запрос при изменении токена/региона
        document.getElementById('token').addEventListener('blur', () => {
            if (this.currentToken && this.currentToken !== CONFIG.DEFAULT_TOKEN) {
                setTimeout(() => this.fetchEmissionData(), 1000);
            }
        });
    }

    setupDefaultToken() {
        const tokenInput = document.getElementById('token');
        tokenInput.value = CONFIG.DEFAULT_TOKEN;
        this.currentToken = CONFIG.DEFAULT_TOKEN;
    }

    async fetchEmissionData() {
        try {
            Utils.hideError();
            Utils.updateStatus('Выполнение запроса к API...', 'info');

            const apiUrl = `${CONFIG.API_BASE_URL}${CONFIG.API_ENDPOINTS.EMISSION}`;
            document.getElementById('apiUrl').textContent = `GET ${apiUrl}`;

            // РЕАЛЬНЫЙ запрос к API Stalcraft
            const response = await this.realApiCall(apiUrl);
            
            if (!response.success) {
                throw new Error(response.error || 'Ошибка при получении данных');
            }

            Utils.updateStatus('Данные успешно получены', 'success');
            this.displayEmissionData(response.data);

        } catch (error) {
            Utils.updateStatus('Ошибка при запросе', 'error');
            Utils.showError(`Ошибка: ${error.message}`);
            console.error('API Error:', error);
            
            // Показываем тестовые данные при ошибке
            this.displayTestData();
        }
    }

    async realApiCall(apiUrl) {
        try {
            // РЕАЛЬНЫЙ fetch запрос к API Stalcraft
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.currentToken}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                mode: 'cors', // Важно для кросс-доменных запросов
                cache: 'no-cache' // Не кэшировать запросы
            });

            console.log('API Response Status:', response.status);
            console.log('API Response Headers:', response.headers);

            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                
                // Попробуем получить дополнительную информацию об ошибке
                try {
                    const errorData = await response.text();
                    if (errorData) {
                        errorMessage += ` - ${errorData}`;
                    }
                } catch (e) {
                    // Игнорируем ошибку парсинга текста ошибки
                }
                
                throw new Error(errorMessage);
            }

            // Парсим JSON ответ
            const data = await response.json();
            console.log('API Response Data:', data);

            // Проверяем структуру ответа
            if (!data || typeof data !== 'object') {
                throw new Error('Некорректный формат ответа от API');
            }

            // Проверяем наличие необходимых полей в ответе
            const requiredFields = ['currentStart', 'previousStart', 'previousEnd'];
            const missingFields = requiredFields.filter(field => !data[field]);
            
            if (missingFields.length > 0) {
                console.warn('Отсутствуют некоторые поля в ответе:', missingFields);
                
                // Если каких-то полей нет, используем текущее время по умолчанию
                const now = new Date().toISOString();
                if (!data.currentStart) data.currentStart = now;
                if (!data.previousStart) data.previousStart = now;
                if (!data.previousEnd) data.previousEnd = now;
            }

            return {
                success: true,
                data: {
                    currentStart: data.currentStart,
                    previousStart: data.previousStart,
                    previousEnd: data.previousEnd
                }
            };

        } catch (error) {
            console.error('Fetch Error:', error);
            throw error;
        }
    }

    displayEmissionData(data) {
        const eventsDisplay = document.getElementById('eventsDisplay');
        
        try {
            const currentStart = Utils.formatDateTime(data.currentStart);
            const previousStart = Utils.formatDateTime(data.previousStart);
            const previousEnd = Utils.formatDateTime(data.previousEnd);

            // Рассчитываем разницу времени для дополнительной информации
            const now = new Date();
            const currentStartDate = new Date(data.currentStart);
            const timeDiff = currentStartDate - now;
            const hoursDiff = Math.floor(Math.abs(timeDiff) / (1000 * 60 * 60));
            
            let timeIndicator = '';
            if (timeDiff > 0) {
                timeIndicator = `<div class="time-indicator future">Начнется через ${hoursDiff} час(а/ов)</div>`;
            } else {
                timeIndicator = `<div class="time-indicator past">Началась ${hoursDiff} час(а/ов) назад</div>`;
            }

            const eventsHTML = `
                <div class="event-card current">
                    <div class="event-title">🟢 Текущее начало эмиссии</div>
                    <div class="event-time">${currentStart.time}</div>
                    <div class="event-date">${currentStart.date}</div>
                    ${timeIndicator}
                    <div class="event-timestamp">${data.currentStart}</div>
                </div>
                
                <div class="event-card previous">
                    <div class="event-title">🟡 Предыдущее начало эмиссии</div>
                    <div class="event-time">${previousStart.time}</div>
                    <div class="event-date">${previousStart.date}</div>
                    <div class="event-timestamp">${data.previousStart}</div>
                </div>
                
                <div class="event-card previous-range">
                    <div class="event-title">🔵 Предыдущее окончание эмиссии</div>
                    <div class="event-time">${previousEnd.time}</div>
                    <div class="event-date">${previousEnd.date}</div>
                    <div class="event-timestamp">${data.previousEnd}</div>
                </div>
                
                <div class="event-card info">
                    <div class="event-title">ℹ️ Информация о запросе</div>
                    <div class="event-info">
                        <p><strong>Токен:</strong> ${this.currentToken.substring(0, 20)}...</p>
                        <p><strong>Регион:</strong> ${CONFIG.REGIONS[this.currentRegion]}</p>
                        <p><strong>Время запроса:</strong> ${new Date().toLocaleString('ru-RU')}</p>
                    </div>
                </div>
            `;

            eventsDisplay.innerHTML = eventsHTML;
            
        } catch (error) {
            Utils.showError(`Ошибка обработки данных: ${error.message}`);
            this.displayTestData();
        }
    }

    displayTestData() {
        const eventsDisplay = document.getElementById('eventsDisplay');
        const currentStart = Utils.formatDateTime(TEST_DATA.currentStart);
        const previousStart = Utils.formatDateTime(TEST_DATA.previousStart);
        const previousEnd = Utils.formatDateTime(TEST_DATA.previousEnd);

        const eventsHTML = `
            <div class="event-card current">
                <div class="event-title">🟢 Текущее начало эмиссии (тест)</div>
                <div class="event-time">${currentStart.time}</div>
                <div class="event-date">${currentStart.date}</div>
                <div class="event-timestamp">${TEST_DATA.currentStart}</div>
            </div>
            
            <div class="event-card previous">
                <div class="event-title">🟡 Предыдущее начало эмиссии (тест)</div>
                <div class="event-time">${previousStart.time}</div>
                <div class="event-date">${previousStart.date}</div>
                <div class="event-timestamp">${TEST_DATA.previousStart}</div>
            </div>
            
            <div class="event-card previous-range">
                <div class="event-title">🔵 Предыдущее окончание эмиссии (тест)</div>
                <div class="event-time">${previousEnd.time}</div>
                <div class="event-date">${previousEnd.date}</div>
                <div class="event-timestamp">${TEST_DATA.previousEnd}</div>
            </div>
            
            <div class="event-card warning">
                <div class="event-title">⚠️ Используются тестовые данные</div>
                <div class="event-info">
                    <p>Реальный API вернул ошибку или не отвечает.</p>
                    <p>Проверьте:</p>
                    <ul>
                        <li>Корректность Bearer токена</li>
                        <li>Наличие подключения к интернету</li>
                        <li>Доступность API Stalcraft</li>
                        <li>CORS политику (возможно нужно использовать прокси)</li>
                    </ul>
                </div>
            </div>
        `;

        eventsDisplay.innerHTML = eventsHTML;
        Utils.updateStatus('Показаны тестовые данные', 'warning');
    }
}

// Глобальные функции для использования в onclick атрибутах
function fetchEmissionData() {
    if (!window.emissionTracker) {
        window.emissionTracker = new EmissionTracker();
    }
    window.emissionTracker.fetchEmissionData();
}

function loadTestData() {
    if (!window.emissionTracker) {
        window.emissionTracker = new EmissionTracker();
    }
    window.emissionTracker.displayTestData();
    Utils.updateStatus('Загружены тестовые данные', 'warning');
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.emissionTracker = new EmissionTracker();
    Utils.updateStatus('Готов к работе', 'info');
    
    // Автоматически загружаем тестовые данные для демонстрации
    setTimeout(loadTestData, 500);
});

// Дополнительно: добавляем стили для индикаторов времени
const style = document.createElement('style');
style.textContent = `
    .time-indicator {
        margin: 10px 0;
        padding: 8px 12px;
        border-radius: 8px;
        font-weight: 600;
        font-size: 0.9em;
    }
    
    .time-indicator.future {
        background: rgba(40, 167, 69, 0.1);
        color: #28a745;
        border: 1px solid #28a745;
    }
    
    .time-indicator.past {
        background: rgba(255, 193, 7, 0.1);
        color: #ffc107;
        border: 1px solid #ffc107;
    }
    
    .event-card.info {
        border-left: 6px solid #6c757d;
        grid-column: 1 / -1;
    }
    
    .event-card.warning {
        border-left: 6px solid #ffc107;
        grid-column: 1 / -1;
    }
    
    .event-info {
        margin-top: 15px;
    }
    
    .event-info p {
        margin: 8px 0;
        color: #495057;
    }
    
    .event-info ul {
        margin: 10px 0;
        padding-left: 20px;
        color: #495057;
    }
    
    .event-info li {
        margin: 5px 0;
    }
`;
document.head.appendChild(style);