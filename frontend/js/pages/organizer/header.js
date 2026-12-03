// ==========================================
// HEADER - Thông báo, menu tài khoản, đăng xuất
// (đi cùng css/header.css)
// ==========================================

const organizerProfile = {
    name: "Trần Minh Khoa",
    studentId: "4551050123",
    className: "CNTT K47B",
    faculty: "Công nghệ thông tin",
    phone: "0900000000",
    account: "minhkhoa.org",
    email: "4551050123@student.qnu.edu.vn",
    avatar: ""
};

const organizerName = organizerProfile.name;

const notifications = [
    {
        text: "Sự kiện “Tập huấn kỹ năng mềm cho sinh viên” đang diễn ra hôm nay.",
        time: "16/11/2026 08:00",
        eventId: 6,
        read: false
    },
    {
        text: "“Hội thảo Định hướng nghề nghiệp ngành CNTT” có thêm 12 sinh viên đăng ký.",
        time: "15/11/2026 20:15",
        eventId: 2,
        read: false
    },
    {
        text: "Sự kiện “Ngày hội Chào đón Tân sinh viên” đang diễn ra. Mã QR điểm danh đã sẵn sàng.",
        time: "12/11/2026 07:00",
        eventId: 1,
        read: false
    },
    {
        text: "Sự kiện “Hội thao sinh viên năm 2026” đã kết thúc. Hãy hoàn tất điểm danh và nộp kết quả.",
        time: "01/11/2026 17:00",
        eventId: 5,
        read: false
    }
];


// ------------------------------------------
// Thông báo
// ------------------------------------------

function renderNotifications() {

    const list = document.getElementById("notifyList");

    if (notifications.length === 0) {
        list.innerHTML = `<div class="notify-empty">Chưa có thông báo nào.</div>`;
    } else {
        list.innerHTML = notifications.map((n, index) => `
            <button class="notify-item ${n.read ? "" : "unread"}"
                onclick="openNotification(${index})">
                <span class="notify-dot"></span>
                <span>
                    <span class="notify-text">${n.text}</span>
                    <span class="notify-time">${n.time}</span>
                </span>
            </button>
        `).join("");
    }

    const unread = notifications.filter(n => !n.read).length;

    const badge = document.getElementById("notifyBadge");

    badge.textContent = unread;
    badge.classList.toggle("hidden", unread === 0);
}

function openNotification(index) {

    const notification = notifications[index];

    notification.read = true;

    renderNotifications();

    closeMenus();

    openEventDetail(notification.eventId);   // js/mh-4-21-events.js
}

function markAllNotificationsRead() {

    notifications.forEach(n => n.read = true);

    renderNotifications();
}


// ------------------------------------------
// Menu thả xuống (thông báo / tài khoản)
// ------------------------------------------

function toggleMenu(menuId, event) {

    event.stopPropagation();

    const menu = document.getElementById(menuId);

    const willOpen = !menu.classList.contains("show");

    closeMenus();

    if (willOpen) {
        menu.classList.add("show");
    }
}

function closeMenus() {

    document.querySelectorAll(".dropdown.show").forEach(menu => {
        menu.classList.remove("show");
    });
}

document.addEventListener("click", function (e) {

    if (!e.target.closest(".dropdown")) {
        closeMenus();
    }
});


// ------------------------------------------
// Hồ sơ & Đổi mật khẩu (chạy local, không gọi backend)
// ------------------------------------------

function renderOrgProfileUI() {
    const accountEl = document.getElementById("accountName");
    if (accountEl) accountEl.textContent = organizerProfile.name;

    const sideName = document.getElementById("orgSideName");
    const sideSub = document.getElementById("orgSideSub");
    if (sideName) sideName.textContent = organizerProfile.name;
    if (sideSub) sideSub.textContent = `Organizer – ${organizerProfile.studentId}`;

    const img = document.getElementById("orgAvatarImg");
    const ph = document.getElementById("orgAvatarPh");
    if (img && ph) {
        if (organizerProfile.avatar) {
            img.src = organizerProfile.avatar;
            img.style.display = "block";
            ph.style.display = "none";
        } else {
            img.style.display = "none";
            ph.style.display = "block";
        }
    }

    resetOrgInfoForm();
}

