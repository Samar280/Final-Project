
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header-sec');
    const navLinks = document.querySelectorAll('.header-sec nav a');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduceMotion ? 'auto' : 'smooth';

    // ارتفاع الهيدر فقط إذا كان ثابتاً فوق الصفحة
    function headerOffset() {
        if (!header) return 0;
        const position = getComputedStyle(header).position;
        return position === 'fixed' || position === 'sticky' ? header.offsetHeight : 0;
    }

    /* 1) التمرير السلس للروابط الداخلية */
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            const id = link.getAttribute('href').slice(1);
            const target = id ? document.getElementById(id) : null;

            // رابط "#" لا يذهب لأعلى الصفحة إلا من القائمة
            if (!target && !link.closest('nav')) return;

            const top = target
                ? target.getBoundingClientRect().top + window.scrollY - headerOffset()
                : 0;
            window.scrollTo({ top, behavior });
        });
    });

    /* 2) زر الصعود للأعلى */
    const topButton = document.createElement('button');
    topButton.type = 'button';
    topButton.className = 'top-btn';
    topButton.textContent = '↑';
    topButton.setAttribute('aria-label', 'العودة للأعلى');
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior }));
    document.body.appendChild(topButton);

    /* 3) تمييز رابط القسم الحالي في القائمة */
    const sections = document.querySelectorAll('section[id], footer[id]');

    function setActiveLink(id) {
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            const isActive = id ? href === '#' + id : href === '#';
            link.parentElement.classList.toggle('active', isActive);
        });
    }

    function onScroll() {
        topButton.classList.toggle('show', window.scrollY > 400);

        // فقط في الصفحة التي فيها هذه الأقسام
        if (!sections.length) return;

        let current = '';
        sections.forEach(section => {
            if (section.getBoundingClientRect().top <= headerOffset() + 150) {
                current = section.id;
            }
        });

        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
        if (atBottom) current = sections[sections.length - 1].id;

        setActiveLink(current);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* 6) قائمة الموبايل */
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.header-sec nav');

    if (menuToggle && mainNav) {
        const setMenu = isOpen => {
            mainNav.classList.toggle('open', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.textContent = isOpen ? '✕' : '☰';
        };

        menuToggle.addEventListener('click', () => setMenu(!mainNav.classList.contains('open')));
        mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    }

    /* 7) التحقق من نموذج إنشاء الحساب */
    const signupForm = document.getElementById('signup-form');

    if (signupForm) {
        const message = signupForm.querySelector('.form-msg');
        const showMessage = (text, type) => {
            message.textContent = text;
            message.className = 'form-msg ' + type;
        };

        signupForm.addEventListener('submit', event => {
            event.preventDefault();
            const password = signupForm.elements.password.value;
            const confirmation = signupForm.elements.confirmpassword.value;

            if (password.length < 6) {
                showMessage('كلمة المرور يجب ألا تقل عن 6 أحرف', 'error');
            } else if (password !== confirmation) {
                showMessage('كلمتا المرور غير متطابقتين', 'error');
            } else {
                showMessage('تم إنشاء الحساب بنجاح! سيتم تحويلك إلى صفحة تسجيل الدخول...', 'success');
                signupForm.reset();
                setTimeout(() => { window.location.href = 'login.html'; }, 2000);
            }
        });
    }

    // المتصفحات القديمة أو من يفضّل تقليل الحركة: نكتفي بما سبق
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    /* 4) عدّاد الإحصائيات */
    function animateCounter(element) {
        const original = element.textContent.trim();
        const target = parseInt(original, 10);
        if (Number.isNaN(target)) return;

        const suffix = original.replace(String(target), '');
        const duration = 2000;
        let start = null;

        function step(time) {
            if (start === null) start = time;
            const progress = Math.min((time - start) / duration, 1);
            element.textContent = Math.floor(progress * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.6 });

    document.querySelectorAll('.goal .text-sec-boxes h2')
        .forEach(number => counterObserver.observe(number));

    /* 5) ظهور البطاقات تدريجياً عند الوصول إليها */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.animate(
                [
                    { opacity: 0, transform: 'translateY(30px)' },
                    { opacity: 1, transform: 'translateY(0)' }
                ],
                { duration: 700, easing: 'ease-out' }
            );
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.service-sec .box, .News .box, .parentss .box, .contact-5 > div')
        .forEach(box => revealObserver.observe(box));
});