// ==========================================
// STATE & INISIALISASI (Full Offline Supported)
// ==========================================
let localState = { transactions: [] };

document.addEventListener('DOMContentLoaded', async () => {
    if (document.getElementById('txDate')) {
        document.getElementById('txDate').valueAsDate = new Date();
    }
    
    // Sinkronisasi data awal
    await refreshAppData();
    
    // Jalankan kalender jika file calendar.js aktif
    if (typeof renderGeneralCalendar === "function") {
        renderGeneralCalendar(); 
    }
});

// ==========================================
// FUNGSI UTAMA DATA (Hybrid Cloud + Local)
// ==========================================
async function refreshAppData() {
    try {
        // 1. Coba ambil data terbaru dari GitHub dulu
        const data = await db.fetchData();
        localState = {
            transactions: data.transactions || []
        };
        // Cadangkan data GitHub ke LocalStorage browser
        localStorage.setItem('ryucash_local', JSON.stringify(localState));
    } catch (error) {
        // 2. Kalo offline/gagal konek, langsung ambil cadangan lokal
        console.log("Browser Offline: Memuat data dari LocalStorage 🗿");
        const localData = localStorage.getItem('ryucash_local');
        if (localData) {
            localState = JSON.parse(localData);
        }
    }
    calculateFinances();
    renderHistoryTable();
}

function calculateFinances() {
    let totalIncome = 0;
    let totalExpense = 0;
    let yearlyIncome = Array(12).fill(0);
    let yearlyExpense = Array(12).fill(0);

    const currentYearStr = new Date().getFullYear().toString();

    localState.transactions.forEach(tx => {
        const txDate = new Date(tx.date);
        const txMonth = txDate.getMonth();
        const txYear = txDate.getFullYear().toString();

        if (tx.type === 'income') {
            yearlyIncome[txMonth] += tx.amount;
            if(txYear === currentYearStr) totalIncome += tx.amount;
        } else {
            yearlyExpense[txMonth] += tx.amount;
            if(txYear === currentYearStr) totalExpense += tx.amount;
        }
    });

    const netBalance = totalIncome - totalExpense;

    if(document.getElementById('txtIncome')) {
        document.getElementById('txtIncome').innerText = `Rp ${totalIncome.toLocaleString('id-ID')}`;
    }
    if(document.getElementById('txtExpense')) {
        document.getElementById('txtExpense').innerText = `Rp ${totalExpense.toLocaleString('id-ID')}`;
    }
    
    const balanceEl = document.getElementById('txtBalance');
    if (balanceEl) {
        balanceEl.innerText = `Rp ${netBalance.toLocaleString('id-ID')}`;
        if (netBalance < 0) {
            balanceEl.className = "text-xl font-bold text-rose-500 mt-1";
            if(document.getElementById('balanceIcon')) {
                document.getElementById('balanceIcon').className = "bg-rose-500/10 p-3 rounded-xl text-rose-500";
            }
        } else {
            balanceEl.className = "text-xl font-bold text-emerald-400 mt-1";
            if(document.getElementById('balanceIcon')) {
                document.getElementById('balanceIcon').className = "bg-emerald-500/10 p-3 rounded-xl text-emerald-400";
            }
        }
    }

    if (typeof renderChart === "function") {
        renderChart(yearlyIncome, yearlyExpense);
    }
}

async function handleTransaction(e) {
    e.preventDefault();
    const type = document.getElementById('txType').value;
    const amount = parseInt(document.getElementById('txAmount').value);
    const description = document.getElementById('txDesc').value;
    const date = document.getElementById('txDate').value;

    const newTx = { id: Date.now(), type, amount, description, date };
    localState.transactions.push(newTx);

    // Amankan data ke penyimpanan lokal detik itu juga
    localStorage.setItem('ryucash_local', JSON.stringify(localState));

    // Update UI instan tanpa nunggu respon jaringan internet
    if(document.getElementById('txForm')) document.getElementById('txForm').reset();
    if(document.getElementById('txDate')) document.getElementById('txDate').valueAsDate = new Date();
    calculateFinances();
    renderHistoryTable();

    // Kirim ke cloud GitHub di background (jika ada internet)
    try {
        const success = await db.saveData(localState);
        if(!success) {
            console.log("Gagal sinkronisasi ke GitHub, data tetap aman di lokal.");
        }
    } catch (error) {
        console.log("Jaringan putus: Data disimpan lokal, akan di-sync saat online/refresh.");
    }
}

