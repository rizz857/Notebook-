// ==========================================
// FITUR GRAFIK (CHART.JS)
// ==========================================
let myFinanceChart = null;

function renderChart(incomeData, expenseData) {
    const ctx = document.getElementById('financeChart');
    if (!ctx) return;

    // Hancurkan chart lama kalau ada (biar grafiknya gak numpuk pas update data)
    if (myFinanceChart) {
        myFinanceChart.destroy();
    }

    myFinanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'],
            datasets: [
                {
                    label: 'Pemasukan (+)',
                    data: incomeData,
                    backgroundColor: '#34d399', // Warna Emerald untuk Income
                    borderRadius: 4
                },
                {
                    label: 'Pengeluaran (-)',
                    data: expenseData,
                    backgroundColor: '#f43f5e', // Warna Rose untuk Expense
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#cbd5e1' } // Teks legend warna terang
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(51, 65, 85, 0.5)' } // Garis background gelap
                },
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { display: false }
                }
            }
        }
    });
}
