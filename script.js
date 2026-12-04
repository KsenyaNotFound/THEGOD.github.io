// МОДАЛЬНЫЕ ОКНА
const modal = document.getElementById('modal');
const modalTitle = modal ? modal.querySelector('.modal-title') : null;
const modalBody = modal ? modal.querySelector('.modal-body') : null;
const modalClose = modal ? modal.querySelector('.modal-close') : null;
const modalBackdrop = modal ? modal.querySelector('.modal-backdrop') : null;
const cards = document.querySelectorAll('.card');

const MODAL_CONTENT = {
    devs: {
        title: 'Разработчики',
        body: `
            <p>Здесь будет текст о команде разработчиков. Пока что это пробный текст, чтобы посмотреть, как выглядит блок.</p>
            <img src="https://picsum.photos/600/300?random=1" alt="Пример картинки">
            <p>Мы — небольшая команда энтузиастов, которая создаёт Мир Грёз. Каждый вкладывает частичку себя в этот проект.</p>
            <p>Ещё один абзац пробного текста, чтобы посмотреть, как ведёт себя скролл внутри модального окна.</p>
        `
    },
    game: {
        title: 'Об игре',
        body: `
            <p>Это пробный текст об игре. Здесь будет информация о нашем проекте, какой у него жанр, сюжет и особенности.</p>
            <img src="https://picsum.photos/600/300?random=2" alt="Пример картинки">
            <p>Мир Грёз — это пространство, где реальность переплетается с фантазией. Каждый найдёт здесь свою историю.</p>
            <p>Ещё один абзац для проверки скролла.</p>
        `
    },
    specs: {
        title: 'Системные требования',
        body: `
            <p>Здесь будут системные требования. Пока что пробный текст.</p>
            <img src="https://picsum.photos/600/300?random=3" alt="Пример картинки">
            <p><strong>Минимальные:</strong> Windows 10, 8 ГБ ОЗУ, GTX 1050, 20 ГБ на диске.</p>
            <p><strong>Рекомендуемые:</strong> Windows 11, 16 ГБ ОЗУ, RTX 3060, 40 ГБ на диске.</p>
        `
    }
};

cards.forEach((card) => {
    card.addEventListener('click', () => {
        const target = card.getAttribute('data-target');
        const data = MODAL_CONTENT[target];
        if (!data || !modal) return;

        modalTitle.textContent = data.title;
        modalBody.innerHTML = data.body;

        modal.classList.add('open');
    });
});

function closeModal() {
    if (modal) modal.classList.remove('open');
}

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeModal();
    }
});
// Несколько колец от капли — только при клике, без искажения содержимого.
(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const drops = new Set();
    function clearDrops() {
        for (const drop of drops) drop.remove();
        drops.clear();
    }
    document.addEventListener('click', event => {
        if (motion.matches || event.detail === 0 || event.target.closest('.header, .footer, .modal-backdrop')) return;
        const surface = event.target.closest('.modal-content, .section');
        if (!surface) return;
        const rect = surface.getBoundingClientRect();
        const drop = document.createElement('span');
        drop.className = 'rain-drop';
        drop.setAttribute('aria-hidden', 'true');
        drop.style.setProperty('--drop-x', `${(event.clientX - rect.left) / rect.width * 100}%`);
        drop.style.setProperty('--drop-y', `${(event.clientY - rect.top) / rect.height * 100}%`);
        for (let i = 0; i < 3; i++) {
            const ring = document.createElement('span');
            ring.className = 'rain-ring';
            ring.style.setProperty('--ring-delay', `${i * 160}ms`);
            drop.append(ring);
        }
        // Ограничиваем число одновременно видимых капель при частых кликах.
        if (drops.size >= 6) {
            const oldest = drops.values().next().value;
            oldest.remove();
            drops.delete(oldest);
        }
        surface.append(drop);
        drops.add(drop);
        setTimeout(() => { drop.remove(); drops.delete(drop); }, 1800);
    });
    motion.addEventListener('change', clearDrops);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearDrops(); });
})();

// Галерея персонажей
(() => {
    const section = document.getElementById('characters');
    const toggle = section.querySelector('.characters-toggle');
    const title = section.querySelector('.characters-title');
    const intro = section.querySelector('.characters-intro');
    const gallery = document.getElementById('character-gallery');
    const characterCards = [...gallery.querySelectorAll('.character-card')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let selectedCard = null;

    toggle.addEventListener('click', async () => {
        if (toggle.getAttribute('aria-expanded') === 'true') return;
        toggle.setAttribute('aria-expanded', 'true');
        if (!motion.matches) {
            await intro.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 180, fill: 'forwards'
            }).finished;
        }
        const start = title.getBoundingClientRect();
        intro.hidden = true;
        section.classList.add('is-revealed');
        gallery.hidden = false;
        if (motion.matches) return;
        const end = title.getBoundingClientRect();
        title.animate([
            {
                transform: `translate(${start.right - end.right}px, ${start.top - end.top}px) scale(${start.width / end.width})`,
                transformOrigin: 'top right'
            },
            { transform: 'none', transformOrigin: 'top right' }
        ], { duration: 560, easing: 'cubic-bezier(.22, 1, .36, 1)' });
        gallery.animate([
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' }
        ], { delay: 560, duration: 440, fill: 'backwards', easing: 'ease-out' });
    });

    characterCards.forEach(card => {
        card.addEventListener('click', () => {
            const previousCard = selectedCard;
            selectedCard = selectedCard === card ? null : card;
            if (previousCard) {
                previousCard.setAttribute('aria-expanded', 'false');
                previousCard.querySelector('.character-details').hidden = true;
            }
            if (selectedCard) {
                selectedCard.setAttribute('aria-expanded', 'true');
                selectedCard.querySelector('.character-details').hidden = false;
            }
        });
    });
})();
