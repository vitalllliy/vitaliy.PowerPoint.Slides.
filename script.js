/* =========================================================
   Портфолио дизайнера презентаций — скрипт
   Разделы:
   1. Шапка и мобильное меню
   2. Появление блоков и счётчики
   3. Фильтр работ
   4. Галерея слайдов
   5. Аккордеон «Частые вопросы»
   6. Две формы заявок с отправкой на почту
   7. Кнопка наверх, волна по кнопкам, год в подвале
   ========================================================= */

"use strict";

/* Сколько картинок на каждую работу */
const IMAGES_PER_WORK = 5;

/* Куда уходят заявки: почта указана прямо в ссылке */
const MAIL_ENDPOINT = "https://formsubmit.co/ajax/vitalik.sleta@bk.ru";

/* Ключ для сохранения заявок в браузере */
const STORAGE_KEY = "portfolio_requests";

/* Пример телефона для подсказки */
const PHONE_EXAMPLE = "+7 (978) 053-78-95";


/* =========================================================
   1. ШАПКА И МОБИЛЬНОЕ МЕНЮ
   ========================================================= */

const header = document.getElementById("header");
const navToggle = document.getElementById("navToggle");
const navLinks = document.querySelectorAll(".nav__link");
const sections = document.querySelectorAll("section[id]");
const toTop = document.getElementById("toTop");

// Тень у шапки при прокрутке, подсветка активного пункта меню
function handleScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 20);

    // Активный пункт — тот раздел, который сейчас на экране
    let currentId = "";

    sections.forEach(function (section) {
        if (window.scrollY >= section.offsetTop - 140) {
            currentId = section.id;
        }
    });

    navLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
    });

    // Кнопка «наверх»
    toTop.classList.toggle("is-visible", window.scrollY > 500);
}

// После клика по пункту меню закрываем мобильное меню
navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navToggle.checked = false;
    });
});


/* =========================================================
   2. ПОЯВЛЕНИЕ БЛОКОВ И СЧЁТЧИКИ
   ========================================================= */

// IntersectionObserver следит, когда блок попал в поле зрения
const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
            return;
        }

        // Небольшая задержка создаёт эффект каскада
        const index = Array.prototype.indexOf.call(
            entry.target.parentElement.children,
            entry.target
        );

        entry.target.style.transitionDelay = Math.min(index, 5) * 90 + "ms";
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(function (item) {
    revealObserver.observe(item);
});

// Анимация цифр в первом экране
function animateCounter(element) {
    const target = Number(element.dataset.count);
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);

        // Плавное замедление в конце
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(target * eased);

        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            element.textContent = target;
        }
    }

    requestAnimationFrame(tick);
}

const statsObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
            return;
        }

        animateCounter(entry.target);
        statsObserver.unobserve(entry.target);
    });
}, { threshold: 0.5 });

document.querySelectorAll("[data-count]").forEach(function (element) {
    statsObserver.observe(element);
});


/* =========================================================
   3. ФИЛЬТР РАБОТ
   ========================================================= */

const filterButtons = document.querySelectorAll(".filter__btn");
const workCards = document.querySelectorAll(".work-card");
const worksEmpty = document.getElementById("worksEmpty");

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const filter = button.dataset.filter;

        // Активная кнопка — только одна
        filterButtons.forEach(function (item) {
            item.classList.toggle("is-active", item === button);
        });

        let visibleCount = 0;

        workCards.forEach(function (card) {
            const matches = filter === "all" || card.dataset.category === filter;

            // Скрываем и показываем карточки через класс
            card.classList.toggle("is-hidden", !matches);

            if (matches) {
                visibleCount++;
            }
        });

        worksEmpty.hidden = visibleCount > 0;
    });
});


/* =========================================================
   4. ГАЛЕРЕЯ СЛАЙДОВ
   Делегирование: обработчик один на всю сетку работ
   ========================================================= */

const gallery = document.getElementById("gallery");
const galleryImage = document.getElementById("galleryImage");
const galleryCaption = document.getElementById("galleryCaption");
const galleryCounter = document.getElementById("galleryCounter");
const galleryClose = document.getElementById("galleryClose");
const galleryPrev = document.getElementById("galleryPrev");
const galleryNext = document.getElementById("galleryNext");

