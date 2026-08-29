document.addEventListener('DOMContentLoaded', () => {

    /* ── DOM refs ── */
    const form          = document.getElementById('add-job-form');
    const tbody         = document.getElementById('jobs-tbody');
    const emptyState    = document.getElementById('empty-state');
    const table         = document.getElementById('jobs-table');
    const statsBar      = document.getElementById('stats-bar');
    const appCountLabel = document.getElementById('app-count-label');

    // Welcome banner
    const welcomeBanner  = document.getElementById('welcome-banner');
    const dismissBtn     = document.getElementById('dismiss-welcome');
    const gotItBtn       = document.getElementById('got-it-btn');

    // Toggle form
    const toggleFormBtn  = document.getElementById('toggle-form-btn');
    const toggleLabel    = document.getElementById('toggle-form-label');
    const formBody       = document.getElementById('job-form-body');
    const chevron        = toggleFormBtn.querySelector('.chevron');

    /* ── Data ── */
    let jobs = JSON.parse(localStorage.getItem('scoutify_jobs')) || [];

    /* ── Welcome banner logic ── */
    const WELCOME_KEY = 'scoutify_welcomed';
    if (!localStorage.getItem(WELCOME_KEY)) {
        welcomeBanner.classList.remove('hidden');
    }

    function dismissWelcome() {
        welcomeBanner.classList.add('hidden');
        localStorage.setItem(WELCOME_KEY, '1');
    }
    dismissBtn.addEventListener('click', dismissWelcome);
    gotItBtn.addEventListener('click', dismissWelcome);

    /* ── Toggle form ── */
    toggleFormBtn.addEventListener('click', () => {
        const collapsed = formBody.classList.toggle('collapsed');
        toggleLabel.textContent = collapsed ? 'Show form' : 'Hide form';
        chevron.classList.toggle('rotated', collapsed);
        toggleFormBtn.setAttribute('aria-expanded', !collapsed);
    });

    /* ── Seed lists ── */
    const SEED_COMPANIES = [
        'Accenture', 'Adobe', 'Amazon', 'Apple', 'Atlassian', 'Barclays',
        'BBC', 'Bloomberg', 'BMW', 'Capgemini', 'Cisco', 'Citibank',
        'Cognizant', 'Datadog', 'Deloitte', 'Deutsche Bank', 'EY',
        'Facebook', 'Goldman Sachs', 'Google', 'HSBC', 'IBM', 'Infosys',
        'Intel', 'JP Morgan', 'KPMG', 'LinkedIn', 'Lloyds Bank', 'McKinsey',
        'Meta', 'Microsoft', 'Morgan Stanley', 'Netflix', 'NHS', 'NVIDIA',
        'Oracle', 'PayPal', 'PwC', 'Salesforce', 'Samsung', 'SAP',
        'Shell', 'Shopify', 'Spotify', 'Stripe', 'Tesla', 'TikTok',
        'Tesco', 'Twitter/X', 'Uber', 'Unilever', 'VISA', 'VMware',
        'Vodafone', 'Volkswagen', 'Wipro', 'Zalando'
    ];

    const SEED_ROLES = [
        'Android Developer', 'Backend Developer', 'Business Analyst',
        'Cloud Engineer', 'Content Writer', 'Cybersecurity Analyst',
        'Data Analyst', 'Data Engineer', 'Data Scientist', 'Database Administrator',
        'DevOps Engineer', 'Digital Marketing Specialist', 'Embedded Systems Engineer',
        'Frontend Developer', 'Full Stack Developer', 'Game Developer',
        'Graphic Designer', 'iOS Developer', 'IT Support Specialist',
        'Machine Learning Engineer', 'Mobile Developer', 'Network Engineer',
        'Product Designer', 'Product Manager', 'Project Manager',
        'QA Engineer', 'React Developer', 'Scrum Master', 'Security Engineer',
        'Site Reliability Engineer', 'Software Engineer', 'Solutions Architect',
        'Systems Analyst', 'Technical Lead', 'Technical Writer',
        'UI/UX Designer', 'UX Researcher', 'Web Developer'
    ];

    /* ── Autocomplete ── */
    function setupAutocomplete(inputId, listId, getItems) {
        const input = document.getElementById(inputId);
        const list  = document.getElementById(listId);
        let activeIndex = -1;

        function getFiltered() {
            const q = input.value.trim().toLowerCase();
            const all = getItems();
            return q === '' ? all : all.filter(item => item.toLowerCase().includes(q));
        }

        function renderList(items) {
            list.innerHTML = '';
            activeIndex = -1;
            if (items.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'No matches found';
                li.className = 'no-results';
                list.appendChild(li);
            } else {
                items.forEach(item => {
                    const li = document.createElement('li');
                    li.textContent = item;
                    li.addEventListener('mousedown', e => {
                        e.preventDefault();
                        input.value = item;
                        closeList();
                    });
                    list.appendChild(li);
                });
            }
        }

        function openList()  { renderList(getFiltered()); list.classList.remove('hidden'); }
        function closeList() { list.classList.add('hidden'); activeIndex = -1; }

        input.addEventListener('focus', openList);
        input.addEventListener('click', openList);
        input.addEventListener('input', openList);

        input.addEventListener('keydown', e => {
            const items = list.querySelectorAll('li:not(.no-results)');
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                activeIndex = Math.min(activeIndex + 1, items.length - 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                activeIndex = Math.max(activeIndex - 1, 0);
            } else if (e.key === 'Enter' && activeIndex >= 0) {
                e.preventDefault();
                input.value = items[activeIndex].textContent;
                closeList();
                return;
            } else if (e.key === 'Escape') {
                closeList();
                return;
            }
            items.forEach((li, i) => li.classList.toggle('active', i === activeIndex));
            if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
        });

        input.addEventListener('blur', closeList);
    }

    function initAutocompletes() {
        setupAutocomplete('company', 'company-options', () => {
            const saved = jobs.map(j => j.company).filter(Boolean);
            return [...new Set([...saved, ...SEED_COMPANIES])].sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase())
            );
        });
        setupAutocomplete('role', 'role-options', () => {
            const saved = jobs.map(j => j.role).filter(Boolean);
            return [...new Set([...saved, ...SEED_ROLES])].sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase())
            );
        });
    }

    /* ── Persistence ── */
    function saveJobs() {
        localStorage.setItem('scoutify_jobs', JSON.stringify(jobs));
    }

    /* ── Form submission ── */
    document.getElementById('date').valueAsDate = new Date();

    form.addEventListener('submit', e => {
        e.preventDefault();

        const newJob = {
            id:      Date.now().toString(),
            company: document.getElementById('company').value.trim(),
            role:    document.getElementById('role').value.trim(),
            date:    document.getElementById('date').value,
            stage:   document.getElementById('stage').value,
            link:    document.getElementById('link').value.trim(),
            notes:   document.getElementById('notes').value.trim()
        };

        jobs.push(newJob);
        saveJobs();
        renderJobs();
        form.reset();
        document.getElementById('date').valueAsDate = new Date();
    });

    /* ── Table actions (event delegation) ── */
    tbody.addEventListener('click', e => {
        if (e.target.classList.contains('btn-danger')) {
            const id = e.target.getAttribute('data-id');
            deleteJob(id);
        }
    });

    tbody.addEventListener('change', e => {
        if (e.target.classList.contains('edit-stage-select')) {
            const id       = e.target.getAttribute('data-id');
            const newStage = e.target.value;
            updateJobStage(id, newStage);
        }
    });

    function deleteJob(id) {
        if (confirm('Remove this application? This cannot be undone.')) {
            jobs = jobs.filter(j => j.id !== id);
            saveJobs();
            renderJobs();
        }
    }

    function updateJobStage(id, newStage) {
        const job = jobs.find(j => j.id === id);
        if (job) {
            job.stage = newStage;
            saveJobs();
            renderJobs();
        }
    }

    /* ── Stats bar ── */
    function renderStats() {
        if (jobs.length === 0) {
            statsBar.classList.add('hidden');
            return;
        }
        statsBar.classList.remove('hidden');

        const counts = { Applied: 0, Interviewing: 0, Offer: 0, Rejected: 0 };
        jobs.forEach(j => { if (counts[j.stage] !== undefined) counts[j.stage]++; });

        document.getElementById('stat-total-num').textContent        = jobs.length;
        document.getElementById('stat-applied-num').textContent      = counts.Applied;
        document.getElementById('stat-interviewing-num').textContent = counts.Interviewing;
        document.getElementById('stat-offer-num').textContent        = counts.Offer;
        document.getElementById('stat-rejected-num').textContent     = counts.Rejected;
    }

    /* ── Main render ── */
    function renderJobs() {
        tbody.innerHTML = '';
        renderStats();

        if (jobs.length === 0) {
            emptyState.classList.remove('hidden');
            table.classList.add('hidden');
            appCountLabel.textContent = '';
            return;
        }

        emptyState.classList.add('hidden');
        table.classList.remove('hidden');
        appCountLabel.textContent = `${jobs.length} application${jobs.length !== 1 ? 's' : ''}`;

        const sorted = [...jobs].sort((a, b) => new Date(b.date) - new Date(a.date));

        sorted.forEach(job => {
            const tr = document.createElement('tr');
            tr.className = `row-${job.stage.replace(/\s+/g, '-')}`;

            const dateObj = new Date(job.date);
            const dateStr = isNaN(dateObj.getTime())
                ? job.date
                : dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

            const linkHtml = job.link
                ? `<a href="${job.link}" target="_blank" rel="noopener noreferrer" class="job-link">View ↗</a>`
                : `<span class="muted">—</span>`;

            const notesHtml = job.notes
                ? `<div class="job-notes" title="${escapeHtml(job.notes)}">${escapeHtml(job.notes)}</div>`
                : `<span class="muted">—</span>`;

            tr.innerHTML = `
                <td><span class="job-company">${escapeHtml(job.company)}</span></td>
                <td><span class="job-role">${escapeHtml(job.role)}</span></td>
                <td>${dateStr}</td>
                <td><span class="stage-badge stage-${escapeHtml(job.stage)}">${escapeHtml(job.stage)}</span></td>
                <td>${linkHtml}</td>
                <td>${notesHtml}</td>
                <td>
                    <select class="edit-stage-select" data-id="${job.id}" aria-label="Update stage for ${escapeHtml(job.company)}">
                        <option value="Applied"      ${job.stage === 'Applied'      ? 'selected' : ''}>Applied</option>
                        <option value="Interviewing" ${job.stage === 'Interviewing' ? 'selected' : ''}>Interviewing</option>
                        <option value="Offer"        ${job.stage === 'Offer'        ? 'selected' : ''}>Offer</option>
                        <option value="Rejected"     ${job.stage === 'Rejected'     ? 'selected' : ''}>Rejected</option>
                    </select>
                </td>
                <td class="actions-cell">
                    <button class="btn btn-danger" data-id="${job.id}" aria-label="Delete ${escapeHtml(job.company)}">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    /* ── XSS guard ── */
    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /* ── Boot ── */
    initAutocompletes();
    renderJobs();
});
