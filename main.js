/* ==========================================================================
   PharmSci Online — Interactive Script Engine
   Clean, robust, accessible JavaScript for scholarly publishing
   Includes: Persistent Reading Library, Citation Switcher & Exporter,
   Discipline Filtering, Live Search, APC Estimator, & Reading Progress
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Sticky Navigation Scroll Styling ---
    const globalNav = document.getElementById('global-nav');
    if (globalNav) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                globalNav.classList.add('scrolled');
            } else {
                globalNav.classList.remove('scrolled');
            }
        }, { passive: true });
    }

    // --- 2. Article Reading Progress Bar ---
    const progressBar = document.getElementById('reading-progress-bar');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            if (docHeight > 0) {
                const scrolledPercent = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
                progressBar.style.width = scrolledPercent + '%';
            }
        }, { passive: true });
    }

    // --- 3. Persistent Reading Library / Citation Drawer ---
    const modalOverlay = document.getElementById('modal-overlay');
    const bagDrawer = document.getElementById('bag-drawer');
    const bagOpenBtn = document.getElementById('bag-open-btn');
    const bagCloseBtn = document.getElementById('bag-close-btn');
    const bagCountBadge = document.getElementById('bag-count-badge');
    const bagItemsList = document.getElementById('bag-items-list');
    const bagSubtotalDisplay = document.getElementById('bag-subtotal-display');
    const exportCitationsBtn = document.getElementById('export-citations-btn');

    // Default library collection
    let savedPapers = [
        {
            id: 'paper-1042',
            title: 'Targeted mRNA Delivery in Metastatic Carcinoma',
            doi: '10.1016/j.pharmsci.2026.1042',
            discipline: 'Nanomedicine',
            year: 2026,
            authors: 'Vance E, Sterling M, et al.'
        }
    ];

    // Load from localStorage if present
    try {
        const stored = localStorage.getItem('pharmsci_saved_papers');
        if (stored) {
            savedPapers = JSON.parse(stored);
        }
    } catch (e) {
        console.warn('localStorage not available:', e);
    }

    function renderLibrary() {
        if (!bagItemsList) return;
        bagItemsList.innerHTML = '';

        if (savedPapers.length === 0) {
            bagItemsList.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: var(--color-text-tertiary);">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 12px; opacity: 0.6;"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                    <p style="font-weight: 600; color: var(--color-primary); margin-bottom: 4px;">Your Reading Library is Empty</p>
                    <p style="font-size: 0.8125rem;">Save peer-reviewed articles to compile reading lists or batch-export citation metadata.</p>
                </div>
            `;
        } else {
            savedPapers.forEach(paper => {
                const itemEl = document.createElement('div');
                itemEl.className = 'bag-item-card';
                itemEl.setAttribute('data-paper-id', paper.id);
                itemEl.innerHTML = `
                    <div class="bag-item-details">
                        <div class="bag-item-title">${paper.title}</div>
                        <div class="bag-item-price tabular-nums">DOI: ${paper.doi}</div>
                        <span class="badge badge-oa" style="margin-top: 6px;">Gold OA • Full Text PDF</span>
                        <br>
                        <button type="button" class="bag-item-remove" data-paper-id="${paper.id}">Remove from Library</button>
                    </div>
                `;
                bagItemsList.appendChild(itemEl);
            });
        }

        if (bagCountBadge) {
            bagCountBadge.textContent = savedPapers.length;
        }
        if (bagSubtotalDisplay) {
            bagSubtotalDisplay.textContent = `${savedPapers.length} ${savedPapers.length === 1 ? 'Paper' : 'Papers'}`;
        }

        try {
            localStorage.setItem('pharmsci_saved_papers', JSON.stringify(savedPapers));
        } catch (e) {}
    }

    function openBag() {
        if (modalOverlay) modalOverlay.classList.add('open');
        if (bagDrawer) bagDrawer.classList.add('open');
    }

    function closeBag() {
        if (modalOverlay) modalOverlay.classList.remove('open');
        if (bagDrawer) bagDrawer.classList.remove('open');
    }

    if (bagOpenBtn) bagOpenBtn.addEventListener('click', openBag);
    if (bagCloseBtn) bagCloseBtn.addEventListener('click', closeBag);

    // Save Paper Button Handlers
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.save-paper-btn');
        if (!btn) return;

        const paperId = btn.getAttribute('data-paper-id') || 'paper-' + Date.now();
        const paperTitle = btn.getAttribute('data-paper-title') || 'Peer-Reviewed Research Paper';
        const paperDoi = btn.getAttribute('data-paper-doi') || '10.1016/j.pharmsci.2026.0101';

        const exists = savedPapers.some(p => p.id === paperId);
        if (!exists) {
            savedPapers.push({
                id: paperId,
                title: paperTitle,
                doi: paperDoi,
                discipline: 'General',
                year: 2026
            });
            renderLibrary();
        }

        // Visual confirmation
        const originalText = btn.innerHTML;
        btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="display:inline-block; vertical-align:middle; margin-right:4px;"><polyline points="20 6 9 17 4 12"/></svg> Saved!`;
        btn.classList.add('btn-primary');
        setTimeout(() => {
            btn.innerHTML = originalText;
            openBag();
        }, 600);
    });

    // Remove Paper from Library
    if (bagItemsList) {
        bagItemsList.addEventListener('click', (e) => {
            if (e.target.classList.contains('bag-item-remove')) {
                const paperId = e.target.getAttribute('data-paper-id');
                savedPapers = savedPapers.filter(p => p.id !== paperId);
                renderLibrary();
            }
        });
    }

    // Export Citations (.RIS / BibTeX Download)
    if (exportCitationsBtn) {
        exportCitationsBtn.addEventListener('click', () => {
            if (savedPapers.length === 0) {
                alert('Your reading library is empty. Please add articles before exporting.');
                return;
            }

            let risContent = '';
            savedPapers.forEach(p => {
                risContent += `TY  - JOUR\nTI  - ${p.title}\nJO  - PharmSci Online\nVL  - 16\nIS  - 3\nPY  - 2026\nDO  - ${p.doi}\nSN  - 2167-910X\nER  - \n\n`;
            });

            const blob = new Blob([risContent], { type: 'application/x-research-info-systems' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pharmsci_citations_export.ris';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    // Initial library render
    renderLibrary();

    // --- 4. Interactive Discipline Filtering on index.html ---
    const disciplineBtns = document.querySelectorAll('.discipline-pill-btn');
    const filterNavLinks = document.querySelectorAll('.filter-nav-link');
    const researchCards = document.querySelectorAll('#research-cards-container .research-card');

    function applyCategoryFilter(cat) {
        // Update pill active state
        disciplineBtns.forEach(btn => {
            if (btn.getAttribute('data-category') === cat) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Filter cards
        researchCards.forEach(card => {
            const cardCat = card.getAttribute('data-category');
            if (cat === 'all' || cardCat === cat) {
                card.style.display = 'flex';
                card.style.opacity = '1';
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
            }
        });
    }

    disciplineBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = btn.getAttribute('data-category');
            applyCategoryFilter(cat);
        });
    });

    filterNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const cat = link.getAttribute('data-filter');
            if (cat) {
                applyCategoryFilter(cat);
                const repo = document.getElementById('research-repository');
                if (repo) {
                    repo.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // --- 5. Interactive Citation Switcher & Clipboard Copy ---
    // A. Card-level citation switcher preview
    document.querySelectorAll('.citation-swatches').forEach(swatchGroup => {
        swatchGroup.addEventListener('click', (e) => {
            const btn = e.target.closest('.citation-btn');
            if (!btn) return;
            swatchGroup.querySelectorAll('.citation-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // B. Article page interactive citation tabs
    const citationTabBtns = document.querySelectorAll('.citation-tab-btn');
    const citationDisplayBox = document.getElementById('citation-display-box');
    const copyCitationBtn = document.getElementById('copy-citation-btn');

    const citationFormats = {
        apa: 'Vance, E., Sterling, M., Jenkins, S., & Wei, L. (2026). Targeted dual kinase inhibition in metastatic non-small-cell lung cancer: Clinical efficacy, CNS penetration, and resistance profile. PharmSci Online, 16(3), 107182. https://doi.org/10.1016/j.pharmsci.2026.0718',
        vancouver: 'Vance E, Sterling M, Jenkins S, Wei L. Targeted dual kinase inhibition in metastatic non-small-cell lung cancer: Clinical efficacy, CNS penetration, and resistance profile. PharmSci Online. 2026;16(3):107182. doi:10.1016/j.pharmsci.2026.0718',
        harvard: 'Vance, E., Sterling, M., Jenkins, S. and Wei, L., 2026. Targeted dual kinase inhibition in metastatic non-small-cell lung cancer: Clinical efficacy, CNS penetration, and resistance profile. PharmSci Online, 16(3), p.107182.',
        bibtex: '@article{vance2026targeted,\n  title={Targeted dual kinase inhibition in metastatic non-small-cell lung cancer: Clinical efficacy, CNS penetration, and resistance profile},\n  author={Vance, Elena and Sterling, Marcus and Jenkins, Sarah and Wei, Li},\n  journal={PharmSci Online},\n  volume={16},\n  number={3},\n  pages={107182},\n  year={2026},\n  publisher={PharmSci Online Publishing Group},\n  doi={10.1016/j.pharmsci.2026.0718}\n}'
    };

    if (citationTabBtns.length > 0 && citationDisplayBox) {
        citationTabBtns.forEach(tab => {
            tab.addEventListener('click', () => {
                citationTabBtns.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const fmt = tab.getAttribute('data-format');
                if (citationFormats[fmt]) {
                    citationDisplayBox.textContent = citationFormats[fmt];
                }
            });
        });
    }

    if (copyCitationBtn && citationDisplayBox) {
        copyCitationBtn.addEventListener('click', () => {
            const textToCopy = citationDisplayBox.textContent.trim();
            navigator.clipboard.writeText(textToCopy).then(() => {
                const originalText = copyCitationBtn.innerHTML;
                copyCitationBtn.innerHTML = '<span>Copied to Clipboard!</span>';
                copyCitationBtn.classList.add('badge-oa');
                setTimeout(() => {
                    copyCitationBtn.innerHTML = originalText;
                    copyCitationBtn.classList.remove('badge-oa');
                }, 1500);
            }).catch(err => {
                alert('Citation copied: ' + textToCopy);
            });
        });
    }

    // --- 6. Interactive Author APC & Turnaround Estimator ---
    const manuscriptTypeSelect = document.getElementById('manuscript-type-select');
    const waiverTierSelect = document.getElementById('waiver-tier-select');
    const estimateResultText = document.getElementById('estimate-result-text');

    function calculateEstimate() {
        if (!manuscriptTypeSelect || !waiverTierSelect || !estimateResultText) return;

        const selectedTypeOption = manuscriptTypeSelect.options[manuscriptTypeSelect.selectedIndex];
        const selectedWaiverOption = waiverTierSelect.options[waiverTierSelect.selectedIndex];

        const days = selectedTypeOption.getAttribute('data-days') || '21';
        const cost = selectedWaiverOption.getAttribute('data-cost') || '0';

        const formattedCost = parseFloat(cost) === 0 ? '$0.00 (100% Waived)' : `$${parseFloat(cost).toFixed(2)}`;
        estimateResultText.textContent = `${days} Days • ${formattedCost}`;
    }

    if (manuscriptTypeSelect && waiverTierSelect) {
        manuscriptTypeSelect.addEventListener('change', calculateEstimate);
        waiverTierSelect.addEventListener('change', calculateEstimate);
        calculateEstimate();
    }

    // --- 7. Quick Search Modal with Live Filtering ---
    const searchModal = document.getElementById('search-modal');
    const searchOpenBtn = document.getElementById('search-open-btn');
    const searchCloseBtn = document.getElementById('search-close-btn');
    const siteSearchInput = document.getElementById('site-search-input');
    const searchResultsBox = document.getElementById('search-results-box');
    const quickTags = document.querySelectorAll('.quick-tag');

    // Search Database
    const searchableArticles = [
        {
            title: 'Targeted mRNA Delivery in Metastatic Carcinoma',
            doi: '10.1016/j.pharmsci.2026.1042',
            discipline: 'Nanomedicine',
            link: 'article.html',
            snippet: 'Ionizable lipid nanoparticles (LNP) for selective pulmonary tumor delivery.'
        },
        {
            title: 'AI Generative Diffusion in Protein-Ligand Docking',
            doi: '10.1016/j.pharmsci.2026.0914',
            discipline: 'Medicinal Chemistry',
            link: 'index.html#research-repository',
            snippet: 'Sub-angstrom ligand pose prediction across 2.4 million compound library.'
        },
        {
            title: 'Thermo-Responsive Polymer Hydrogels for Sustained Delivery',
            doi: '10.1016/j.pharmsci.2026.0892',
            discipline: 'Pharmaceutics',
            link: 'index.html#research-repository',
            snippet: 'Biodegradable in-situ polymer matrix maintaining localized therapeutic levels.'
        },
        {
            title: 'Dual Kinase Inhibition in Metastatic NSCLC: Phase II',
            doi: '10.1016/j.pharmsci.2026.0718',
            discipline: 'Pharmacology',
            link: 'article.html',
            snippet: 'Clinical efficacy, high blood-brain barrier penetration, and resistance profile.'
        },
        {
            title: 'Green Extraction of Antioxidant Flavonoids',
            doi: '10.1016/j.pharmsci.2026.0544',
            discipline: 'Phytochemistry',
            link: 'index.html#research-repository',
            snippet: 'Supercritical fluid extraction delivering 94.6% polyphenolic purity.'
        },
        {
            title: 'Author Fee Waiver Policy & Guidelines',
            doi: 'N/A',
            discipline: 'Author Hub',
            link: 'authors.html#waiver-policy',
            snippet: '100% APC waivers for consortium universities and developing nations.'
        }
    ];

    function openSearch() {
        if (searchModal) {
            searchModal.classList.add('open');
            if (modalOverlay) modalOverlay.classList.add('open');
            if (siteSearchInput) {
                setTimeout(() => siteSearchInput.focus(), 100);
            }
        }
    }

    function closeSearch() {
        if (searchModal) {
            searchModal.classList.remove('open');
            if (modalOverlay) modalOverlay.classList.remove('open');
        }
    }

    if (searchOpenBtn) searchOpenBtn.addEventListener('click', openSearch);
    if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearch);

    function performSearch(query) {
        if (!searchResultsBox) return;
        const q = query.trim().toLowerCase();
        if (q.length === 0) {
            searchResultsBox.innerHTML = '';
            return;
        }

        const matches = searchableArticles.filter(item => 
            item.title.toLowerCase().includes(q) ||
            item.discipline.toLowerCase().includes(q) ||
            item.doi.toLowerCase().includes(q) ||
            item.snippet.toLowerCase().includes(q)
        );

        if (matches.length === 0) {
            searchResultsBox.innerHTML = `
                <div style="padding: 16px; color: var(--color-text-tertiary); font-size: 0.875rem;">
                    No publications matching "<strong>${query}</strong>" were found. Try searching by keywords like <em>mRNA</em>, <em>kinase</em>, or <em>hydrogel</em>.
                </div>
            `;
        } else {
            let html = '';
            matches.forEach(item => {
                html += `
                    <div style="padding: 12px 14px; border-bottom: 1px solid var(--color-border-light); background: var(--color-surface-card); margin-bottom: 8px; border-radius: 6px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
                            <a href="${item.link}" style="font-family: var(--font-ui); font-size: 0.9375rem; font-weight: 600; color: var(--color-primary); text-decoration: none;">
                                ${item.title}
                            </a>
                            <span class="badge badge-peer" style="font-size: 0.6875rem;">${item.discipline}</span>
                        </div>
                        <p style="font-size: 0.8125rem; color: var(--color-text-secondary); margin-top: 4px; margin-bottom: 4px;">${item.snippet}</p>
                        <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-tertiary);">DOI: ${item.doi}</span>
                    </div>
                `;
            });
            searchResultsBox.innerHTML = html;
        }
    }

    if (siteSearchInput) {
        siteSearchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });
    }

    quickTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const query = tag.getAttribute('data-query');
            if (siteSearchInput) {
                siteSearchInput.value = query;
                performSearch(query);
            }
        });
    });

    // --- 8. Submission Modal on authors.html ---
    const submissionModalOverlay = document.getElementById('submission-modal-overlay');
    const submissionModal = document.getElementById('submission-modal');
    const openSubmitModalBtn = document.getElementById('open-submit-modal-btn');
    const boardSubmitCtaBtn = document.getElementById('board-submit-cta-btn');
    const submitModalCloseBtn = document.getElementById('submit-modal-close-btn');
    const manuscriptForm = document.getElementById('manuscript-submission-form');
    const fakeFileUploadBox = document.getElementById('fake-file-upload-box');
    const uploadStatusLabel = document.getElementById('upload-status-label');
    const submissionFeedback = document.getElementById('submission-feedback');

    function openSubmissionModal() {
        if (submissionModalOverlay) submissionModalOverlay.classList.add('open');
        if (submissionModal) submissionModal.classList.add('open');
    }

    function closeSubmissionModal() {
        if (submissionModalOverlay) submissionModalOverlay.classList.remove('open');
        if (submissionModal) submissionModal.classList.remove('open');
    }

    if (openSubmitModalBtn) openSubmitModalBtn.addEventListener('click', openSubmissionModal);
    if (boardSubmitCtaBtn) boardSubmitCtaBtn.addEventListener('click', openSubmissionModal);
    if (submitModalCloseBtn) submitModalCloseBtn.addEventListener('click', closeSubmissionModal);
    if (submissionModalOverlay) submissionModalOverlay.addEventListener('click', closeSubmissionModal);

    if (fakeFileUploadBox && uploadStatusLabel) {
        fakeFileUploadBox.addEventListener('click', () => {
            uploadStatusLabel.innerHTML = `<span style="color: var(--color-accent-emerald); font-weight: 600;">✓ Manuscript_Draft_v1.docx (1.8 MB attached)</span>`;
            fakeFileUploadBox.style.borderColor = 'var(--color-accent-emerald)';
        });
    }

    if (manuscriptForm && submissionFeedback) {
        manuscriptForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const authorName = document.getElementById('sub-author-name').value;
            const trackingId = 'PS-2026-' + Math.floor(1000 + Math.random() * 9000);

            submissionFeedback.style.display = 'block';
            submissionFeedback.style.background = 'var(--color-accent-emerald-soft)';
            submissionFeedback.style.color = 'var(--color-accent-emerald)';
            submissionFeedback.style.border = '1px solid rgba(21, 128, 61, 0.2)';
            submissionFeedback.innerHTML = `
                <strong>Manuscript Received!</strong><br>
                Thank you, ${authorName}. Your submission has been registered with tracking ID: <strong>${trackingId}</strong>. A confirmation email with peer-review tracking credentials has been sent to your institutional address.
            `;

            manuscriptForm.reset();
            if (uploadStatusLabel) uploadStatusLabel.textContent = 'Accepts PDF, DOCX, LaTeX ZIP (up to 50MB)';
            if (fakeFileUploadBox) fakeFileUploadBox.style.borderColor = 'var(--color-border-medium)';
        });
    }

    // --- 9. Modal Overlay Click-to-Close ---
    if (modalOverlay) {
        modalOverlay.addEventListener('click', () => {
            closeBag();
            closeSearch();
        });
    }

    // Keyboard Accessibility (Esc key closes any modal)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeBag();
            closeSearch();
            closeSubmissionModal();
        }
    });

    // PDF Download Simulation
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            alert('Downloading: Vance_et_al_2026_Targeted_Dual_Kinase_Inhibition.pdf (Full Text with Supplementary Figures)');
        });
    }
});