let galleryImages = [];   // пути картинок открытой работы
let galleryIndex = 0;     // номер текущего слайда
let galleryTitle = "";    // название работы — попадает в подпись

// Собираем путь картинки: images/work-9.3.jpg
function buildImagePath(workNumber, imageNumber) {
    return "images/work-" + workNumber + "." + imageNumber + ".jpg";
}

// Строим миниатюры для каждой карточки
workCards.forEach(function (card) {
    const workNumber = card.dataset.work;
    const thumbsBox = card.querySelector(".work-card__thumbs");

    for (let i = 1; i <= IMAGES_PER_WORK; i++) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.index = String(i - 1);

        const img = document.createElement("img");
        img.src = buildImagePath(workNumber, i);
        img.alt = "Слайд " + i + " работы " + workNumber;
        img.loading = "lazy";

        button.appendChild(img);
        thumbsBox.appendChild(button);
    }
});

// Открытие галереи
document.getElementById("worksGrid").addEventListener("click", function (event) {
    const card = event.target.closest(".work-card");
    if (!card) {
        return;
    }

    const workNumber = card.dataset.work;
    const cover = card.querySelector(".work-card__cover");
    const thumb = event.target.closest(".work-card__thumbs button");

    // Клик был не по обложке и не по миниатюре — ничего не делаем
    const isCoverClick = cover && cover.contains(event.target);
    if (!thumb && !isCoverClick) {
        return;
    }

    // Собираем список картинок этой работы
    galleryImages = [];
    for (let i = 1; i <= IMAGES_PER_WORK; i++) {
        galleryImages.push(buildImagePath(workNumber, i));
    }

    galleryTitle = card.querySelector("h3").textContent;
    galleryIndex = thumb ? Number(thumb.dataset.index) : 0;

    openGallery();
});

function openGallery() {
    showGallerySlide();
    gallery.classList.add("is-open");
    gallery.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";   // страница не прокручивается под окном
}

