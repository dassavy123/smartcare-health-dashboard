"use strict";

(() => {
    const $ = (id) => document.getElementById(id);

    const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

    const rupees = (amount) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

    const weekday = (date) => date.toLocaleDateString("en-US", { weekday: "long" });

    const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;

    const MWF = ["Monday", "Wednesday", "Friday"];
    const TTS = ["Tuesday", "Thursday", "Saturday"];
    const MTF = ["Monday", "Tuesday", "Friday"];

    const WEEKDAYS = [
        { long: "Monday", short: "Mo" },
        { long: "Tuesday", short: "Tu" },
        { long: "Wednesday", short: "We" },
        { long: "Thursday", short: "Th" },
        { long: "Friday", short: "Fr" },
        { long: "Saturday", short: "Sa" },
        { long: "Sunday", short: "Su" },
    ];


    /* =========================================================
       DATA
    ========================================================= */

    const person = (name, specialization, rating, rate, img, availableDays, availableTimes) => ({
        name,
        specialization,
        location: "Kolkata",
        rating,
        rate,
        image: photo(img),
        availableDays,
        availableTimes,
    });

    const vehicle = (name, specialization, rating, img, eta, baseFare, perKm, features) => ({
        name,
        specialization,
        location: "Kolkata",
        rating,
        image: photo(img),
        eta,
        baseFare,
        perKm,
        features,
    });

    const roster = {
        doctor: [
            person("Dr. Ananya Sharma", "Cardiologist", 4.8, 900, "1559839734-2b71ea197ec2", MWF, ["10:00 AM", "1:00 PM", "4:00 PM"]),
            person("Dr. Rahul Sen", "Dermatologist", 4.6, 700, "1612349317150-e413f6a5b16d", TTS, ["11:00 AM", "2:00 PM", "5:00 PM"]),
            person("Dr. Priya Das", "Neurologist", 4.9, 1100, "1594824476967-48c8b964273f", MTF, ["9:00 AM", "1:00 PM", "6:00 PM"]),
            person("Dr. Sneha Sadhukhan", "Gynecologist", 4.8, 900, "1559839734-2b71ea197ec2", MWF, ["10:00 AM", "1:00 PM", "4:00 PM"]),
        ],

        nurse: [
            {
                ...person("RN. Dishani Malo", "Registered Nurse", 5.0, 1500, "1551601651-2a8555f1a136", MTF, ["9:00 AM", "1:00 PM", "6:00 PM"]),
                image: "https://images.pexels.com/photos/6129496/pexels-photo-6129496.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
            },
            {
                ...person("Nurse Anjali Roy", "Staff Nurse", 4.8, 400, "1584515933487-779824d29309", MTF, ["10:00 AM", "2:00 PM", "5:00 PM"]),
                image: "https://images.pexels.com/photos/6129196/pexels-photo-6129196.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
            },
            {
                ...person("Nurse Sneha Paul", "Critical Care Nurse", 4.9, 650, "1576091160399-112ba8d25d1d", TTS, ["9:00 AM", "12:00 PM", "4:00 PM"]),
                image: "https://images.pexels.com/photos/5430213/pexels-photo-5430213.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
            },
        ],

        ambulance: [
            vehicle("Basic Life Support Ambulance", "BLS · Oxygen & first aid", 4.7, "1625258111307-3e929842d9b5", "8-12 min", 500, 20, ["Oxygen support", "First-aid kit", "Trained EMT"]),
            vehicle("Advanced Life Support Ambulance", "ALS · Ventilator & paramedic", 4.8, "1599700403969-f77b3aa74837", "10-15 min", 900, 30, ["Ventilator", "Defibrillator", "Paramedic onboard"]),
            vehicle("ICU Cardiac Ambulance", "ICU · Critical care nurse", 4.9, "1690520760201-e0a37f372b67", "12-18 min", 1500, 45, ["ICU setup", "Cardiac monitor", "Critical care nurse"]),
        ],
    };


    /* =========================================================
       STATE
    ========================================================= */

    let bookings = [];

    try {
        const saved = JSON.parse(localStorage.getItem("bookings"));

        if (Array.isArray(saved)) {
            bookings = saved;
        }
    } catch (error) {
        bookings = [];
    }

    let active = null;


    /* =========================================================
       THEME — light | dark | night
    ========================================================= */

    const THEME_KEY = "smartcare_theme";
    const THEMES = ["light", "dark", "night"];

    const THEME_COLORS = {
        light: "#f6faf9",
        dark: "#10302e",
        night: "#06140f",
    };

    const prefersLight = () => Boolean(
        window.matchMedia
        && window.matchMedia("(prefers-color-scheme: light)").matches
    );

    const defaultTheme = () => (prefersLight() ? "light" : "dark");

    const currentTheme = () => {
        const applied = document.documentElement.dataset.theme;

        return THEMES.includes(applied) ? applied : defaultTheme();
    };

    function setTheme(value) {
        const theme = THEMES.includes(value) ? value : defaultTheme();

        document.documentElement.dataset.theme = theme;

        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
            /* Storage blocked — the theme still applies to this session. */
        }

        document.querySelectorAll("[data-theme-value]").forEach((button) => {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.themeValue === theme)
            );
        });

        const meta = document.querySelector('meta[name="theme-color"]');

        if (meta) {
            meta.setAttribute("content", THEME_COLORS[theme]);
        }
    }

    function initTheme() {
        setTheme(currentTheme());

        document.querySelectorAll("[data-theme-value]").forEach((button) => {
            button.addEventListener("click", () => setTheme(button.dataset.themeValue));
        });
    }


    /* =========================================================
       MARKUP: clinician panel
    ========================================================= */

    const portrait = (src, name) => `
        <img
            class="portrait"
            src="${esc(src)}"
            alt="${esc(name)}"
            width="64"
            height="64"
            loading="lazy"
            decoding="async"
            onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80';"
        >
    `;

    const weekStrip = (entry) => `
        <div class="week" aria-label="Available days">
            ${WEEKDAYS.map(({ long, short }) => {
                const on = entry.availableDays.includes(long);

                return `<span class="day${on ? " on" : ""}" title="${long}" aria-label="${long}${on ? " available" : " not available"}">${short}</span>`;
            }).join("")}
        </div>
    `;

    const clinicianCard = (entry, type) => {
        const availableToday = entry.availableDays.includes(weekday(new Date()));
        const feeLabel = type === "nurse" ? "Visit fee" : "Consultation fee";
        const action = type === "nurse" ? "Book Appointment" : "Book Appointment";

        return `
            <article class="panel">
                <div class="panel-id">
                    ${portrait(entry.image, entry.name)}
                    <div>
                        <h3>${esc(entry.name)}</h3>
                        <p class="role">${esc(entry.specialization)}</p>
                        <p class="loc"><i class="icon-map-pin"></i>${esc(entry.location)}</p>
                    </div>
                    <span class="rating tnum"><i class="icon-star"></i>${Number(entry.rating).toFixed(1)}</span>
                </div>

                ${weekStrip(entry)}

                <p class="today${availableToday ? " on" : ""}">
                    <span class="dotc"></span>
                    ${availableToday ? "Available today" : "Not available today"}
                </p>

                <div class="panel-foot">
                    <div>
                        <span class="fee-l">${feeLabel}</span>
                        <strong class="fee-v tnum">${rupees(entry.rate)}</strong>
                    </div>
                    <button type="button" class="btn-card" data-type="${type}" data-name="${esc(entry.name)}">${action}</button>
                </div>
            </article>
        `;
    };


    /* =========================================================
       MARKUP: ambulance record
    ========================================================= */

    const ambulanceCard = (entry) => `
        <article class="amb">
            <div class="amb-top">
                <span class="amb-ico"><i class="icon-ambulance"></i></span>
                <div>
                    <h4>${esc(entry.name)}</h4>
                    <p class="amb-type">${esc(entry.specialization)}</p>
                    <span class="amb-rating tnum"><i class="icon-star"></i>${Number(entry.rating).toFixed(1)}</span>
                </div>
            </div>

            <dl class="amb-fields">
                <div>
                    <dt>Sample ETA</dt>
                    <dd class="tnum">${esc(entry.eta)}</dd>
                </div>
                <div>
                    <dt>Base fare</dt>
                    <dd class="tnum">${rupees(entry.baseFare)}</dd>
                </div>
                <div>
                    <dt>Per km</dt>
                    <dd class="tnum">${rupees(entry.perKm)}</dd>
                </div>
            </dl>

            <ul class="features">
                ${entry.features.map((feature) => `<li>${esc(feature)}</li>`).join("")}
            </ul>

            <button type="button" class="btn-card" data-type="ambulance" data-name="${esc(entry.name)}">Try Demo</button>
        </article>
    `;


    /* =========================================================
       MARKUP: saved booking
    ========================================================= */

    const emptyState = (title, body, linkHref, linkText) => `
        <div class="empty">
            <h3>${esc(title)}</h3>
            <p>${esc(body)}</p>
            ${linkHref ? `<a class="btn-outline" href="${linkHref}">${esc(linkText)}</a>` : ""}
        </div>
    `;

    const bookingCard = (booking) => {
        const isAmbulance = booking.kind === "ambulance";

        const status = isAmbulance
            ? `<span class="status demo"><span class="dotc"></span>Demo</span>`
            : `<span class="status"><span class="dotc"></span>Confirmed</span>`;

        const headValue = isAmbulance ? esc(booking.eta) : esc(booking.date);
        const headMeta = isAmbulance ? "Sample ETA" : esc(booking.time);

        const title = isAmbulance ? esc(booking.ambulanceName) : esc(booking.name);

        const detail = isAmbulance
            ? `${esc(booking.pickupAddress)} · Patient ${esc(booking.patientName)}`
            : `${esc(booking.specialization)} · Patient ${esc(booking.patientName)}`;

        const amountLabel = isAmbulance ? "Estimated fare" : "Amount due";
        const amount = isAmbulance ? booking.fare : booking.fee;

        return `
            <article class="record">
                <div>
                    ${status}
                    <strong class="rec-date tnum">${headValue}</strong>
                    <span class="rec-time tnum">${headMeta}</span>
                </div>

                <div class="rec-who">
                    <h3>${title}</h3>
                    <p>${detail}</p>
                </div>

                <div>
                    <span class="amt-l">${amountLabel}</span>
                    <strong class="amt-v tnum">${rupees(amount)}</strong>
                    <span class="amt-m">${esc(booking.paymentMethod)}</span>
                </div>

                <button type="button" class="btn-quiet" data-cancel="${esc(booking.ref)}">Cancel</button>
            </article>
        `;
    };


    /* =========================================================
       RENDER
    ========================================================= */

    const render = (type, listId, query = "") => {
        const container = $(listId);

        if (!container) return;

        const needle = query.trim().toLowerCase();

        const found = roster[type].filter((entry) => (
            `${entry.name} ${entry.specialization} ${entry.location}`.toLowerCase().includes(needle)
        ));

        if (found.length === 0) {
            container.innerHTML = emptyState(
                `No ${type}s found`,
                "Try another name or specialization."
            );

            return;
        }

        container.innerHTML = found.map((entry) => clinicianCard(entry, type)).join("");
    };

    const renderAmbulances = () => {
        const container = $("ambulanceList");

        if (!container) return;

        container.innerHTML = roster.ambulance.map(ambulanceCard).join("");
    };

    const renderBookings = () => {
        const container = $("appointmentsList");

        if (!container) return;

        container.innerHTML = bookings.map(bookingCard).join("") ||
            emptyState("No appointments yet", "Your bookings will appear here.", "#doctors", "Find a Doctor");
    };

    const renderStats = () => {
        const doctorCount = $("doctorCount");
        const nurseCount = $("nurseCount");
        const locationValue = $("locationValue");

        if (doctorCount) doctorCount.textContent = roster.doctor.length;
        if (nurseCount) nurseCount.textContent = roster.nurse.length;
        if (locationValue) locationValue.textContent = roster.doctor[0]?.location || "Kolkata";
    };

    const saveBookings = () => {
        try {
            localStorage.setItem("bookings", JSON.stringify(bookings));
        } catch (error) {
            /* Storage blocked — bookings stay in memory for this session. */
        }

        renderBookings();
    };


    /* =========================================================
       MODALS
    ========================================================= */

    const show = (id, visible) => {
        const node = $(id);

        if (node) {
            node.style.display = visible ? "flex" : "none";
        }
    };

    const syncPayment = (form) => form.querySelectorAll(".payment-option").forEach((option) => {
        option.classList.toggle("selected", Boolean(option.querySelector("input")?.checked));
    });

    const updateFare = () => {
        if (!active) return;

        $("ambulanceFareEstimate").textContent = rupees(
            active.baseFare + active.perKm * Math.max(1, Number($("distanceKm").value) || 0)
        );
    };

    const openModal = (type, entry) => {
        active = entry;

        const isAmbulance = type === "ambulance";
        const form = $(isAmbulance ? "ambulanceForm" : "appointmentForm");

        form.reset();
        syncPayment(form);

        if (isAmbulance) {
            $("selectedAmbulance").textContent = entry.name;
            $("selectedAmbulanceInfo").textContent =
                `Sample ETA ${entry.eta} · Base fare ${rupees(entry.baseFare)} · ${rupees(entry.perKm)}/km`;

            $("distanceKm").value = 5;
            updateFare();
        } else {
            $("selectedDoctor").textContent = entry.name;
            $("selectedSpecialization").textContent = entry.specialization;
            $("selectedRate").textContent = `Consultation Fee: ${rupees(entry.rate)}`;
            $("appointmentFeeDisplay").textContent = rupees(entry.rate);

            const select = $("appointmentTime");

            select.length = 1;
            entry.availableTimes.forEach((time) => select.add(new Option(time, time)));

            const now = new Date();
            $("appointmentDate").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        }

        show(isAmbulance ? "ambulanceModal" : "appointmentModal", true);
    };

    const confirmed = (title, text, emergency) => {
        $("successTitle").textContent = title;
        $("confirmationText").innerHTML = text;
        $("successIcon").innerHTML = emergency
            ? `<i class="icon-ambulance"></i>`
            : `<i class="icon-check"></i>`;
        $("successIcon").classList.toggle("emergency", emergency);
        show("successMessage", true);
    };

    const newRef = () => `SC-${Date.now().toString(36).toUpperCase()}`;


    /* =========================================================
       APPOINTMENT SUBMIT
    ========================================================= */

    $("appointmentForm").addEventListener("submit", (event) => {
        event.preventDefault();

        if (!active) return;

        const patientName = $("patientName").value.trim();
        const date = $("appointmentDate").value;
        const time = $("appointmentTime").value;

        if (!patientName || !date || !time) {
            alert("Please fill in all fields.");
            return;
        }

        const picked = new Date(`${date}T00:00:00`);

        if (!active.availableDays.includes(weekday(picked))) {
            alert(`Available only on ${active.availableDays.join(", ")}.`);
            return;
        }

        const [clock, period] = time.split(" ");
        const [hours, minutes] = clock.split(":").map(Number);

        const slot = new Date(picked);
        slot.setHours((hours % 12) + (period === "PM" ? 12 : 0), minutes);

        if (slot <= new Date()) {
            alert("That time has already passed.");
            return;
        }

        const nice = picked.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

        if (bookings.some((booking) => booking.name === active.name && booking.date === nice && booking.time === time)) {
            alert("This time slot is already booked.");
            return;
        }

        bookings.push({
            ref: newRef(),
            name: active.name,
            specialization: active.specialization,
            patientName,
            date: nice,
            time,
            fee: active.rate,
            paymentMethod: event.target.elements.appointmentPayment.value,
        });

        saveBookings();
        show("appointmentModal", false);

        confirmed(
            "Appointment Confirmed",
            `<strong>${esc(active.name)}</strong><br>${esc(active.specialization)}<br><br>
            Patient: <strong>${esc(patientName)}</strong><br>
            Date: <strong>${esc(nice)}</strong><br>
            Time: <strong>${esc(time)}</strong>`,
            false
        );
    });


    /* =========================================================
       AMBULANCE SUBMIT
    ========================================================= */

    $("ambulanceForm").addEventListener("submit", (event) => {
        event.preventDefault();

        if (!active) return;

        const patientName = $("ambulancePatientName").value.trim();
        const pickupAddress = $("pickupAddress").value.trim();

        if (!patientName || !pickupAddress) {
            alert("Please fill in all fields.");
            return;
        }

        const km = Math.max(1, Number($("distanceKm").value) || 0);

        bookings.push({
            ref: newRef(),
            kind: "ambulance",
            ambulanceName: active.name,
            eta: active.eta,
            patientName,
            pickupAddress,
            fare: active.baseFare + active.perKm * km,
            paymentMethod: event.target.elements.ambulancePayment.value,
        });

        saveBookings();
        show("ambulanceModal", false);

        confirmed(
            "Demo request saved",
            `<strong>${esc(active.name)}</strong><br>
            Pickup: <strong>${esc(pickupAddress)}</strong><br>
            Sample ETA: <strong>${esc(active.eta)}</strong><br><br>
            No ambulance has been sent. In an emergency, <a href="tel:112"><strong>call 112</strong></a>.`,
            true
        );
    });


    /* =========================================================
       EVENTS
    ========================================================= */

    document.addEventListener("click", (event) => {
        const book = event.target.closest("[data-type]");

        if (book) {
            openModal(book.dataset.type, roster[book.dataset.type].find((entry) => entry.name === book.dataset.name));
        }

        const cancel = event.target.closest("[data-cancel]");

        if (cancel && confirm("Are you sure you want to cancel this?")) {
            bookings = bookings.filter((booking) => booking.ref !== cancel.dataset.cancel);
            saveBookings();
        }

        if (event.target.classList.contains("modal")) {
            event.target.style.display = "none";
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;

        ["appointmentModal", "ambulanceModal"].forEach((id) => {
            if ($(id)?.style.display === "flex") {
                show(id, false);
            }
        });
    });

    ["sosButton", "emergencyFab"].forEach((id) => {
        $(id)?.addEventListener("click", () => openModal("ambulance", roster.ambulance[0]));
    });

    $("closeModal").addEventListener("click", () => show("appointmentModal", false));
    $("closeAmbulanceModal").addEventListener("click", () => show("ambulanceModal", false));
    $("doneButton").addEventListener("click", () => show("successMessage", false));
    $("distanceKm").addEventListener("input", updateFare);

    document.querySelectorAll(".payment-methods").forEach((group) => {
        group.addEventListener("change", () => syncPayment(group));
    });

    const searchDoctors = () => render("doctor", "doctorsList", $("medicosearch").value);

    $("medicosearch").addEventListener("input", searchDoctors);
    $("searchButton").addEventListener("click", () => {
        searchDoctors();
        $("doctors").scrollIntoView();
    });

    $("nurseSearch").addEventListener("input", (event) => {
        render("nurse", "nursesList", event.target.value);
    });


    /* =========================================================
       SPECIALIZATION SHORTCUTS
    ========================================================= */

    document.querySelectorAll("[data-specialty]").forEach((node) => {
        const run = () => {
            $("medicosearch").value = node.dataset.specialty;
            searchDoctors();
            $("doctors").scrollIntoView();
        };

        node.addEventListener("click", run);
        node.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                run();
            }
        });
    });


    /* =========================================================
       NAVIGATION SPY
    ========================================================= */

    const spy = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        document.querySelectorAll(".nav-link").forEach((link) => {
            link.classList.toggle("active", link.hash === `#${entry.target.id}`);
        });
    }), { rootMargin: "-40% 0px -55% 0px" });

    ["home", "doctors", "nurses", "appointments", "emergency"].forEach((id) => {
        const section = $(id);

        if (section) {
            spy.observe(section);
        }
    });


    /* =========================================================
       START
    ========================================================= */

    initTheme();
    renderStats();
    searchDoctors();
    render("nurse", "nursesList");
    renderAmbulances();
    renderBookings();
})();
