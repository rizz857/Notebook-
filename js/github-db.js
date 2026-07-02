class GitHubDB {
    constructor() {
        // TARUH API KEY & DATA REPO LU LANGSUNG DI SINI :v
        this.token = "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"; // <--- Ganti dengan Personal Access Token GitHub kamu
        this.repo = "rizz857/note";             // <--- Ganti dengan username/nama-repo kamu
        this.filename = 'db.json';
    }

    async getHeaders() {
        return {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
        };
    }

    async fetchData() {
        const url = `https://api.github.com/repos/${this.repo}/contents/${this.filename}`;
        try {
            const res = await fetch(url, { headers: await this.getHeaders() });
            if (res.status === 404) {
                return { transactions: [] };
            }
            const json = await res.json();
            const content = atob(json.content); 
            localStorage.setItem('gh_sha', json.sha); 
            return JSON.parse(content);
        } catch (err) {
            console.error("Gagal mengambil data dari GitHub:", err);
            return { transactions: [] };
        }
    }

    async saveData(data) {
        const url = `https://api.github.com/repos/${this.repo}/contents/${this.filename}`;
        const sha = localStorage.getItem('gh_sha');
        const body = {
            message: "Update catatan keuangan oleh Ryu Finance App",
            content: btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2)))), 
        };
        if (sha) body.sha = sha;

        try {
            const res = await fetch(url, {
                method: 'PUT',
                headers: await this.getHeaders(),
                body: JSON.stringify(body)
            });
            const resJson = await res.json();
            if (resJson.content) {
                localStorage.setItem('gh_sha', resJson.content.sha); 
                return true;
            }
        } catch (e) {
            console.error("Gagal Menyimpan:", e);
        }
        return false;
    }
}

const db = new GitHubDB();
