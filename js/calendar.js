// ====== UTALITAS STATE KALENDER ======
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth(); // 0 = Januari, 11 = Desember
let nationalHolidays = {};

/**
 * 1. Mengambil data Hari Libur Nasional 
 * Menggabungkan API Publik dengan Backup Lokal 2026 agar 100% akurat & anti-delay
 */
async function fetchHolidays(year) {
    // Data Backup Mandiri khusus 2026 untuk mengantisipasi API error/lambat
    const backupHolidays2026 = {
        "2026-01-01": "Tahun Baru Masehi",
        "2026-01-16": "Isra Mi'raj Nabi Muhammad SAW",
        "2026-02-16": "Cuti Bersama Imlek",
        "2026-02-17": "Tahun Baru Imlek",
        "2026-03-18": "Cuti Bersama Nyepi",
        "2026-03-19": "Hari Suci Nyepi",
        "2026-03-20": "Cuti Bersama Idul Fitri",
        "2026-03-21": "Hari Raya Idul Fitri",
        "2026-03-22": "Hari Raya Idul Fitri",
        "2026-03-23": "Cuti Bersama Idul Fitri",
        "2026-03-24": "Cuti Bersama Idul Fitri",
        "2026-04-03": "Wafat Yesus Kristus",
        "2026-04-05": "Hari Paskah",
        "2026-05-01": "Hari Buruh Internasional",
        "2026-05-14": "Kenaikan Yesus Kristus",
        "2026-05-15": "Cuti Bersama Kenaikan Yesus Kristus",
        "2026-05-27": "Hari Raya Idul Adha",
        "2026-05-28": "Cuti Bersama Idul Adha",
        "2026-05-31": "Hari Raya Waisak",
        "2026-06-01": "Hari Lahir Pancasila",
        "2026-06-16": "Tahun Baru Islam",
        "2026-08-17": "Hari Kemerdekaan RI",
        "2026-08-25": "Maulid Nabi Muhammad SAW",
        "2026-12-24": "Cuti Bersama Natal",
        "2026-12-25": "Hari Raya Natal"
    };

    try {
        // Ambil data dari API publik resmi hari libur
        const res = await fetch(`https://api-hari-libur.vercel.app/api?year=${year}`);
        const json = await res.json();
        
        nationalHolidays = {};
        
        if (json && json.data && json.data.length > 0) {
            json.data.forEach(h => {
                nationalHolidays[h.date] = h.description;
            });
        } else {
            throw new Error("Respon data dari API kosong");
        }
    } catch (e) {
        console.warn("Sistem API eksternal down, mengaktifkan database backup lokal:", e.message);
        // Jika API bermasalah dan tahunnya 2026, suntik data dari backup lokal
        if (year === 2026) {
            nationalHolidays = backupHolidays2026;
        } else {
            nationalHolidays = {};
        }
    }
}

/**
 * 2. Fungsi Utama Render Kalender Dinding ke Layar
 */
async function renderGeneralCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthLabel = document.getElementById('calendarMonth');
    
    if (!grid || !monthLabel) return;
    grid.innerHTML = '';

    // Tampilkan Nama Bulan & Tahun di bagian header kalender
    const tempDate = new Date(currentYear, currentMonth, 1);
    monthLabel.innerText = tempDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' });

    // Hitung posisi hari pertama (0 = Minggu, 1 = Senin, dst) & total hari dalam bulan ini
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); 
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate(); 

    // Tarik data libur baru jika cache kosong atau ganti tahun
    if (Object.keys(nationalHolidays).length === 0 || !nationalHolidays[`${currentYear}-01-01`]) {
        await fetchHolidays(currentYear);
    }

    // A. Bikin Kotak Kosong (Agar penempatan tanggal pas sesuai harinya)
    // PERBAIKAN: Tinggi kotak kosong disamakan (h-[75px] md:h-[110px]) agar grid tidak timpang
    for (let i = 0; i < firstDayIndex; i++) {
        grid.innerHTML += `<div class="bg-slate-800/20 border border-slate-800/40 rounded-lg h-[75px] md:h-[110px]"></div>`;
    }

    // B. Bikin Kotak Angka Tanggal Berjalan
    for (let day = 1; day <= daysInMonth; day++) {
        const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayOfWeek = new Date(currentYear, currentMonth, day).getDay();
        
        // Cek apakah tanggal ini terdaftar sebagai hari libur nasional
        const holidayName = nationalHolidays[dateString];
        
        let textColor = "text-slate-200";
        let bgColor = "bg-slate-800";
        let borderColor = "border-slate-700/50";
        
        // Rule Tanggal Merah: Hari Minggu (index 0) ATAU ada libur nasional dari API/Backup
        if (dayOfWeek === 0 || holidayName) {
            textColor = "text-rose-500"; 
            bgColor = holidayName ? "bg-rose-950/20" : "bg-slate-800"; 
            borderColor = holidayName ? "border-rose-800/50" : "border-slate-700/50";
        }

        // Penanda Hari Ini (Real-time tracking calendar)
        const today = new Date();
        const isToday = (today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear);
        if (isToday) {
            borderColor = "border-amber-400 ring-1 ring-amber-400";
            bgColor = "bg-amber-900/20";
        }

        // PERBAIKAN TEKS: Menggunakan mt-auto (mendorong ke bawah), text kecil, dan line-clamp-2 (max 2 baris di HP)
        const holidayTextHTML = holidayName 
            ? `<div class="text-[7.5px] md:text-xs font-semibold text-rose-400 mt-auto pt-1 leading-tight text-center md:text-left line-clamp-2 md:line-clamp-none">${holidayName}</div>` 
            : '';

        // PERBAIKAN KOTAK: Tinggi dikunci h-[75px] di HP & h-[110px] di PC, serta overflow-hidden biar teks gak tumpah keluar
        grid.innerHTML += `
            <div title="${holidayName || 'Hari Kerja'}" class="${bgColor} ${borderColor} border p-1.5 md:p-3 rounded-lg h-[75px] md:h-[110px] flex flex-col overflow-hidden transition-all hover:bg-slate-700/40 cursor-default shadow-sm">
                <div class="text-right text-xs md:text-xl font-bold ${textColor}">${day}</div>
                ${holidayTextHTML}
            </div>
        `;
    }
}

/**
 * 3. Fungsi Navigasi Tombol Ganti Bulan (Prev / Next)
 */
async function changeMonth(direction) {
    currentMonth += direction;
    
    // Jika maju melewati Desember, ganti ke Januari tahun berikutnya
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
        await fetchHolidays(currentYear); 
    }
    // Jika mundur melewati Januari, ganti ke Desember tahun sebelumnya
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
        await fetchHolidays(currentYear);
    }
    
    // Gambar ulang kalendernya dengan data bulan baru
    renderGeneralCalendar();
}
