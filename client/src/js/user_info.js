// File: src/js/user_info.js
import { db } from './firebase-config.js'; 
import { collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

export const handleUserInfo = async () => {
    // --- BƯỚC MỚI: KIỂM TRA URL TRƯỚC KHI ĐỌC LOCALSTORAGE ---
    const urlParams = new URLSearchParams(window.location.search);
    const emailFromUrl = urlParams.get('userEmail');

    if (emailFromUrl) {
        // Nếu thấy email trên URL, tự động tạo session để "login" luôn
        const newUserSession = {
            user: { email: emailFromUrl },
            expiry: new Date().getTime() + 3 * 60 * 60 * 1000
        };
        localStorage.setItem("user_session", JSON.stringify(newUserSession));
        
        // Sau khi lưu xong, xóa email trên URL đi cho sạch và bảo mật
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    // -------------------------------------------------------

    // Lấy session (Lúc này có thể là session cũ hoặc session vừa tạo từ URL ở trên)
    const userSession = JSON.parse(localStorage.getItem("user_session"));
    
    const profileBtn = document.getElementById('profile-dropdown');
    const displayUsername = document.getElementById("displayUsername");
    const displayPoints = document.getElementById("displayPoints");
    const btnLogout = document.getElementById("btnLogout");

    // 1. Xử lý hiển thị thông tin nếu đã đăng nhập
    if (userSession && userSession.user && userSession.user.email) {
        // (Giữ nguyên toàn bộ logic cũ của ông ở đây...)
        document.querySelectorAll('.guest-only').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.user-only').forEach(el => el.style.display = 'block');
        
        const userEmail = userSession.user.email;
        
        try {
            const q = query(collection(db, "users"), where("email", "==", userEmail));
            const querySnapshot = await getDocs(q);
            
            if (!querySnapshot.empty) {
                const userData = querySnapshot.docs[0].data();
                if (profileBtn) {
                    profileBtn.innerHTML = `<i class="fa-solid fa-user me-1"></i> ${userData.username}`;
                }
                if (displayUsername) displayUsername.innerText = userData.username;
                if (displayPoints) displayPoints.innerText = userData.point;
            }
        } catch (error) {
            console.error("Lỗi khi lấy thông tin user từ Firebase: ", error);
        }
    } else {
        document.querySelectorAll('.guest-only').forEach(el => el.style.display = 'block');
        document.querySelectorAll('.user-only').forEach(el => el.style.display = 'none');
    }

    // 2. Xử lý sự kiện Đăng xuất
    if (btnLogout) {
        btnLogout.addEventListener("click", function(e) {
            e.preventDefault();
            localStorage.removeItem("user_session");
            alert("Đã đăng xuất thành công!");
            window.location.reload(); 
        });
    }
};