function renderHistoryTable() {
    const tbody = document.getElementById('txHistory');
    if(!tbody) return;
    
    tbody.innerHTML = '';
    const sorted = [...localState.transactions].sort((a,b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(tx => {
        tbody.innerHTML += `
            <tr class="border-b border-slate-700/40 hover:bg-slate-700/20 transition-all">
                <td class="p-3 text-slate-300 text-center">${tx.date}</td>
                <td class="p-3 font-medium">${tx.description}</td>
                <td class="p-3 text-[10px]"><span class="px-2 py-0.5 rounded-md font-semibold ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}">${tx.type.toUpperCase()}</span></td>
                <td class="p-3 text-right font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}">Rp ${tx.amount.toLocaleString('id-ID')}</td>
            </tr>
        `;
    });
}

// ==========================================
// NAVIGASI HALAMAN (TAB - Sinkron 3 Tab)
// ==========================================
function switchTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('nav.md\\:hidden button').forEach(btn => btn.classList.remove('nav-mobile-active'));

    if(tab === 'dashboard') {
        document.getElementById('tab-dashboard').classList.remove('hidden');
        if(document.getElementById('btn-dashboard')) document.getElementById('btn-dashboard').classList.add('active');
        if(document.getElementById('btn-dashboard-mobile')) document.getElementById('btn-dashboard-mobile').classList.add('nav-mobile-active');
    } else if(tab === 'calculator') {
        document.getElementById('tab-calculator').classList.remove('hidden');
        if(document.getElementById('btn-calculator')) document.getElementById('btn-calculator').classList.add('active');
        if(document.getElementById('btn-calculator-mobile')) document.getElementById('btn-calculator-mobile').classList.add('nav-mobile-active');
    } else if(tab === 'calendar') {
        document.getElementById('tab-calendar').classList.remove('hidden');
        if(document.getElementById('btn-calendar')) document.getElementById('btn-calendar').classList.add('active');
        if(document.getElementById('btn-calendar-mobile')) document.getElementById('btn-calendar-mobile').classList.add('nav-mobile-active');
        if (typeof renderGeneralCalendar === "function") renderGeneralCalendar(); 
    }
}

// ==========================================
// FITUR EXPORT EXCEL (.XLSX) - FIX BUG VARIABLE
// ==========================================
function exportToExcel() {
    if (!localState.transactions || localState.transactions.length === 0) {
        alert("Belum ada data transaksi yang bisa diexport mase! 🗿");
        return;
    }

    try {
        const sortedData = [...localState.transactions].sort((a,b) => new Date(b.date) - new Date(a.date));

        const excelData = sortedData.map((tx, index) => {
            return {
                "No": index + 1,
                "Tanggal": tx.date,
                "Keterangan": tx.description,
                "Jenis Transaksi": tx.type === 'income' ? 'Pemasukan (+)' : 'Pengeluaran (-)',
                "Nominal (Rp)": tx.amount 
            };
        });

        // Setup nama file
        const currentMonthName = new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' });
        const cleanFileName = `Laporan_Keuangan${currentMonthName.replace(/ /g, "_")}.xlsx`;

        // Jalankan library SheetJS
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");

        // Atur lebar kolom biar rapi otomatis
        worksheet['!cols'] = [
            { wch: 5 },   
            { wch: 15 },  
            { wch: 35 },  
            { wch: 20 },  
            { wch: 20 }   
        ];

        XLSX.writeFile(workbook, cleanFileName);
        console.log("Excel Sukses Di-download! 🚀");
    } catch (err) {
        console.error("Error Export Excel: ", err);
        alert("Gagal memproses file Excel mase! 🗿");
    }
}
