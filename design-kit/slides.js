(() => {
    const slides = Array.from(document.querySelectorAll('.ai-slide'));
    const controls = document.querySelector('.ai-deck-controls');
    const status = controls.querySelector('output');
    const previous = controls.querySelector('[data-step="-1"]');
    const next = controls.querySelector('[data-step="1"]');
    let current = -1;

    function show(index, moveFocus) {
        if (index === current) return;
        current = index;
        slides.forEach((slide, i) => {
            slide.hidden = i !== current;
        });
        status.value = current + 1 + ' / ' + slides.length;
        previous.disabled = current === 0;
        next.disabled = current === slides.length - 1;
        if (moveFocus) {
            slides[current].focus({ preventScroll: true });
            window.scrollTo(0, 0);
        }
    }

    function fromHash() {
        const match = /^#([1-9]\d*)$/.exec(location.hash);
        const index = match ? Number(match[1]) - 1 : 0;
        return index < slides.length ? index : 0;
    }

    function navigate(index) {
        if (index < 0 || index >= slides.length || index === current) return;
        history.pushState(null, '', '#' + (index + 1));
        show(index, true);
    }

    previous.addEventListener('click', () => navigate(current - 1));
    next.addEventListener('click', () => navigate(current + 1));
    window.addEventListener('popstate', () => show(fromHash(), true));
    window.addEventListener('hashchange', () => show(fromHash(), true));
    document.addEventListener('keydown', (event) => {
        if (
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.target.closest('input, textarea, select, [contenteditable]')
        )
            return;
        const targets = {
            ArrowLeft: current - 1,
            PageUp: current - 1,
            ArrowRight: current + 1,
            PageDown: current + 1,
            Home: 0,
            End: slides.length - 1,
        };
        if (!Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        navigate(targets[event.key]);
    });

    show(fromHash(), false);
    controls.hidden = slides.length < 2;
})();
