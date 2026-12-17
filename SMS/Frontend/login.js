(() => {
	const API_URL = 'http://localhost:4000/api';
	const SESSION_KEY = 'userspaceSessionToken';
	const DEMO_EMAIL = 'admin@example.com';
	const DEMO_PASSWORD = 'admin123';

	const styles = `
		:root {
			color-scheme: light;
			font-family: Inter, "Segoe UI", sans-serif;
			color: #182421;
			background: #eef3ef;
			font-synthesis: none;
		}
		* { box-sizing: border-box; }
		body { margin: 0; min-width: 320px; min-height: 100vh; }
		button, input { font: inherit; }
		button { cursor: pointer; }
		.app-shell { min-height: 100vh; }
		.login-screen {
			min-height: 100vh;
			display: grid;
			grid-template-columns: minmax(300px, 1fr) minmax(320px, 0.88fr);
			background: #f7f9f6;
		}
		.login-aside {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			padding: clamp(28px, 6vw, 78px);
			color: #f6f8f3;
			background: #214c40;
			background-image: radial-gradient(ellipse at 80% 20%, #48705d 0, transparent 42%), linear-gradient(145deg, #214c40, #17362e);
		}
		.brand { display: flex; align-items: center; gap: 12px; font-weight: 700; letter-spacing: .02em; }
		.brand-mark { display: grid; width: 38px; aspect-ratio: 1; place-items: center; border: 1px solid #ffffff65; border-radius: 12px; font-size: 18px; }
		.aside-copy { max-width: 460px; padding: 56px 0; }
		.aside-copy h1 { margin: 0 0 18px; font-size: clamp(36px, 5vw, 62px); line-height: 1.05; letter-spacing: -.04em; }
		.aside-copy p { max-width: 360px; margin: 0; color: #d0dfd5; font-size: 16px; line-height: 1.7; }
		.aside-foot { color: #c2d2c9; font-size: 13px; }
		.login-main { display: grid; place-items: center; padding: 32px 22px; }
		.login-card { width: min(100%, 390px); }
		.eyebrow { color: #467461; font-size: 12px; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; }
		.login-card h2 { margin: 10px 0 8px; font-size: 32px; letter-spacing: -.03em; }
		.muted { color: #697671; font-size: 14px; line-height: 1.6; }
		.login-form { display: grid; gap: 17px; margin-top: 30px; }
		.field { display: grid; gap: 7px; }
		.field label { color: #37443f; font-size: 13px; font-weight: 650; }
		.field input { width: 100%; min-height: 46px; padding: 0 13px; border: 1px solid #d3ddd6; border-radius: 7px; outline: none; background: #fff; }
		.field input:focus { border-color: #477967; box-shadow: 0 0 0 3px #47796720; }
		.primary-button { min-height: 46px; border: 0; border-radius: 7px; color: #fff; background: #245b49; font-weight: 700; }
		.primary-button:hover { background: #194b3b; }
		.login-error { min-height: 18px; margin: -6px 0 0; color: #b13f37; font-size: 13px; }
		.demo-note { margin-top: 22px; padding: 13px 14px; border-left: 3px solid #87a994; background: #edf3ed; color: #52615a; font-size: 12px; line-height: 1.7; }
		.demo-note strong { color: #293c33; }
		.dashboard { min-height: 100vh; background: #f3f6f2; }
		.topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 70px; padding: 0 clamp(20px, 5vw, 68px); border-bottom: 1px solid #e1e8e1; background: #fff; }
		.topbar .brand-mark { border-color: #d9e4dc; color: #245b49; }
		.topbar .brand { color: #203d32; }
		.topbar-right { display: flex; align-items: center; gap: 16px; }
		.admin-label { color: #66736c; font-size: 13px; }
		.logout-button { display: inline-flex; align-items: center; gap: 8px; min-height: 38px; padding: 0 13px; border: 1px solid #d8e0da; border-radius: 6px; color: #34463c; background: #fff; font-size: 13px; font-weight: 650; }
		.logout-button:hover { border-color: #9fb5a5; background: #f5f8f4; }
		.content { width: min(1100px, calc(100% - 40px)); margin: 0 auto; padding: 48px 0; }
		.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
		.page-heading h1 { margin: 7px 0 5px; font-size: clamp(27px, 4vw, 36px); letter-spacing: -.035em; }
		.page-heading p { margin: 0; color: #6b7770; font-size: 14px; }
		.count { padding: 9px 12px; border: 1px solid #dce5dd; border-radius: 6px; color: #3d6651; background: #fff; font-size: 13px; font-weight: 650; white-space: nowrap; }
		.table-wrap { overflow: hidden; border: 1px solid #dfe7df; border-radius: 8px; background: #fff; box-shadow: 0 8px 24px #253b2b0a; }
		table { width: 100%; border-collapse: collapse; text-align: left; }
		th, td { padding: 16px 18px; border-bottom: 1px solid #edf0ec; }
		th { color: #69766e; background: #f8faf7; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
		td { color: #35433b; font-size: 14px; }
		tbody tr:last-child td { border-bottom: 0; }
		.serial { color: #819087; font-variant-numeric: tabular-nums; }
		.user-name { color: #203b30; font-weight: 650; }
		.edit-button { min-height: 32px; padding: 0 11px; border: 1px solid #cbdacf; border-radius: 5px; color: #286149; background: #f5f9f5; font-size: 12px; font-weight: 700; }
		.edit-button:hover { background: #eaf2eb; }
		.empty-state { padding: 30px; color: #6b7770; text-align: center; }
		.edit-dialog { width: min(420px, calc(100% - 28px)); padding: 0; border: 0; border-radius: 9px; box-shadow: 0 20px 70px #10251c40; }
		.edit-dialog::backdrop { background: #10251c80; }
		.dialog-content { padding: 25px; }
		.dialog-content h2 { margin: 0 0 6px; font-size: 22px; }
		.edit-form { display: grid; gap: 15px; margin-top: 22px; }
		.dialog-actions { display: flex; justify-content: flex-end; gap: 9px; margin-top: 4px; }
		.secondary-button { min-height: 42px; padding: 0 14px; border: 1px solid #d5ded7; border-radius: 6px; color: #394840; background: #fff; font-weight: 650; }
		.edit-form .primary-button { min-height: 42px; padding: 0 16px; }
		@media (max-width: 720px) {
			.login-screen { grid-template-columns: 1fr; }
			.login-aside { min-height: 230px; padding: 25px 26px; }
			.aside-copy { padding: 32px 0 18px; }
			.aside-copy h1 { max-width: 420px; font-size: 38px; }
			.aside-copy p, .aside-foot { display: none; }
			.login-main { align-items: start; padding: 36px 22px 48px; }
			.topbar { min-height: 62px; padding: 0 18px; }
			.topbar-right { gap: 9px; }
			.admin-label { display: none; }
			.content { width: calc(100% - 28px); padding: 32px 0; }
			.page-heading { align-items: start; }
			.table-wrap { overflow-x: auto; }
			table { min-width: 650px; }
		}
	`;

	async function apiRequest(path, options = {}) {
		const headers = { 'Content-Type': 'application/json', ...options.headers };
		const token = sessionStorage.getItem(SESSION_KEY);
		if (token) headers.Authorization = `Bearer ${token}`;
		const response = await fetch(`${API_URL}${path}`, { ...options, headers });
		const data = response.status === 204 ? null : await response.json();
		if (!response.ok) throw new Error(data?.error || 'Request failed.');
		return data;
	}

	function start() {
		const style = document.createElement('style');
		style.textContent = styles;
		document.head.append(style);

		const app = document.createElement('div');
		app.className = 'app-shell';
		document.body.replaceChildren(app);

		function renderLogin() {
			app.innerHTML = `
				<main class="login-screen">
					<section class="login-aside" aria-label="Welcome">
						<div class="brand"><span class="brand-mark" aria-hidden="true">U</span><span>Userspace</span></div>
						<div class="aside-copy"><h1>People, clearly in view.</h1><p>A simple place to manage your user directory and keep details up to date.</p></div>
						<div class="aside-foot">User directory · Admin access</div>
					</section>
					<section class="login-main">
						<div class="login-card">
							<span class="eyebrow">Admin portal</span>
							<h2>Welcome back</h2>
							<p class="muted">Sign in to manage your user directory.</p>
							<form class="login-form" id="loginForm">
								<div class="field"><label for="loginEmail">Email address</label><input id="loginEmail" name="email" type="email" autocomplete="username" placeholder="you@example.com" required></div>
								<div class="field"><label for="loginPassword">Password</label><input id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
								<p class="login-error" id="loginError" role="alert" aria-live="polite"></p>
								<button class="primary-button" type="submit">Log in</button>
							</form>
							<div class="demo-note"><strong>Demo access</strong><br>Email: ${DEMO_EMAIL}<br>Password: ${DEMO_PASSWORD}</div>
						</div>
					</section>
				</main>`;

			app.querySelector('#loginForm').addEventListener('submit', async (event) => {
				event.preventDefault();
				const email = app.querySelector('#loginEmail').value.trim().toLowerCase();
				const password = app.querySelector('#loginPassword').value;
				try {
					const { token } = await apiRequest('/login', {
						method: 'POST',
						body: JSON.stringify({ email, password })
					});
					sessionStorage.setItem(SESSION_KEY, token);
					await renderDashboard();
				} catch (error) {
					app.querySelector('#loginError').textContent = error.message;
				}
			});
		}

		async function renderDashboard() {
			if (!sessionStorage.getItem(SESSION_KEY)) {
				renderLogin();
				return;
			}
			let users;
			try {
				users = await apiRequest('/users');
			} catch (error) {
				sessionStorage.removeItem(SESSION_KEY);
				renderLogin();
				app.querySelector('#loginError').textContent = error.message;
				return;
			}

			app.innerHTML = `
				<main class="dashboard">
					<header class="topbar">
						<div class="brand"><span class="brand-mark" aria-hidden="true">U</span><span>Userspace</span></div>
						<div class="topbar-right"><span class="admin-label">Signed in as Admin</span><button class="logout-button" id="logoutButton" type="button"><span aria-hidden="true">↪</span> Log out</button></div>
					</header>
					<section class="content">
						<div class="page-heading"><div><span class="eyebrow">Directory</span><h1>Users</h1><p>View and update user contact details.</p></div><span class="count" id="userCount"></span></div>
						<div class="table-wrap"><table><thead><tr><th scope="col">Serial No.</th><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Contact</th><th scope="col">Action</th></tr></thead><tbody id="usersTableBody"></tbody></table></div>
					</section>
					<dialog class="edit-dialog" id="editDialog" aria-labelledby="editTitle">
						<div class="dialog-content"><span class="eyebrow">User details</span><h2 id="editTitle">Edit user</h2><p class="muted">Update the selected user's information.</p>
							<form class="edit-form" id="editForm">
								<div class="field"><label for="editName">Name</label><input id="editName" name="name" autocomplete="name" required></div>
								<div class="field"><label for="editEmail">Email</label><input id="editEmail" name="email" type="email" autocomplete="email" required></div>
								<div class="field"><label for="editContact">Contact</label><input id="editContact" name="contact" type="tel" autocomplete="tel" required></div>
								<div class="dialog-actions"><button class="secondary-button" id="cancelEdit" type="button">Cancel</button><button class="primary-button" type="submit">Save changes</button></div>
							</form>
						</div>
					</dialog>
				</main>`;

			const tableBody = app.querySelector('#usersTableBody');
			const dialog = app.querySelector('#editDialog');
			const editForm = app.querySelector('#editForm');
			let editingUserId = null;

			function renderUsers() {
				app.querySelector('#userCount').textContent = `${users.length} ${users.length === 1 ? 'user' : 'users'}`;
				tableBody.replaceChildren();
				if (users.length === 0) {
					const row = document.createElement('tr');
					const cell = document.createElement('td');
					cell.colSpan = 5;
					cell.className = 'empty-state';
					cell.textContent = 'No users found.';
					row.append(cell);
					tableBody.append(row);
					return;
				}

				users.forEach((user, index) => {
					const row = document.createElement('tr');
					const values = [index + 1, user.name, user.email, user.contact];
					values.forEach((value, valueIndex) => {
						const cell = document.createElement('td');
						cell.textContent = value;
						if (valueIndex === 0) cell.className = 'serial';
						if (valueIndex === 1) cell.className = 'user-name';
						row.append(cell);
					});
					const actionCell = document.createElement('td');
					const editButton = document.createElement('button');
					editButton.type = 'button';
					editButton.className = 'edit-button';
					editButton.textContent = 'Edit';
					editButton.setAttribute('aria-label', `Edit ${user.name}`);
					editButton.addEventListener('click', () => openEditor(user));
					actionCell.append(editButton);
					row.append(actionCell);
					tableBody.append(row);
				});
			}

			function openEditor(user) {
				editingUserId = user.id;
				app.querySelector('#editName').value = user.name;
				app.querySelector('#editEmail').value = user.email;
				app.querySelector('#editContact').value = user.contact;
				dialog.showModal();
				app.querySelector('#editName').focus();
			}

			app.querySelector('#logoutButton').addEventListener('click', async () => {
				try {
					await apiRequest('/logout', { method: 'POST' });
				} catch {
					// Clear the browser session even if the backend is already unavailable.
				}
				sessionStorage.removeItem(SESSION_KEY);
				renderLogin();
			});
			app.querySelector('#cancelEdit').addEventListener('click', () => dialog.close());
			editForm.addEventListener('submit', async (event) => {
				event.preventDefault();
				const updatedUser = {
					name: app.querySelector('#editName').value.trim(),
					email: app.querySelector('#editEmail').value.trim(),
					contact: app.querySelector('#editContact').value.trim()
				};
				try {
					const user = await apiRequest(`/users/${editingUserId}`, {
						method: 'PUT',
						body: JSON.stringify(updatedUser)
					});
					users = users.map((item) => item.id === user.id ? user : item);
					dialog.close();
					renderUsers();
				} catch (error) {
					window.alert(error.message);
				}
			});

			renderUsers();
		}

		renderDashboard();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start, { once: true });
	} else {
		start();
	}
})();
