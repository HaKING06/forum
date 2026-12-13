'use strict';

const witcherNewsTranslations = {
    en: [
        'The Witcher 4: Geralt returns in the trailer, and Lady Gaga plays Aurelia',
        'CD PROJEKT RED premiered World on the Brink, a cinematic trailer for The Witcher 4, at The Game Awards 2026. The trailer centers on Ciri and shows Geralt returning to offer her guidance.\n\nLady Gaga plays Aurelia. Matthew Lewis and Travis Fimmel also joined the cast. The Witcher 4 won Most Anticipated Game at the ceremony.\n\nHow would you like Geralt to fit into Ciri’s story? Should he offer advice from time to time, or would you like to see the two take on a contract together?',
    ],
    pl: [
        'Wiedźmin 4: Geralt wraca w zwiastunie, a Lady Gaga gra Aurelię',
        'CD PROJEKT RED pokazało na gali The Game Awards 2026 filmowy zwiastun Wiedźmina 4 zatytułowany Świat na krawędzi. Materiał skupia się na Ciri. Pojawia się w nim również Geralt, który służy jej radą.\n\nLady Gaga wciela się w Aurelię. Do obsady dołączyli też Matthew Lewis i Travis Fimmel. Wiedźmin 4 zdobył na gali nagrodę dla najbardziej oczekiwanej gry.\n\nJaką rolę powinien odegrać Geralt w historii Ciri? Wolicie, żeby od czasu do czasu służył jej radą, czy chcielibyście, żeby wspólnie podjęli się zlecenia?',
    ],
};

async function bindNewsTranslation() {
    const topic = document.querySelector('[component="topic"][data-cid="1"], [component="topic"][data-cid="5"]');
    const post = topic?.querySelector('[component="post"][data-index="0"]:not(.deleted) [component="post/content"]');
    const title = document.querySelector('[component="topic/title"]');
    const published = topic?.dataset.tid === '121' ? witcherNewsTranslations : null;
    if (!post || !title || post.previousElementSibling?.matches('[data-news-translation]') || (!published && !window.Translator)) return;

    const browserLanguage = navigator.language.toLowerCase().split('-')[0];
    const languages = new Set(window.Translator ? ['en', 'pl', 'de', 'fr', 'es', 'ar', browserLanguage] : Object.keys(published));
    languages.delete('tr');
    const controls = document.createElement('section');
    controls.dataset.newsTranslation = '';
    controls.className = 'border rounded p-3 mb-3 text-break';
    controls.innerHTML = '<label class="d-block mb-2">Haber dili / Article language<select class="form-select"><option value="tr">Türkçe</option></select></label><button class="btn btn-sm btn-outline-primary" type="button" hidden>Çevir / Translate</button><p class="small text-body-secondary mb-0" role="status"></p><div hidden></div>';
    const select = controls.querySelector('select');
    const button = controls.querySelector('button');
    const status = controls.querySelector('[role="status"]');
    const output = controls.lastElementChild;
    const heading = document.createElement('h2');
    heading.className = 'fs-5 mt-3';
    const body = document.createElement('div');
    body.style.whiteSpace = 'pre-wrap';
    output.append(heading, body);

    for (const language of languages) {
        const names = new Intl.DisplayNames([language], { type: 'language' });
        select.add(new Option(names.of(language), language));
    }
    post.before(controls);
    let savedLanguage;
    try { savedLanguage = localStorage.getItem('haking-news-language'); } catch {}
    const defaultLanguage = languages.has(browserLanguage) ? browserLanguage : 'tr';
    select.value = languages.has(savedLanguage) || savedLanguage === 'tr' ? savedLanguage : defaultLanguage;
    let revision = 0;

    function showTranslation(targetLanguage, translatedTitle, translatedBody, label) {
        heading.textContent = translatedTitle;
        body.textContent = translatedBody;
        output.lang = targetLanguage;
        output.dir = 'auto';
        output.hidden = false;
        status.textContent = label;
    }

    async function translate() {
        const current = ++revision;
        const targetLanguage = select.value;
        const options = { sourceLanguage: 'tr', targetLanguage };
        button.hidden = true;
        status.textContent = 'Çevriliyor… / Translating…';
        let translator;
        try {
            translator = await window.Translator.create({
                ...options,
                monitor(monitor) {
                    monitor.addEventListener('downloadprogress', ({ loaded }) => {
                        if (revision === current) status.textContent = 'Dil paketi / Language pack · ' + Math.round(loaded * 100) + '%';
                    });
                },
            });
            if (!controls.isConnected || revision !== current) return;
            const translatedTitle = await translator.translate(title.textContent.trim());
            const translatedBody = await translator.translate(post.innerText.trim());
            if (!controls.isConnected || revision !== current) return;
            showTranslation(targetLanguage, translatedTitle, translatedBody, 'Otomatik çeviri / Machine translation');
        } catch {
            if (revision !== current) return;
            status.textContent = 'Çeviri açılamadı. / Translation unavailable.';
            button.hidden = false;
        } finally {
            translator?.destroy();
        }
    }

    async function updateLanguage() {
        const current = ++revision;
        output.hidden = true;
        button.hidden = true;
        status.textContent = '';
        const targetLanguage = select.value;
        if (!targetLanguage || targetLanguage === 'tr') return;
        const translation = published && Object.hasOwn(published, targetLanguage) && published[targetLanguage];
        if (translation) {
            showTranslation(targetLanguage, ...translation, 'Yayımlanmış çeviri / Published translation');
            return;
        }
        try {
            const availability = await window.Translator.availability({ sourceLanguage: 'tr', targetLanguage });
            if (!controls.isConnected || revision !== current) return;
            if (availability === 'available') {
                await translate();
            } else if (availability === 'downloadable' || availability === 'downloading') {
                button.hidden = false;
                status.textContent = 'İlk kullanımda dil paketi gerekir. / Download the language pack to begin.';
            } else {
                status.textContent = 'Bu dil cihazda desteklenmiyor. / This language is unavailable on this device.';
            }
        } catch {
            if (revision === current) status.textContent = 'Çeviri açılamadı. / Translation unavailable.';
        }
    }

    select.addEventListener('change', () => {
        try { localStorage.setItem('haking-news-language', select.value); } catch {}
        updateLanguage();
    });
    button.addEventListener('click', translate);
    await updateLanguage();
}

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
    bindNewsTranslation();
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
            bindNewsTranslation();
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
