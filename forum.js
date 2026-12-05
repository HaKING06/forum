'use strict';

let installPrompt;
const patchDraftKey = 'haking:patch-report:36';

function formatPatchReport(form) {
    for (const input of form.querySelectorAll('input[required]')) {
        input.value = input.value.trim();
    }
    if (!form.reportValidity()) return '';

    const image = form.elements.image;
    const imageValue = image.value.trim();
    let imageUrl;
    if (imageValue) {
        try {
            imageUrl = new URL(imageValue);
        } catch {
            imageUrl = null;
        }
        if (!imageUrl || imageUrl.protocol !== 'https:' || imageUrl.username || imageUrl.password) {
            image.setCustomValidity('Geçerli bir HTTPS ekran görüntüsü bağlantısı gir.');
            image.reportValidity();
            return '';
        }
    }

    const data = new FormData(form);
    const value = (name) => data.get(name).trim();
    const fields = [
        ['Oyun', value('game')],
        ['Oyun sürümü', value('gameVersion')],
        ['Yama', value('patch')],
        ['Yama sürümü', value('patchVersion')],
        ['Platform', form.dataset.platform],
        ['Kopya türü', value('copyType')],
        ['Yapı numarası', value('build')],
        ['İşletim sistemi / Proton', value('system')],
        ['Kurulum', value('install')],
        ['Sonuç', value('result')],
        ['Kontrol edilen alanlar', data.getAll('checkedArea').join(', ')],
    ];
    const lines = ['**Türkçe yama uyumluluk raporu**', ''];
    for (const [label, text] of fields) {
        if (text) lines.push(`- **${label}:** ${text}`);
    }
    for (const [label, name] of [['Tekrar adımları', 'steps'], ['Hata mesajı', 'error']]) {
        const content = value(name);
        if (content) lines.push('', `**${label}**`, '', ...content.split('\n').map(line => '    ' + line));
    }
    if (imageUrl) lines.push('', `**Ekran görüntüsü:** <${imageUrl.href}>`);
    return lines.join('\n');
}

function bindPatchReport() {
    const form = document.querySelector('[data-patch-report][hidden]');
    if (!form) return;
    form.hidden = false;
    const status = form.querySelector('[data-report-status]');
    const fallback = form.querySelector('[data-report-fallback]');
    form.elements.image.addEventListener('input', (event) => event.target.setCustomValidity(''));
    const prepare = () => {
        fallback.hidden = true;
        status.textContent = '';
        return formatPatchReport(form);
    };
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const report = prepare();
        if (!report) return;
        try {
            sessionStorage.setItem(patchDraftKey, report);
        } catch {
            fallback.value = report;
            fallback.hidden = false;
            fallback.select();
            status.textContent = 'Taslak aktarılamadı. Metni kopyalayıp Uyumluluk Karnesi’nde kullanabilirsin.';
            return;
        }
        window.location.assign(form.dataset.replyUrl);
    });
    form.querySelector('[data-copy-report]').addEventListener('click', async () => {
        const report = prepare();
        if (!report) return;
        try {
            await navigator.clipboard.writeText(report);
            status.textContent = 'Rapor kopyalandı.';
        } catch {
            fallback.value = report;
            fallback.hidden = false;
            fallback.select();
            status.textContent = 'Raporu seçili alandan kopyalayabilirsin.';
        }
    });
}

