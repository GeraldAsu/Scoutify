document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('add-job-form');
    const tbody = document.getElementById('jobs-tbody');
    const emptyState = document.getElementById('empty-state');
    const table = document.getElementById('jobs-table');

    // Load jobs from localStorage
    let jobs = JSON.parse(localStorage.getItem('scoutify_jobs')) || [];

    // Initial Render
    renderJobs();

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const newJob = {
            id: Date.now().toString(),
            company: document.getElementById('company').value.trim(),
            role: document.getElementById('role').value.trim(),
            date: document.getElementById('date').value,
            stage: document.getElementById('stage').value,
            link: document.getElementById('link').value.trim(),
            notes: document.getElementById('notes').value.trim()
        };

        jobs.push(newJob);
        saveJobs();
        renderJobs();
        form.reset();
        
        // Reset date to today as a convenience
        document.getElementById('date').valueAsDate = new Date();
    });

    // Set default date in form
    document.getElementById('date').valueAsDate = new Date();

    // Event Delegation for Table Actions
    tbody.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-danger')) {
            const id = e.target.getAttribute('data-id');
            deleteJob(id);
        }
    });

    tbody.addEventListener('change', (e) => {
        if (e.target.classList.contains('edit-stage-select')) {
            const id = e.target.getAttribute('data-id');
            const newStage = e.target.value;
            updateJobStage(id, newStage);
        }
    });

    function saveJobs() {
        localStorage.setItem('scoutify_jobs', JSON.stringify(jobs));
    }

    function deleteJob(id) {
        if (confirm('Are you sure you want to delete this application?')) {
            jobs = jobs.filter(job => job.id !== id);
            saveJobs();
            renderJobs();
        }
    }

    function updateJobStage(id, newStage) {
        const job = jobs.find(j => j.id === id);
        if (job) {
            job.stage = newStage;
            saveJobs();
            renderJobs(); // Re-render to update badge colors
        }
    }

    function renderJobs() {
        // Clear current table rows
        tbody.innerHTML = '';

        if (jobs.length === 0) {
            emptyState.classList.remove('hidden');
            table.classList.add('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        table.classList.remove('hidden');

        // Sort by date (newest first)
        const sortedJobs = [...jobs].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedJobs.forEach(job => {
            const tr = document.createElement('tr');
            
            // Format date safely
            const dateObj = new Date(job.date);
            const dateStr = isNaN(dateObj.getTime()) ? job.date : dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

            const linkHtml = job.link 
                ? `<a href="${job.link}" target="_blank" rel="noopener noreferrer" class="job-link">View Job</a>`
                : `<span class="text-muted">-</span>`;
            
            const notesHtml = job.notes
                ? `<div class="job-notes" title="${escapeHtml(job.notes)}">${escapeHtml(job.notes)}</div>`
                : `<span class="text-muted">-</span>`;

            tr.innerHTML = `
                <td><strong>${escapeHtml(job.company)}</strong></td>
                <td>${escapeHtml(job.role)}</td>
                <td>${dateStr}</td>
                <td>
                    <span class="stage-badge stage-${job.stage.replace(/\s+/g, '-')}">${job.stage}</span>
                </td>
                <td>${linkHtml}</td>
                <td>${notesHtml}</td>
                <td class="actions-cell">
                    <select class="edit-stage-select" data-id="${job.id}">
                        <option value="Applied" ${job.stage === 'Applied' ? 'selected' : ''}>Applied</option>
                        <option value="Interviewing" ${job.stage === 'Interviewing' ? 'selected' : ''}>Interviewing</option>
                        <option value="Offer" ${job.stage === 'Offer' ? 'selected' : ''}>Offer</option>
                        <option value="Rejected" ${job.stage === 'Rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                    <button class="btn btn-danger" data-id="${job.id}">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Utility to prevent XSS
    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }
});