function closeGallery() {
    gallery.classList.remove("is-open");
    gallery.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function showGallerySlide() {
    galleryImage.src = galleryImages[galleryIndex];
    galleryImage.alt = galleryTitle + " — слайд " + (galleryIndex + 1);
    galleryCaption.textContent = galleryTitle;
    galleryCounter.textContent = (galleryIndex + 1) + " / " + galleryImages.length;
}

function showNextSlide(step) {
    // Переход по кругу
    galleryIndex = (galleryIndex + step + galleryImages.length) % galleryImages.length;
    showGallerySlide();
}

galleryClose.addEventListener("click", closeGallery);
galleryPrev.addEventListener("click", function () { showNextSlide(-1); });
galleryNext.addEventListener("click", function () { showNextSlide(1); });

// Клик по тёмному фону закрывает окно, клик по картинке — нет
gallery.addEventListener("click", function (event) {
    if (event.target === gallery) {
        closeGallery();
    }
});

// Управление с клавиатуры
document.addEventListener("keydown", function (event) {
    if (!gallery.classList.contains("is-open")) {
        return;
    }

    if (event.key === "Escape") {
        closeGallery();
    } else if (event.key === "ArrowLeft") {
        showNextSlide(-1);
    } else if (event.key === "ArrowRight") {
        showNextSlide(1);
    }
});


/* =========================================================
   5. АККОРДЕОН «ЧАСТЫЕ ВОПРОСЫ»
   ========================================================= */

const faqItems = document.querySelectorAll(".faq__item");

faqItems.forEach(function (item) {
    const question = item.querySelector(".faq__question");

    question.addEventListener("click", function () {
        const isOpen = item.classList.contains("is-open");

        // Открытым остаётся только один пункт
        faqItems.forEach(function (other) {
            other.classList.remove("is-open");
        });

        if (!isOpen) {
            item.classList.add("is-open");
        }
    });
});


/* =========================================================
   6. ДВЕ ФОРМЫ ЗАЯВОК: заказ презентации и запись на курс
   Проверка полей общая — правила заданы в HTML через data-rule
   ========================================================= */

/* ---------- Работа с телефоном ---------- */

// Оставляем только цифры, приводим к виду 7XXXXXXXXXX
function getPhoneDigits(value) {
    let digits = value.replace(/\D/g, "");

    if (digits.startsWith("8")) {
        digits = "7" + digits.slice(1);
    }
    if (!digits.startsWith("7")) {
        digits = "7" + digits;
    }

    return digits.slice(0, 11);
}

// Красивая маска: +7 (978) 053-78-95
function formatPhone(digits) {
    let result = "+7";

    if (digits.length > 1) result += " (" + digits.slice(1, 4);
    if (digits.length >= 5) result += ") " + digits.slice(4, 7);
    if (digits.length >= 8) result += "-" + digits.slice(7, 9);
    if (digits.length >= 10) result += "-" + digits.slice(9, 11);

    return result;
}

/* ---------- Проверка одного поля ---------- */

// Возвращает текст ошибки или пустую строку, если всё верно
function getFieldError(input) {
    const rule = input.dataset.rule;
    const value = input.value.trim();

    if (rule === "name" || rule === "surname") {
        if (value === "") {
            return input.dataset.empty || "Заполните поле";
        }
        if (!/^[А-Яа-яЁёA-Za-z\s-]{2,}$/.test(value)) {
            return "Только буквы, не меньше двух";
        }
        return "";
    }

    if (rule === "phone") {
        if (value.replace(/\D/g, "") === "") {
            return "Введите номер телефона";
        }
        if (getPhoneDigits(value).length !== 11) {
            return "Нужны все 11 цифр, например " + PHONE_EXAMPLE;
        }
        return "";
    }

    if (rule === "email") {
        if (value === "") {
            return input.dataset.empty || "Введите почту";
        }
        if (!/^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/.test(value)) {
            return "Проверьте адрес: например you@example.com";
        }
        return "";
    }

    if (rule === "select") {
        if (value === "") {
            return input.dataset.empty || "Выберите вариант";
        }
        return "";
    }

    if (rule === "message") {
        if (value === "") {
            return input.dataset.empty || "Заполните поле";
        }
        if (value.length < 10) {
            return input.dataset.short || "Хотя бы 10 символов";
        }
        return "";
    }

    return "";
}

// Красим поле и выводим подсказку под ним
function applyFieldState(input, showSuccess) {
    const field = input.closest(".form__field");
    const errorBox = field.querySelector(".form__error");
    const error = getFieldError(input);

    if (error) {
        field.classList.add("is-error");
        field.classList.remove("is-valid");
        errorBox.textContent = error;
        return false;
    }

    field.classList.remove("is-error");
    field.classList.toggle("is-valid", Boolean(showSuccess));
    errorBox.textContent = showSuccess ? "Хорошо" : "";
    return true;
}

/* ---------- Подключение проверок к каждой форме ---------- */

const appForms = document.querySelectorAll(".js-form");

appForms.forEach(function (form) {
    const fields = form.querySelectorAll("[data-rule]");

    fields.forEach(function (field) {
        // Маска телефона прямо во время ввода
        if (field.dataset.rule === "phone") {
            field.addEventListener("input", function () {
                const digits = getPhoneDigits(field.value);
                field.value = digits.length > 1 ? formatPhone(digits) : "";
                applyFieldState(field, false);
            });
        } else {
            field.addEventListener("input", function () {
                applyFieldState(field, false);
            });
        }

        // Проверка при уходе с поля
        field.addEventListener("blur", function () {
            if (field.value.trim() !== "") {
                applyFieldState(field, true);
            }
        });

        // Для списков — проверка сразу после выбора
        field.addEventListener("change", function () {
            applyFieldState(field, true);
        });
    });

    form.addEventListener("submit", function (event) {
        // Страница не перезагружается
        event.preventDefault();

        // Проверяем все поля формы и запоминаем результат
        let allValid = true;

        fields.forEach(function (field) {
            const isFieldValid = applyFieldState(field, field.value.trim() !== "");
            if (!isFieldValid) {
                allValid = false;
            }
        });

        if (!allValid) {
            const firstError = form.querySelector(".form__field.is-error input, .form__field.is-error select, .form__field.is-error textarea");
            if (firstError) {
                firstError.focus();
            }
            return;
        }

        sendRequest(form);
    });
});

/* ---------- Отправка заявки на почту ---------- */

function sendRequest(form) {
    const button = form.querySelector("[data-submit]");
    const progressBox = form.querySelector("[data-progress]");
    const progressFill = form.querySelector("[data-progress-fill]");
    const progressText = form.querySelector("[data-progress-text]");
    const successBox = form.querySelector("[data-success]");

    // Собираем данные формы в объект
    const request = {
        type: form.dataset.type,
        sentAt: new Date().toISOString()
    };

    form.querySelectorAll("[data-rule]").forEach(function (field) {
        request[field.name] = field.value.trim();
    });

    // Показываем полосу прогресса и блокируем кнопку
    button.disabled = true;
    successBox.hidden = true;
    progressBox.hidden = false;
    progressFill.style.width = "0%";
    progressText.textContent = "Отправляем заявку…";

    let progress = 0;

    const timer = setInterval(function () {
        progress = Math.min(progress + 8, 80);
        progressFill.style.width = progress + "%";
    }, 100);

    // Служебные поля FormSubmit: тема письма, таблица в письме,
    // отключение капчи и адрес для ответа
    const payload = Object.assign({}, request, {
        _subject: "Заявка с сайта: " + request.type,
        _template: "table",
        _captcha: "false",
        _replyto: request.email || ""
    });

    fetch(MAIL_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(function (response) {
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        return response.json();
    })
    .then(function () {
        finish(true);
    })
    .catch(function (error) {
        // Сеть недоступна или сайт открыт как файл — письмо не ушло
        console.warn("Письмо не отправлено:", error.message);
        finish(false);
    });

    function finish(isSent) {
        clearInterval(timer);
        progressFill.style.width = "100%";

        // Заявку в любом случае кладём в localStorage
        saveRequest(request);

        setTimeout(function () {
            progressBox.hidden = true;
            button.disabled = false;

            if (isSent) {
                successBox.textContent =
                    "Заявка отправлена на vitalik.sleta@bk.ru. Спасибо! Отвечу на указанную почту или по телефону.";
                successBox.classList.remove("is-error");
            } else {
                successBox.textContent =
                    "Автоматически отправить не получилось. Напишите, пожалуйста, на vitalik.sleta@bk.ru или по телефону — данные сохранены.";
                successBox.classList.add("is-error");
            }

            successBox.hidden = false;

            // Очищаем форму и её оформление
            form.reset();
            form.querySelectorAll(".form__field").forEach(function (field) {
                field.classList.remove("is-error", "is-valid");
            });
            form.querySelectorAll(".form__error").forEach(function (box) {
                box.textContent = "";
            });

            console.log(isSent ? "Заявка отправлена:" : "Заявка сохранена локально:", request);
        }, 350);
    }
}

// Заявки складываем в localStorage — ничего не теряется
function saveRequest(request) {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];

        list.unshift(request);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (error) {
        // Приватный режим или отключённое хранилище — форма всё равно работает
        console.warn("Не удалось сохранить заявку:", error.message);
    }
}


/* =========================================================
   7. МЕЛОЧИ: кнопка наверх, волна по кнопкам, год в подвале
   ========================================================= */

toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Эффект волны в точке нажатия
document.querySelectorAll(".btn").forEach(function (button) {
    button.addEventListener("click", function (event) {
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);

        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = size + "px";
        ripple.style.left = (event.clientX - rect.left - size / 2) + "px";
        ripple.style.top = (event.clientY - rect.top - size / 2) + "px";

        button.appendChild(ripple);
        setTimeout(function () {
            ripple.remove();
        }, 600);
    });
});

// Текущий год в подвале
document.getElementById("year").textContent = new Date().getFullYear();

// Один обработчик прокрутки на всё
window.addEventListener("scroll", handleScroll);
handleScroll();

console.log("Портфолио загружено. Работ: " + workCards.length);
