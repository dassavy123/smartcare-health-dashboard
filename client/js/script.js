"use strict";

const SmartCare = (() => {

    /* =========================================================
       EVENT BUS
    ========================================================= */

    const bus = (() => {
        const listeners = new Map();

        return {
            on(event, handler) {
                if (!listeners.has(event)) {
                    listeners.set(event, []);
                }

                listeners.get(event).push(handler);
            },

            emit(event, payload) {
                (listeners.get(event) || []).forEach((handler) => {
                    handler(payload);
                });
            },
        };
    })();


    /* =========================================================
       HELPERS
    ========================================================= */

    const sanitize = (value) => {
        const holder = document.createElement("div");
        holder.textContent = value ?? "";
        return holder.innerHTML;
    };

    const debounce = (fn, wait = 180) => {
        let timer;

        return (...args) => {
            clearTimeout(timer);

            timer = setTimeout(() => {
                fn(...args);
            }, wait);
        };
    };

    const startOfToday = () => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    };

    const isoDate = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");

        return `${y}-${m}-${d}`;
    };

    const weekdayName = (date) => date.toLocaleDateString("en-US", {
        weekday: "long",
    });

    const rupees = (amount) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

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
       BOOKING REFERENCE
    ========================================================= */

    let refSeed = 400;

    const nextRef = (prefix) => `${prefix}-${(refSeed++).toString(36).toUpperCase()}`;


    /* =========================================================
       ROSTER — doctors, nurses and ambulances
    ========================================================= */

    const roster = {

        doctor: [
            {
                name: "Dr. Ananya Sharma",
                specialization: "Cardiologist",
                location: "Kolkata",
                rating: 4.8,
                rate: 900,
                image:
                    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
                availableDays: ["Monday", "Wednesday", "Friday"],
                availableTimes: ["10:00 AM", "1:00 PM", "4:00 PM"],
            },
            {
                name: "Dr. Rahul Sen",
                specialization: "Dermatologist",
                location: "Kolkata",
                rating: 4.6,
                rate: 700,
                image:
                    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
                availableDays: ["Tuesday", "Thursday", "Saturday"],
                availableTimes: ["11:00 AM", "2:00 PM", "5:00 PM"],
            },
            {
                name: "Dr. Priya Das",
                specialization: "Neurologist",
                location: "Kolkata",
                rating: 4.9,
                rate: 1100,
                image:
                    "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
                availableDays: ["Monday", "Tuesday", "Friday"],
                availableTimes: ["9:00 AM", "1:00 PM", "6:00 PM"],
            },
        ],

        nurse: [
            {
                name: "RN. Disani Malo",
                specialization: "Registered Nurse",
                location: "Kolkata",
                rating: 5.0,
                rate: 500,
                image:
                    "https://images.pexels.com/photos/6129496/pexels-photo-6129496.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
                availableDays: ["Monday", "Tuesday", "Friday"],
                availableTimes: ["9:00 AM", "1:00 PM", "6:00 PM"],
            },
            {
                name: "Nurse Anjali Roy",
                specialization: "Staff Nurse",
                location: "Kolkata",
                rating: 4.8,
                rate: 400,
                image:
                    "https://images.pexels.com/photos/6129196/pexels-photo-6129196.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
                availableDays: ["Monday", "Tuesday", "Friday"],
                availableTimes: ["10:00 AM", "2:00 PM", "5:00 PM"],
            },
            {
                name: "Nurse Sneha Paul",
                specialization: "Critical Care Nurse",
                location: "Kolkata",
                rating: 4.9,
                rate: 650,
                image:
                    "https://images.pexels.com/photos/5430213/pexels-photo-5430213.jpeg?auto=compress&cs=tinysrgb&w=600&q=80",
                availableDays: ["Tuesday", "Thursday", "Saturday"],
                availableTimes: ["9:00 AM", "12:00 PM", "4:00 PM"],
            },
        ],

        ambulance: [
            {
                name: "Basic Life Support Ambulance",
                specialization: "BLS · Oxygen & first aid onboard",
                location: "Kolkata",
                rating: 4.7,
                image:
                    "https://images.unsplash.com/photo-1625258111307-3e929842d9b5?fm=jpg&q=80&w=900&auto=format&fit=crop",
                eta: "8-12 min",
                baseFare: 500,
                perKm: 20,
                features: ["Oxygen support", "First-aid kit", "Trained EMT"],
            },
            {
                name: "Advanced Life Support Ambulance",
                specialization: "ALS · Ventilator & paramedic onboard",
                location: "Kolkata",
                rating: 4.8,
                image:
                    "https://images.unsplash.com/photo-1599700403969-f77b3aa74837?fm=jpg&q=80&w=900&auto=format&fit=crop",
                eta: "10-15 min",
                baseFare: 900,
                perKm: 30,
                features: ["Ventilator", "Defibrillator", "Paramedic onboard"],
            },
            {
                name: "ICU Cardiac Ambulance",
                specialization: "ICU · Critical care nurse onboard",
                location: "Kolkata",
                rating: 4.9,
                image:
                    "https://images.unsplash.com/photo-1690520760201-e0a37f372b67?fm=jpg&q=80&w=900&auto=format&fit=crop",
                eta: "12-18 min",
                baseFare: 1500,
                perKm: 45,
                features: ["ICU setup", "Cardiac monitor", "Critical care nurse"],
            },
        ],
    };


    /* =========================================================
       CATALOGUE — load from the API, fall back to the bundle
    ========================================================= */

    const apiGet = (path) => (
        typeof API !== "undefined" && typeof API.request === "function"
            ? API.request(path)
            : Promise.reject(new Error("API client unavailable"))
    );

    const mapProfessional = (doc) => ({
        id: doc._id || doc.id,
        name: doc.name,
        specialization: doc.specialization,
        location: doc.location,
        rating: doc.rating,
        rate: doc.rate,
        image: doc.image,
        availableDays: doc.availableDays || [],
        availableTimes: doc.availableTimes || [],
    });

    const mapAmbulance = (doc) => ({
        id: doc._id || doc.id,
        name: doc.name,
        specialization: doc.specialization,
        location: doc.location,
        rating: doc.rating,
        eta: doc.eta,
        baseFare: doc.baseFare,
        perKm: doc.perKm,
        features: doc.features || [],
        image: doc.image,
    });

    async function hydrateCatalogue() {
        try {
            const [professionals, ambulances] = await Promise.all([
                apiGet("/api/professionals"),
                apiGet("/api/ambulances"),
            ]);

            const doctors = professionals
                .filter((doc) => doc.type === "doctor")
                .map(mapProfessional);

            const nurses = professionals
                .filter((doc) => doc.type === "nurse")
                .map(mapProfessional);

            if (!doctors.length || !nurses.length) {
                return;
            }

            roster.doctor = doctors;
            roster.nurse = nurses;

            if (Array.isArray(ambulances) && ambulances.length) {
                roster.ambulance = ambulances.map(mapAmbulance);
            }

            renderStats();
            renderRoster("doctor");
            renderRoster("nurse");
            renderAmbulances();
        } catch (error) {
            /* API not running or offline — the bundled roster already rendered. */
        }
    }


    /* =========================================================
       SAVED BOOKINGS — read from the API, map for display
    ========================================================= */

    const formatYmd = (ymd) => {
        const date = new Date(`${ymd}T00:00:00`);

        if (Number.isNaN(date.getTime())) {
            return ymd;
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const mapServerBooking = (doc) => ({
        id: doc._id || doc.id,
        source: "server",
        kind: doc.kind,
        status: doc.status,
        name: doc.professional?.name || "Professional",
        specialization: doc.professional?.specialization || "",
        ambulanceName: doc.ambulance?.name || "Ambulance",
        eta: doc.ambulance?.eta || "",
        patientName: doc.patientName,
        date: doc.date ? formatYmd(doc.date) : "",
        time: doc.time,
        fee: doc.fee,
        paymentMethod: doc.paymentMethod,
        pickupAddress: doc.pickupAddress,
    });

    async function loadServerBookings() {
        if (!isSignedIn()) return;

        try {
            const docs = await apiGet("/api/bookings");

            state.bookings = Array.isArray(docs) ? docs.map(mapServerBooking) : [];
            renderBookings();
        } catch (error) {
            if (error?.status === 401) {
                setSession(null, null);
            }
        }
    }


    /* =========================================================
       LOOKUPS
    ========================================================= */

    const findByName = (type, name) => roster[type].find((entry) => entry.name === name);

    const profileImage = (src, name) => `
        <img
            src="${sanitize(src)}"
            alt="${sanitize(name)}"
            class="portrait"
            width="64"
            height="64"
            loading="lazy"
            decoding="async"
            onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80';"
        >
    `;

    const weekStripMarkup = (person) => `
        <div class="week" aria-label="Available days">
            ${WEEKDAYS.map(({ long, short }) => {
                const isAvailable = person.availableDays.includes(long);

                return `
                    <span
                        class="day${isAvailable ? " on" : ""}"
                        title="${long}"
                        aria-label="${long}${isAvailable ? " available" : " not available"}"
                    >
                        ${short}
                    </span>
                `;
            }).join("")}
        </div>
    `;


    /* =========================================================
       THEME — dark | night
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
       ACCOUNT — session, sign in, sign up
    ========================================================= */

    const SESSION_USER_KEY = "smartcare_user";

    const readStoredUser = () => {
        try {
            return JSON.parse(localStorage.getItem(SESSION_USER_KEY));
        } catch (error) {
            return null;
        }
    };

    const session = {
        token: typeof API !== "undefined" && typeof API.token === "function" ? API.token() : null,
        user: readStoredUser(),
    };

    let authMode = "login";

    const isSignedIn = () => Boolean(session.token);

    function setSession(token, user) {
        session.token = token || null;
        session.user = user || null;

        if (typeof API !== "undefined" && typeof API.setToken === "function") {
            API.setToken(session.token);
        }

        try {
            if (user) {
                localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
            } else {
                localStorage.removeItem(SESSION_USER_KEY);
            }
        } catch (error) {
            /* Storage blocked — the session still lives for this page. */
        }

        renderAccount();
    }

    function renderAccount() {
        const signedIn = isSignedIn();

        if (el.accountChip) {
            el.accountChip.hidden = !signedIn;
        }

        if (el.accountName) {
            el.accountName.textContent = (session.user?.name || "Account").split(" ")[0];
        }

        if (el.accountButton) {
            el.accountButton.hidden = signedIn;
        }

        if (el.signOutButton) {
            el.signOutButton.hidden = !signedIn;
        }
    }

    function setAuthMode(mode) {
        authMode = mode === "register" ? "register" : "login";

        const isRegister = authMode === "register";

        if (el.authTitle) {
            el.authTitle.textContent = isRegister ? "Create account" : "Sign in";
        }

        if (el.authSubmit) {
            el.authSubmit.textContent = isRegister ? "Create account" : "Sign in";
        }

        if (el.authName) {
            el.authName.hidden = !isRegister;
            el.authName.required = isRegister;
        }

        if (el.authNameLabel) {
            el.authNameLabel.hidden = !isRegister;
        }

        if (el.authPassword) {
            el.authPassword.autocomplete = isRegister ? "new-password" : "current-password";
        }

        document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
            const selected = tab.dataset.authMode === authMode;

            tab.setAttribute("aria-pressed", String(selected));
            tab.classList.toggle("is-active", selected);
        });

        showFormError(el.authError, "");
    }

    function openAuthModal(mode) {
        if (!el.authModal) return;

        setAuthMode(mode || "login");
        el.authForm?.reset();
        el.authModal.style.display = "flex";
        el.authEmail?.focus();
    }

    function closeAuthModal() {
        if (el.authModal) {
            el.authModal.style.display = "none";
        }

        showFormError(el.authError, "");
    }

    const authErrorMessage = (error) => {
        if (error?.status === 401) {
            return "Email or password is incorrect.";
        }

        if (error?.status === 409) {
            return "That email is registered already. Sign in instead.";
        }

        if (error?.status === 400) {
            return error.message || "Check the details and try again.";
        }

        return "Can't reach the server. Please try again.";
    };

    async function handleAuthSubmit(event) {
        event.preventDefault();

        if (typeof API === "undefined" || typeof API.request !== "function") {
            showFormError(el.authError, "Signing in needs the API server running.");
            return;
        }

        const email = el.authEmail?.value.trim() || "";
        const password = el.authPassword?.value || "";
        const name = el.authName?.value.trim() || "";
        const isRegister = authMode === "register";

        if (isRegister && name.length < 2) {
            showFormError(el.authError, "Enter your full name.");
            return;
        }

        if (!email) {
            showFormError(el.authError, "Enter your email.");
            return;
        }

        if (isRegister && password.length < 8) {
            showFormError(el.authError, "Password must be at least 8 characters.");
            return;
        }

        if (!password) {
            showFormError(el.authError, "Enter your password.");
            return;
        }

        const submit = el.authSubmit;

        if (submit) {
            submit.disabled = true;
        }

        showFormError(el.authError, "");

        try {
            if (isRegister) {
                await API.request("/api/auth/register", {
                    method: "POST",
                    body: JSON.stringify({ name, email, password }),
                });
            }

            const data = await API.request("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });

            setSession(data.token, data.user);
            closeAuthModal();
            await loadServerBookings();
        } catch (error) {
            showFormError(el.authError, authErrorMessage(error));
        } finally {
            if (submit) {
                submit.disabled = false;
            }
        }
    }

    function signOut() {
        setSession(null, null);
        state.bookings = [];
        renderBookings();
    }


    /* =========================================================
       FORM FEEDBACK
    ========================================================= */

    function showFormError(node, message) {
        if (!node) return;

        node.textContent = message;
        node.hidden = !message;
    }

    const bookingErrorMessage = (error) => {
        if (error?.status === 401) {
            return "Sign in again to save this booking.";
        }

        if (error?.status === 409) {
            return error.message || "That slot is already booked.";
        }

        if (error?.status === 400 || error?.status === 404) {
            return error.message || "Check the details and try again.";
        }

        return "Can't reach the server. Please try again.";
    };


    /* =========================================================
       AMBULANCE FARE
    ========================================================= */

    const ambulanceFare = (ambulance, distanceKm) => (
        ambulance.baseFare + ambulance.perKm * Math.max(1, Number(distanceKm) || 0)
    );


    /* =========================================================
       APPLICATION STATE
    ========================================================= */

    const state = {
        bookings: [],
        activeBooking: null,
        activeAmbulance: null,
    };

    const el = {};


    /* =========================================================
       CLINICIAN PANEL
    ========================================================= */

    function professionalCardMarkup(person, type) {
        const availableToday = person.availableDays.includes(weekdayName(new Date()));
        const feeLabel = type === "nurse" ? "Visit fee" : "Consultation fee";

        return `
            <article class="panel">
                <div class="panel-id">
                    ${profileImage(person.image, person.name)}
                    <div>
                        <h3>${sanitize(person.name)}</h3>
                        <p class="role">${sanitize(person.specialization)}</p>
                        <p class="loc">
                            <i class="icon-map-pin"></i>${sanitize(person.location)}
                        </p>
                    </div>
                    <span class="rating tnum">
                        <i class="icon-star"></i>${Number(person.rating).toFixed(1)}
                    </span>
                </div>

                ${weekStripMarkup(person)}

                <p class="today${availableToday ? " on" : ""}">
                    <span class="dotc"></span>
                    ${availableToday ? "Available today" : "Not available today"}
                </p>

                <div class="panel-foot">
                    <div>
                        <span class="fee-l">${feeLabel}</span>
                        <strong class="fee-v tnum">${rupees(person.rate)}</strong>
                    </div>
                    <button
                        type="button"
                        class="btn-card"
                        data-book="${sanitize(type)}"
                        data-name="${sanitize(person.name)}"
                    >
                        Book Appointment
                    </button>
                </div>
            </article>
        `;
    }


    /* =========================================================
       AMBULANCE RECORD
    ========================================================= */

    function ambulanceCardMarkup(ambulance) {
        return `
            <article class="amb">
                <div class="amb-top">
                    <span class="amb-ico"><i class="icon-ambulance"></i></span>
                    <div>
                        <h4>${sanitize(ambulance.name)}</h4>
                        <p class="amb-type">${sanitize(ambulance.specialization)}</p>
                        <span class="amb-rating tnum">
                            <i class="icon-star"></i>${sanitize(ambulance.rating)}
                        </span>
                    </div>
                </div>

                <dl class="amb-fields">
                    <div>
                        <dt>Sample ETA</dt>
                        <dd class="tnum">${sanitize(ambulance.eta)}</dd>
                    </div>
                    <div>
                        <dt>Base fare</dt>
                        <dd class="tnum">${rupees(ambulance.baseFare)}</dd>
                    </div>
                    <div>
                        <dt>Per km</dt>
                        <dd class="tnum">${rupees(ambulance.perKm)}</dd>
                    </div>
                </dl>

                <ul class="features">
                    ${ambulance.features
                        .map((feature) => `<li>${sanitize(feature)}</li>`)
                        .join("")}
                </ul>

                <button
                    type="button"
                    class="btn-card"
                    data-book="ambulance"
                    data-name="${sanitize(ambulance.name)}"
                >
                    Try Demo
                </button>
            </article>
        `;
    }


    /* =========================================================
       EMPTY STATE
    ========================================================= */

    const emptyStateMarkup = (title, body, linkHref, linkText) => `
        <div class="empty">
            <h3>${sanitize(title)}</h3>
            <p>${sanitize(body)}</p>
            ${linkHref ? `<a class="btn-outline" href="${linkHref}">${sanitize(linkText)}</a>` : ""}
        </div>
    `;


    /* =========================================================
       SAVED BOOKING RECORD
    ========================================================= */

    function bookingCardMarkup(booking) {
        const isAmbulance = booking.kind === "ambulance";

        const status = isAmbulance
            ? `<span class="status demo"><span class="dotc"></span>Demo</span>`
            : `<span class="status"><span class="dotc"></span>Confirmed</span>`;

        const headValue = isAmbulance
            ? sanitize(booking.eta)
            : sanitize(booking.date);

        const headMeta = isAmbulance
            ? "Sample ETA"
            : sanitize(booking.time);

        const title = isAmbulance
            ? sanitize(booking.ambulanceName)
            : sanitize(booking.name);

        const detail = isAmbulance
            ? `${sanitize(booking.pickupAddress)} · Patient ${sanitize(booking.patientName)}`
            : `${sanitize(booking.specialization)} · Patient ${sanitize(booking.patientName)}`;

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
                    <span class="amt-m">${sanitize(booking.paymentMethod)}</span>
                </div>

                <button
                    class="btn-quiet"
                    type="button"
                    data-cancel="${sanitize(booking.id || booking.ref)}"
                >
                    Cancel
                </button>
            </article>
        `;
    }


    /* =========================================================
       RENDER: DOCTORS / NURSES
    ========================================================= */

    function renderRoster(type) {
        const container = type === "doctor" ? el.doctorsList : el.nursesList;

        if (!container) return;

        const query = (type === "doctor" ? el.doctorSearch?.value : el.nurseSearch?.value) || "";
        const matches = filterRoster(type, query);

        if (matches.length === 0) {
            container.innerHTML = emptyStateMarkup(
                type === "doctor" ? "No doctors found" : "No nurses found",
                "Try another name or specialization."
            );

            return;
        }

        container.innerHTML = matches
            .map((person) => professionalCardMarkup(person, type))
            .join("");
    }


    /* =========================================================
       RENDER: AMBULANCES
    ========================================================= */

    function renderAmbulances() {
        if (!el.ambulanceList) return;

        el.ambulanceList.innerHTML = roster.ambulance
            .map((ambulance) => ambulanceCardMarkup(ambulance))
            .join("");
    }


    /* =========================================================
       RENDER: BOOKINGS
    ========================================================= */

    function renderBookings() {
        if (!el.appointmentsList) return;

        if (state.bookings.length === 0) {
            el.appointmentsList.innerHTML = emptyStateMarkup(
                "No appointments yet",
                "Your bookings will appear here.",
                "#doctors",
                "Find a Doctor"
            );

            return;
        }

        el.appointmentsList.innerHTML = state.bookings
            .map((booking) => bookingCardMarkup(booking))
            .join("");
    }


    /* =========================================================
       RENDER: HERO COUNTS
    ========================================================= */

    function renderStats() {
        if (el.doctorCount) {
            el.doctorCount.textContent = roster.doctor.length;
        }

        if (el.nurseCount) {
            el.nurseCount.textContent = roster.nurse.length;
        }

        if (el.locationValue) {
            el.locationValue.textContent = roster.doctor[0]?.location || "Kolkata";
        }
    }


    /* =========================================================
       FILTER
    ========================================================= */

    function filterRoster(type, rawQuery) {
        const query = rawQuery.trim().toLowerCase();

        if (!query) {
            return roster[type];
        }

        return roster[type].filter((person) => (
            [person.name, person.specialization, person.location].some((field) => (
                field.toLowerCase().includes(query)
            ))
        ));
    }


    /* =========================================================
       BOOK / DEMO BUTTONS
    ========================================================= */

    function handleRosterClick(event) {
        const button = event.target.closest("[data-book]");

        if (!button) return;

        const type = button.dataset.book;

        if (type === "ambulance") {
            const ambulance = findByName("ambulance", button.dataset.name);

            if (ambulance) {
                openAmbulanceModal(ambulance);
            }

            return;
        }

        const person = findByName(type, button.dataset.name);

        if (person) {
            openBookingModal(person, type);
        }
    }


    /* =========================================================
       PAYMENT PICKER
    ========================================================= */

    function wirePaymentPicker(container) {
        if (!container) return;

        const options = [...container.querySelectorAll(".payment-option")];

        options.forEach((option) => {
            option.addEventListener("click", () => {
                options.forEach((node) => node.classList.remove("selected"));
                option.classList.add("selected");
            });
        });
    }

    function selectedPaymentMethod(formEl, radioName) {
        return formEl.querySelector(`input[name="${radioName}"]:checked`)?.value || "Cash";
    }


    /* =========================================================
       TIME OPTIONS
    ========================================================= */

    function populateTimeOptions(person) {
        const select = document.getElementById("appointmentTime");

        if (!select) return;

        select.innerHTML = `<option value="">Select a time</option>`;

        person.availableTimes.forEach((time) => {
            select.append(new Option(time, time));
        });
    }


    /* =========================================================
       APPOINTMENT MODAL
    ========================================================= */

    function openBookingModal(person, type) {
        if (!el.modal || !el.form) return;

        state.activeBooking = { type, name: person.name };

        if (el.selectedName) {
            el.selectedName.textContent = person.name;
        }

        if (el.selectedSpecialization) {
            el.selectedSpecialization.textContent = person.specialization;
        }

        if (el.selectedRate) {
            el.selectedRate.textContent = `Consultation Fee: ${rupees(person.rate)}`;
        }

        if (el.appointmentFeeDisplay) {
            el.appointmentFeeDisplay.textContent = rupees(person.rate);
        }

        el.form.reset();

        populateTimeOptions(person);

        const dateInput = document.getElementById("appointmentDate");

        if (dateInput) {
            dateInput.min = isoDate(startOfToday());
        }

        syncPaymentOptions(el.form);
        el.modal.style.display = "flex";
    }

    function closeBookingModal() {
        if (el.modal) {
            el.modal.style.display = "none";
        }
    }

    function syncPaymentOptions(formEl) {
        if (!formEl) return;

        [...formEl.querySelectorAll(".payment-option")].forEach((option) => {
            option.classList.toggle("selected", Boolean(option.querySelector("input")?.checked));
        });
    }


    /* =========================================================
       AMBULANCE MODAL
    ========================================================= */

    function refreshAmbulanceFare() {
        if (!state.activeAmbulance || !el.ambulanceFareEstimate) return;

        el.ambulanceFareEstimate.textContent = rupees(
            ambulanceFare(state.activeAmbulance, el.distanceKm?.value)
        );
    }

    function openAmbulanceModal(ambulance) {
        if (!el.ambulanceModal || !el.ambulanceForm) return;

        state.activeAmbulance = ambulance;

        if (el.selectedAmbulance) {
            el.selectedAmbulance.textContent = ambulance.name;
        }

        if (el.selectedAmbulanceInfo) {
            el.selectedAmbulanceInfo.textContent =
                `Sample ETA ${ambulance.eta} · Base fare ${rupees(ambulance.baseFare)} · ${rupees(ambulance.perKm)}/km`;
        }

        el.ambulanceForm.reset();

        if (el.distanceKm) {
            el.distanceKm.value = 5;
        }

        syncPaymentOptions(el.ambulanceForm);
        refreshAmbulanceFare();

        el.ambulanceModal.style.display = "flex";
    }

    function closeAmbulanceModal() {
        if (el.ambulanceModal) {
            el.ambulanceModal.style.display = "none";
        }
    }

    function openDefaultAmbulanceModal() {
        const fastest = [...roster.ambulance].sort((a, b) => (
            parseInt(a.eta, 10) - parseInt(b.eta, 10)
        ))[0];

        if (fastest) {
            openAmbulanceModal(fastest);
        }
    }


    /* =========================================================
       CONFIRMATION
    ========================================================= */

    function showConfirmation({ title, html, emergency }) {
        if (!el.successPanel) return;

        if (el.successTitle) {
            el.successTitle.textContent = title;
        }

        if (el.confirmationText) {
            el.confirmationText.innerHTML = html;
        }

        if (el.successIcon) {
            el.successIcon.classList.toggle("emergency", Boolean(emergency));
            el.successIcon.innerHTML = emergency
                ? `<i class="icon-ambulance"></i>`
                : `<i class="icon-check"></i>`;
        }

        el.successPanel.style.display = "flex";
    }


    /* =========================================================
       APPOINTMENT SUBMIT
    ========================================================= */

    async function handleAppointmentSubmit(event) {
        event.preventDefault();

        if (!state.activeBooking) return;

        const patientName = document.getElementById("patientName").value.trim();
        const date = document.getElementById("appointmentDate").value;
        const time = document.getElementById("appointmentTime").value;
        const paymentMethod = selectedPaymentMethod(el.form, "appointmentPayment");

        if (!patientName || !date || !time) {
            alert("Please fill in all fields.");
            return;
        }

        const picked = new Date(`${date}T00:00:00`);

        if (picked < startOfToday()) {
            alert("Please choose a date that isn't in the past.");
            return;
        }

        const formattedDate = picked.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        const { type, name } = state.activeBooking;
        const person = findByName(type, name);

        if (!person) return;

        const slotTaken = state.bookings.some((booking) => (
            booking.name === name &&
            booking.date === formattedDate &&
            booking.time === time
        ));

        if (slotTaken) {
            alert("This time slot is already booked. Please select another time.");
            return;
        }

        showFormError(el.appointmentError, "");

        const submit = el.form?.querySelector(".confirm-button");

        if (submit) {
            submit.disabled = true;
        }

        let booking = null;

        try {
            if (isSignedIn() && person.id) {
                const doc = await API.request("/api/bookings", {
                    method: "POST",
                    body: JSON.stringify({
                        kind: "appointment",
                        professionalId: person.id,
                        patientName,
                        date,
                        time,
                        paymentMethod,
                    }),
                });

                booking = {
                    ...mapServerBooking(doc),
                    name: person.name,
                    specialization: person.specialization,
                    date: formattedDate,
                    time,
                    fee: doc.fee ?? person.rate,
                    paymentMethod,
                };
            } else {
                booking = {
                    ref: nextRef("SC"),
                    source: "local",
                    kind: "appointment",
                    type,
                    name,
                    specialization: person.specialization,
                    patientName,
                    date: formattedDate,
                    time,
                    fee: person.rate,
                    paymentMethod,
                };
            }
        } catch (error) {
            showFormError(el.appointmentError, bookingErrorMessage(error));
            return;
        } finally {
            if (submit) {
                submit.disabled = false;
            }
        }

        state.bookings.unshift(booking);
        bus.emit("booking:created", booking);

        closeBookingModal();

        showConfirmation({
            title: "Appointment Confirmed",
            emergency: false,
            html: `
                <strong>${sanitize(booking.name)}</strong><br>
                ${sanitize(booking.specialization)}<br><br>
                Patient: <strong>${sanitize(booking.patientName)}</strong><br>
                Date: <strong>${sanitize(booking.date)}</strong><br>
                Time: <strong>${sanitize(booking.time)}</strong><br>
                Amount due: <strong>${rupees(booking.fee)} (${sanitize(booking.paymentMethod)})</strong>
            `,
        });
    }


    /* =========================================================
       AMBULANCE SUBMIT
    ========================================================= */

    async function handleAmbulanceSubmit(event) {
        event.preventDefault();

        if (!state.activeAmbulance) return;

        const patientName = document.getElementById("ambulancePatientName").value.trim();
        const contact = document.getElementById("ambulanceContact").value.trim();
        const pickupAddress = document.getElementById("pickupAddress").value.trim();
        const distanceKm = Number(el.distanceKm?.value) || 1;

        if (!patientName || !contact || !pickupAddress) {
            alert("Please fill in all fields.");
            return;
        }

        const ambulance = state.activeAmbulance;
        const fare = ambulanceFare(ambulance, distanceKm);
        const paymentMethod = selectedPaymentMethod(el.ambulanceForm, "ambulancePayment");

        showFormError(el.ambulanceError, "");

        const submit = el.ambulanceForm?.querySelector(".confirm-button");

        if (submit) {
            submit.disabled = true;
        }

        let booking = null;

        try {
            if (isSignedIn() && ambulance.id) {
                const doc = await API.request("/api/bookings", {
                    method: "POST",
                    body: JSON.stringify({
                        kind: "ambulance",
                        ambulanceId: ambulance.id,
                        patientName,
                        date: isoDate(startOfToday()),
                        time: "ASAP",
                        paymentMethod,
                        contact,
                        pickupAddress,
                        distanceKm,
                    }),
                });

                booking = {
                    ...mapServerBooking(doc),
                    ambulanceName: ambulance.name,
                    eta: ambulance.eta,
                    patientName,
                    contact,
                    pickupAddress,
                    distanceKm,
                    fare: doc.fee ?? fare,
                    paymentMethod,
                };
            } else {
                booking = {
                    ref: nextRef("AMB"),
                    source: "local",
                    kind: "ambulance",
                    ambulanceName: ambulance.name,
                    eta: ambulance.eta,
                    patientName,
                    contact,
                    pickupAddress,
                    distanceKm,
                    fare,
                    paymentMethod,
                };
            }
        } catch (error) {
            showFormError(el.ambulanceError, bookingErrorMessage(error));
            return;
        } finally {
            if (submit) {
                submit.disabled = false;
            }
        }

        state.bookings.unshift(booking);
        bus.emit("booking:created", booking);

        closeAmbulanceModal();

        showConfirmation({
            title: "Demo request saved",
            emergency: true,
            html: `
                <strong>${sanitize(booking.ambulanceName)}</strong><br>
                Patient: <strong>${sanitize(booking.patientName)}</strong><br><br>
                Pickup: <strong>${sanitize(booking.pickupAddress)}</strong><br>
                Sample ETA: <strong>${sanitize(booking.eta)}</strong><br>
                Estimated fare: <strong>${rupees(booking.fare)} (${sanitize(booking.paymentMethod)})</strong><br><br>
                No ambulance has been sent. In an emergency,
                <a href="tel:112"><strong>call 112</strong></a>.
            `,
        });
    }


    /* =========================================================
       NAVIGATION SPY
    ========================================================= */

    function initNavSpy() {
        const navLinks = [...document.querySelectorAll(".nav-link")];

        const sections = ["home", "doctors", "nurses", "appointments", "emergency"]
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        if (!sections.length) return;

        const setActive = (id) => {
            navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

                if (visible) {
                    setActive(visible.target.id);
                }
            },
            {
                rootMargin: "-40% 0px -55% 0px",
                threshold: [0, 0.25, 0.5, 0.75, 1],
            }
        );

        sections.forEach((section) => observer.observe(section));

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                const href = link.getAttribute("href");

                if (href) {
                    setActive(href.slice(1));
                }
            });
        });
    }


    /* =========================================================
       SPECIALIZATION SHORTCUTS
    ========================================================= */

    function initSpecializations() {
        document.querySelectorAll("[data-specialty]").forEach((node) => {
            const run = () => {
                if (el.doctorSearch) {
                    el.doctorSearch.value = node.dataset.specialty;
                }

                renderRoster("doctor");

                document
                    .getElementById("doctors")
                    ?.scrollIntoView({ behavior: "smooth" });
            };

            node.addEventListener("click", run);

            node.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    run();
                }
            });
        });
    }


    /* =========================================================
       DOM ELEMENTS
    ========================================================= */

    function cacheElements() {
        Object.assign(el, {
            doctorsList: document.getElementById("doctorsList"),
            nursesList: document.getElementById("nursesList"),
            ambulanceList: document.getElementById("ambulanceList"),
            appointmentsList: document.getElementById("appointmentsList"),

            doctorSearch: document.getElementById("medicosearch"),
            nurseSearch: document.getElementById("nurseSearch"),
            searchButton: document.getElementById("searchButton"),

            doctorCount: document.getElementById("doctorCount"),
            nurseCount: document.getElementById("nurseCount"),
            locationValue: document.getElementById("locationValue"),

            modal: document.getElementById("appointmentModal"),
            modalClose: document.getElementById("closeModal"),
            form: document.getElementById("appointmentForm"),
            selectedName: document.getElementById("selectedDoctor"),
            selectedSpecialization: document.getElementById("selectedSpecialization"),
            selectedRate: document.getElementById("selectedRate"),
            appointmentFeeDisplay: document.getElementById("appointmentFeeDisplay"),

            ambulanceModal: document.getElementById("ambulanceModal"),
            ambulanceModalClose: document.getElementById("closeAmbulanceModal"),
            ambulanceForm: document.getElementById("ambulanceForm"),
            selectedAmbulance: document.getElementById("selectedAmbulance"),
            selectedAmbulanceInfo: document.getElementById("selectedAmbulanceInfo"),
            distanceKm: document.getElementById("distanceKm"),
            ambulanceFareEstimate: document.getElementById("ambulanceFareEstimate"),
            ambulanceError: document.getElementById("ambulanceError"),
            appointmentError: document.getElementById("appointmentError"),

            accountButton: document.getElementById("accountButton"),
            accountChip: document.getElementById("accountChip"),
            accountName: document.getElementById("accountName"),
            signOutButton: document.getElementById("signOutButton"),

            authModal: document.getElementById("authModal"),
            authModalClose: document.getElementById("closeAuthModal"),
            authForm: document.getElementById("authForm"),
            authTitle: document.getElementById("authTitle"),
            authName: document.getElementById("authName"),
            authNameLabel: document.getElementById("authNameLabel"),
            authEmail: document.getElementById("authEmail"),
            authPassword: document.getElementById("authPassword"),
            authError: document.getElementById("authError"),
            authSubmit: document.getElementById("authSubmit"),

            sosButton: document.getElementById("sosButton"),
            emergencyFab: document.getElementById("emergencyFab"),

            successPanel: document.getElementById("successMessage"),
            successIcon: document.getElementById("successIcon"),
            successTitle: document.getElementById("successTitle"),
            confirmationText: document.getElementById("confirmationText"),
            doneButton: document.getElementById("doneButton"),
        });
    }


    /* =========================================================
       EVENTS
    ========================================================= */

    function wireEvents() {
        el.doctorSearch?.addEventListener("input", debounce(() => renderRoster("doctor")));
        el.nurseSearch?.addEventListener("input", debounce(() => renderRoster("nurse")));

        el.searchButton?.addEventListener("click", () => {
            renderRoster("doctor");

            document
                .getElementById("doctors")
                ?.scrollIntoView({ behavior: "smooth" });
        });

        el.doctorsList?.addEventListener("click", handleRosterClick);
        el.nursesList?.addEventListener("click", handleRosterClick);
        el.ambulanceList?.addEventListener("click", handleRosterClick);

        el.appointmentsList?.addEventListener("click", async (event) => {
            const button = event.target.closest("[data-cancel]");

            if (!button) return;

            if (!confirm("Are you sure you want to cancel this?")) {
                return;
            }

            const key = button.dataset.cancel;
            const target = state.bookings.find((booking) => (booking.id || booking.ref) === key);

            if (!target) return;

            if (target.source === "server") {
                try {
                    await API.request(`/api/bookings/${encodeURIComponent(target.id)}`, {
                        method: "DELETE",
                    });
                } catch (error) {
                    alert(bookingErrorMessage(error));
                    return;
                }
            }

            state.bookings = state.bookings.filter((booking) => (booking.id || booking.ref) !== key);
            bus.emit("booking:cancelled", key);
        });

        wirePaymentPicker(document.getElementById("appointmentPaymentMethods"));
        wirePaymentPicker(document.getElementById("ambulancePaymentMethods"));

        el.modalClose?.addEventListener("click", closeBookingModal);
        el.ambulanceModalClose?.addEventListener("click", closeAmbulanceModal);

        el.distanceKm?.addEventListener("input", refreshAmbulanceFare);

        el.sosButton?.addEventListener("click", openDefaultAmbulanceModal);
        el.emergencyFab?.addEventListener("click", openDefaultAmbulanceModal);

        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;

            if (el.modal?.style.display === "flex") {
                closeBookingModal();
            }

            if (el.ambulanceModal?.style.display === "flex") {
                closeAmbulanceModal();
            }

            if (el.authModal?.style.display === "flex") {
                closeAuthModal();
            }
        });

        window.addEventListener("click", (event) => {
            if (event.target === el.modal) {
                closeBookingModal();
            }

            if (event.target === el.ambulanceModal) {
                closeAmbulanceModal();
            }

            if (event.target === el.authModal) {
                closeAuthModal();
            }
        });

        el.accountButton?.addEventListener("click", () => openAuthModal("login"));
        el.signOutButton?.addEventListener("click", signOut);
        el.authModalClose?.addEventListener("click", closeAuthModal);
        el.authForm?.addEventListener("submit", handleAuthSubmit);

        document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
            tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
        });

        el.form?.addEventListener("submit", handleAppointmentSubmit);
        el.ambulanceForm?.addEventListener("submit", handleAmbulanceSubmit);

        el.doneButton?.addEventListener("click", () => {
            if (el.successPanel) {
                el.successPanel.style.display = "none";
            }
        });
    }


    /* =========================================================
       INITIALIZE
    ========================================================= */

    bus.on("booking:created", renderBookings);
    bus.on("booking:cancelled", renderBookings);

    function init() {
        cacheElements();
        initTheme();
        wireEvents();

        renderStats();
        renderRoster("doctor");
        renderRoster("nurse");
        renderAmbulances();
        renderBookings();
        renderAccount();
        initNavSpy();
        initSpecializations();
        hydrateCatalogue();
        loadServerBookings();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }


    /* =========================================================
       PUBLIC API
    ========================================================= */

    return {
        bookAppointment: (name) => {
            const person = findByName("doctor", name);

            if (person) {
                openBookingModal(person, "doctor");
            }
        },

        bookNurseAppointment: (name) => {
            const person = findByName("nurse", name);

            if (person) {
                openBookingModal(person, "nurse");
            }
        },
    };
})();


/* =========================================================
   GLOBAL HELPERS (kept for inline callers)
========================================================= */

const bookAppointment = SmartCare.bookAppointment;
const bookNurseAppointment = SmartCare.bookNurseAppointment;