function applyPatchReport() {
    if (!document.querySelector('[component="topic"][data-tid="36"]')) return;
    const reply = document.querySelector('[component="topic/quickreply/text"]');
    if (!reply || document.querySelector('[data-append-patch-report]')) return;
    let report;
    try {
        report = sessionStorage.getItem(patchDraftKey);
    } catch {
        return;
    }
    if (!report) return;

    const insert = () => {
        reply.value = reply.value.trim() ? reply.value.trimEnd() + '\n\n' + report : report;
        reply.dispatchEvent(new Event('keyup', { bubbles: true }));
        sessionStorage.removeItem(patchDraftKey);
        reply.focus();
    };
    if (!reply.value.trim()) {
        insert();
        return;
    }
    const append = document.createElement('button');
    append.type = 'button';
    append.className = 'btn btn-outline-primary mb-2';
    append.dataset.appendPatchReport = '';
    append.textContent = 'Uyumluluk raporunu mevcut taslağa ekle';
    reply.before(append);
    append.addEventListener('click', () => {
        insert();
        append.remove();
    }, { once: true });
}

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
});
document.addEventListener('DOMContentLoaded', () => {
    bindPatchReport();
    const toolsMenu = document.querySelector('.forum-tools');
    if (toolsMenu) {
        document.addEventListener('click', (event) => {
            if (toolsMenu.open && !toolsMenu.contains(event.target)) toolsMenu.open = false;
        });
        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !toolsMenu.open || event.defaultPrevented) return;
            toolsMenu.open = false;
            if (toolsMenu.contains(document.activeElement)) toolsMenu.querySelector('summary').focus();
        });
        window.addEventListener('action:ajaxify.start', () => { toolsMenu.open = false; });
    }
    window.app?.require('hooks').then((hooks) => {
        if (!hooks) return;
        hooks.on('action:ajaxify.end', () => {
            bindPatchReport();
            applyPatchReport();
        });
        if (window.ajaxify?.isCold() === false) applyPatchReport();
        $(window).on('action:composer.loaded', (_, { postContainer, composerData }) => {
            if (composerData.tid || composerData.pid || postContainer.find('.forum-choice').length) return;
            const label = $('<label class="forum-choice"><input type="checkbox" checked> HaKING AI bu konuyu araştırıp kaynaklı bir yanıt yazabilir.</label>');
            postContainer.find('textarea.write').first().before(label);
            if (window.ajaxify?.data?.forumDownloads) {
                label.after($('<label class="forum-download-input">Kilitli indirme bağlantısı (isteğe bağlı)<input class="form-control" type="url" name="forumDownload" placeholder="https://…"></label>'));
            }
        });
        hooks.on('filter:composer.submit', (payload) => {
            if (payload.action === 'topics.post') {
                payload.composerData.forumDownload = payload.composerEl.find('[name=forumDownload]').val() || '';
                payload.composerData.allowAI = payload.composerEl.find('.forum-choice input').is(':checked');
            }
            return payload;
        });
    });
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const theme = document.getElementById('forum-theme');
    const applyTheme = () => {
        const preference = theme.value;
        document.documentElement.dataset.bsTheme = preference === 'system' ? (scheme.matches ? 'dark' : 'light') : preference;
    };
    if (theme) {
        theme.value = localStorage.getItem('haking-theme') || 'system';
        applyTheme();
        scheme.addEventListener('change', applyTheme);
        theme.addEventListener('change', () => {
            localStorage.setItem('haking-theme', theme.value);
            applyTheme();
        });
    }

    const install = document.querySelector('[data-forum-install]');
    if (install) {
        const help = document.getElementById('forum-install-help');
        install.addEventListener('click', async () => {
            if (installPrompt) {
                const prompt = installPrompt;
                installPrompt = undefined;
                await prompt.prompt();
                return;
            }
            help.hidden = !help.hidden;
            install.setAttribute('aria-expanded', String(!help.hidden));
        });
    }
    if (!localStorage.getItem('forum-cookie-notice')) {
        const panel = document.createElement('aside');
        panel.className = 'forum-cookie';
        panel.setAttribute('aria-label', 'Çerez tercihleri');
        panel.innerHTML = '<p>Oturum açmak ve hesabını korumak için gerekli çerezleri kullanıyoruz.</p><button class="btn btn-primary">Tamam</button>';
        panel.querySelector('button').onclick = () => {
            localStorage.setItem('forum-cookie-notice', '1');
            panel.remove();
        };
        document.body.append(panel);
    }
});
