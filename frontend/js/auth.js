/**
 * auth.js — Lógica de login, registro y cierre de sesión.
 * Depende de api.js (debe cargarse antes en el HTML).
 */

// ── Helpers de sesión (complementan api.js) ───────────────────────────────────

function getCurrentUser() { return getUser(); }

function logout() {
    clearSession();
    window.location.href = "index.html";
}

// Enlaza TODOS los botones con id="logout" al handler de cierre de sesión
document.querySelectorAll("#logout").forEach(btn =>
    btn.addEventListener("click", logout)
);

// ── Login (index.html) ────────────────────────────────────────────────────────

const loginForm = document.getElementById("loginForm");
if (loginForm) {

    // Si ya hay sesión activa, ir directo al dashboard
    if (getToken()) window.location.href = "dashboard.html";

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const msg      = document.getElementById("mensaje");
        const btnLogin = loginForm.querySelector("button[type=submit]");

        // El campo se llama "email" en el HTML pero se envía como "username"
        // porque Django SimpleJWT usa el campo username para autenticar
        const username = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        msg.textContent = "";
        btnLogin.disabled    = true;
        btnLogin.textContent = "Ingresando...";

        try {
            const data = await apiLogin(username, password);
            saveSession(data);
            window.location.href = "dashboard.html";

        } catch (err) {
            msg.textContent      = "Usuario o contraseña incorrectos.";
            btnLogin.disabled    = false;
            btnLogin.textContent = "Ingresar";
        }
    });
}

// ── Registro (registro.html) ──────────────────────────────────────────────────

const registerForm = document.getElementById("registerForm");
if (registerForm) {

    // Si ya hay sesión, ir al dashboard
    if (getToken()) window.location.href = "dashboard.html";

    // Preview de foto de perfil
    const fotoInput = document.getElementById("foto");
    if (fotoInput) {
        fotoInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                document.getElementById("preview").src = URL.createObjectURL(file);
            }
        });
    }

    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const msg    = document.getElementById("mensaje");
        const btnReg = registerForm.querySelector("button[type=submit]");

        msg.textContent = "";

        // Validar que las contraseñas coincidan
        const password = document.getElementById("password").value;
        const confirm  = document.getElementById("confirmPassword").value;

        if (password !== confirm) {
            msg.textContent = "Las contraseñas no coinciden.";
            return;
        }

        if (password.length < 6) {
            msg.textContent = "La contraseña debe tener al menos 6 caracteres.";
            return;
        }

        // Construir FormData con los campos que espera el serializer del backend:
        // username, email, password, first_name, role, foto (opcional)
        const nombre   = document.getElementById("nombre").value.trim();
        const username = document.getElementById("username").value.trim();
        const email    = document.getElementById("email").value.trim();

        const formData = new FormData();
        formData.append("username",   username);    // nombre de usuario elegido por el usuario
        formData.append("email",      email);
        formData.append("first_name", nombre);      // nombre completo como first_name
        formData.append("password",   password);
        formData.append("role",       document.getElementById("role").value);

        const foto = document.getElementById("foto")?.files[0];
        if (foto) formData.append("foto", foto);

        btnReg.disabled    = true;
        btnReg.textContent = "Registrando...";

        try {
            await apiRegister(formData);
            // Registro exitoso → llevar al login con mensaje
            sessionStorage.setItem("registro_ok", "1");
            window.location.href = "index.html";

        } catch (err) {
            msg.textContent    = `Error: ${err.message}`;
            btnReg.disabled    = false;
            btnReg.textContent = "Registrarse";
        }
    });
}

// Muestra mensaje de éxito si viene de un registro reciente
window.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem("registro_ok")) {
        const msg = document.getElementById("mensaje");
        if (msg) {
            msg.textContent  = "¡Cuenta creada! Inicia sesión.";
            msg.className    = "text-green-500 text-sm mt-3 text-center";
        }
        sessionStorage.removeItem("registro_ok");
    }
});
