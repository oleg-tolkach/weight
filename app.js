let weightChartInstance = null;
let currentPeriodDays = 7;

document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('dateInput');
    const weightInput = document.getElementById('weightInput');
    const form = document.getElementById('weightForm');
    const periodButtons = document.querySelectorAll('.period-btn');

    // Встановлення сьогоднішньої дати за замовчуванням
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // Отримання даних з localStorage
    let weightData = JSON.parse(localStorage.getItem('weightData')) || {};

    // Встановлення поточної ваги за замовчуванням
    let latestWeight = 100.3; 
    const dates = Object.keys(weightData).sort();
    if (dates.length > 0) {
        latestWeight = weightData[dates[dates.length - 1]];
    }
    weightInput.value = latestWeight;

    // Обробка форми
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = dateInput.value;
        const weight = parseFloat(weightInput.value);

        weightData[date] = weight;
        localStorage.setItem('weightData', JSON.stringify(weightData));
        
        updateChart();
    });

    // Обробка кнопок періоду
    periodButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            periodButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentPeriodDays = parseInt(e.target.dataset.days);
            updateChart();
        });
    });

    function updateChart() {
        const ctx = document.getElementById('weightChart').getContext('2d');
        
        // Фільтрація даних за обраний період
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - currentPeriodDays);
        
        const sortedDates = Object.keys(weightData).sort();
        const filteredDates = [];
        const filteredWeights = [];

        sortedDates.forEach(dateStr => {
            const dateObj = new Date(dateStr);
            if (dateObj >= cutoffDate || currentPeriodDays === 365) {
                // Для простоти виводу форматуємо дату
                const displayDate = dateObj.toLocaleDateString('uk-UA', { month: 'short', day: 'numeric' });
                filteredDates.push(displayDate);
                filteredWeights.push(weightData[dateStr]);
            }
        });

        if (weightChartInstance) {
            weightChartInstance.destroy();
        }

        weightChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: filteredDates,
                datasets: [{
                    label: 'Вага (кг)',
                    data: filteredWeights,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.2)',
                    borderWidth: 2,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // Початкове малювання графіка
    updateChart();
});