// Конфигурация приложения
const CONFIG = {
    API_BASE_URL: 'https://dapi.stalcraft.net',
    API_ENDPOINTS: {
        EMISSION: '/region/emission'
    },
    REGIONS: {
        'global': 'Глобальный',
        'eu': 'Европа',
        'na': 'Северная Америка',
        'ru': 'Россия',
        'sea': 'Юго-Восточная Азия'
    },
    DEFAULT_TOKEN: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwic3ViIjoiMSIsIm5iZiI6MTY3Mzc5NzgzOCwiZXhwIjo0ODI3Mzk3ODM4LCJpYXQiOjE2NzM3OTc4MzgsImp0aSI6IjJlamRwOG54a3A1djRnZWdhbWVyeWlkMW5ic24zZDhpZ2oyejgzem1vMDYzNjNoaXFkNWhwOTY1MHZwdWh4OXEybXBmd2hnbnUxNHR5cmp2In0.Ocw4CzkkuenkAOjkAR1RuFgLqix7VJ-8vWVS3KAJ1T3SgIWJG145xqG2qms99knu5azn_oaoeyMOXhyG_fuMQFGOju317GiS6pAXAFGOKvxcUCfdpFcEHO6TWGM8191-tlfV-0rAqCi62gprKyr-SrUG3nUJhv6XKegja_vYVujRVx0ouAaDvDKawiOssG5If_hXGhdhnmb3_7onnIc4hFsm4i9QVkWXe8GO6OsS999ZIX0ClNhTk2kKKTl2dDVIiKha_HB1aghm_LOYoRgb3i3B_DH4UO312rHYR5I4qO43c8x-TW7NwovItDSzhiCmcxZuUUeAUF3yFr5ovaR4fMj1LEy3y3V2piQDKPwmBOpI9S6OzWUIBJYcRYlT2HIrWCRc0YvM7AOGoxcH2Gf4ncqcF_M8fw7IMKf3pdnuxf1EbdEpzOapBD1Pw065em-U8PN4LVzw9lhIHx_Yj69qaFEx7Bhw3BCwsrx-o9hgg7T1TOV6kF11YfR99lIuj9z96XBLg5ipt-M_j7nHRoHWhM0Rc6uLIKPg0In0xYkybSfWG6v3Hs6kwgB7wkqpXpoVQltJvlqjtlf9Pp4zmkqlWQHx9as4xsgoTAQyCgaC0kisICNC58_g3QrJAfoFXW68x-OHlRKCAPqoR9V-0cVs-B83szaFmsEGegAttFLlDhE'
};

// Тестовые данные для демонстрации
const TEST_DATA = {
    currentStart: "2024-01-15T09:00:00Z",
    previousStart: "2024-01-14T09:00:00Z",
    previousEnd: "2024-01-14T17:30:00Z"
};

// Утилиты
const Utils = {
    formatDateTime(isoString) {
        try {
            const date = new Date(isoString);
            
            if (isNaN(date.getTime())) {
                throw new Error('Неверный формат даты');
            }

            const options = {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
                timeZoneName: 'short'
            };

            return {
                formatted: date.toLocaleDateString('ru-RU', options),
                date: date.toLocaleDateString('ru-RU', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                }),
                time: date.toLocaleTimeString('ru-RU', { 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    second: '2-digit' 
                }),
                timestamp: date.getTime(),
                isoString: isoString
            };
        } catch (error) {
            throw new Error(`Ошибка форматирования даты: ${error.message}`);
        }
    },

    updateStatus(message, type = 'info') {
        const indicator = document.getElementById('statusIndicator');
        const dot = indicator.querySelector('.status-dot');
        const text = indicator.querySelector('.status-text');
        
        indicator.classList.remove('connected', 'error');
        dot.classList.remove('connected', 'error');
        
        if (type === 'success') {
            indicator.classList.add('connected');
            dot.classList.add('connected');
        } else if (type === 'error') {
            indicator.classList.add('error');
            dot.classList.add('error');
        }
        
        text.textContent = message;
    },

    showError(message) {
        const errorEl = document.getElementById('errorMessage');
        errorEl.textContent = message;
        errorEl.classList.add('show');
        
        setTimeout(() => {
            errorEl.classList.remove('show');
        }, 5000);
    },

    hideError() {
        const errorEl = document.getElementById('errorMessage');
        errorEl.classList.remove('show');
    }
};