function resetOrgInfoForm() {
    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || "";
    };
    setVal("orgFullname", organizerProfile.name);
    setVal("orgStudentId", organizerProfile.studentId);
    setVal("orgClass", organizerProfile.className);
    setVal("orgFaculty", organizerProfile.faculty);
    setVal("orgPhone", organizerProfile.phone);
    setVal("orgEmail", organizerProfile.email);
}

function switchOrgProfileTab(tab) {
    const isInfo = tab === "info";
    const panelInfo = document.getElementById("orgPanelInfo");
    const panelPass = document.getElementById("orgPanelPass");
    if (panelInfo) panelInfo.hidden = !isInfo;
    if (panelPass) panelPass.hidden = isInfo;

    const btnInfo = document.getElementById("orgTabInfo");
    const btnPass = document.getElementById("orgTabPass");
    if (btnInfo) {
        btnInfo.style.background = isInfo ? "#1e3a8a" : "transparent";
        btnInfo.style.color = isInfo ? "#fff" : "#334155";
    }
    if (btnPass) {
        btnPass.style.background = !isInfo ? "#1e3a8a" : "transparent";
        btnPass.style.color = !isInfo ? "#fff" : "#334155";
    }
}

function openProfileModal(tab = "info") {
    closeMenus();
    renderOrgProfileUI();
    switchOrgProfileTab(tab);
    const modal = document.getElementById("profileModal");
    if (modal) modal.classList.add("show");
}

function closeProfileModal() {
    const modal = document.getElementById("profileModal");
    if (modal) modal.classList.remove("show");
}

const profileModalEl = document.getElementById("profileModal");
if (profileModalEl) {
    profileModalEl.addEventListener("click", function (e) {
        if (e.target === this) {
            closeProfileModal();
        }
    });
}

const orgAvatarInputEl = document.getElementById("orgAvatarInput");
if (orgAvatarInputEl) {
    orgAvatarInputEl.addEventListener("change", function () {
        const file = this.files && this.files[0];
        this.value = "";
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
            organizerProfile.avatar = reader.result;
            renderOrgProfileUI();
            showToast("Đã cập nhật ảnh đại diện.");
        };
        reader.readAsDataURL(file);
    });
}

const orgInfoFormEl = document.getElementById("orgInfoForm");
if (orgInfoFormEl) {
    orgInfoFormEl.addEventListener("submit", function (e) {
        e.preventDefault();
        organizerProfile.name = document.getElementById("orgFullname").value.trim() || organizerProfile.name;
        organizerProfile.studentId = document.getElementById("orgStudentId").value.trim() || organizerProfile.studentId;
        organizerProfile.className = document.getElementById("orgClass").value.trim();
        organizerProfile.faculty = document.getElementById("orgFaculty").value.trim();
        organizerProfile.phone = document.getElementById("orgPhone").value.trim();
        renderOrgProfileUI();
        showToast("Đã cập nhật thông tin cá nhân.");
    });
}

const orgPassFormEl = document.getElementById("orgPassForm");
if (orgPassFormEl) {
    orgPassFormEl.addEventListener("submit", function (e) {
        e.preventDefault();
        const oldP = document.getElementById("orgOldPass").value;
        const n1 = document.getElementById("orgNewPass1").value;
        const n2 = document.getElementById("orgNewPass2").value;
        if (!oldP || !n1 || !n2) {
            showToast("Vui lòng nhập đầy đủ các ô mật khẩu.");
            return;
        }
        if (n1 !== n2) {
            showToast("Mật khẩu nhập lại chưa khớp.");
            return;
        }
        this.reset();
        showToast("Đã cập nhật mật khẩu.");
    });
}


// ------------------------------------------
// Đăng xuất
// ------------------------------------------

function logout() {
    closeMenus();
    window.location.href = "../../../index.html";
}