const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const cors = require('cors');
const express = require('express');

const app = express();
const port = Number(process.env.PORT) || 4000;
const dataFile = path.join(__dirname, 'userData.json');
const sessions = new Set();
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

app.use(cors());
app.use(express.json());

async function readUsers() {
	return JSON.parse(await fs.readFile(dataFile, 'utf8'));
}

async function writeUsers(users) {
	await fs.writeFile(dataFile, `${JSON.stringify(users, null, 2)}\n`);
}

function requireAuth(request, response, next) {
	const token = request.get('authorization')?.replace(/^Bearer\s+/i, '');
	if (!token || !sessions.has(token)) {
		return response.status(401).json({ error: 'Please sign in to continue.' });
	}
	request.sessionToken = token;
	next();
}

app.get('/api/health', (request, response) => {
	response.json({ status: 'ok' });
});

app.post('/api/login', (request, response) => {
	const email = String(request.body?.email || '').trim().toLowerCase();
	const password = String(request.body?.password || '');
	if (email !== adminEmail || password !== adminPassword) {
		return response.status(401).json({ error: 'Email or password is incorrect.' });
	}

	const token = crypto.randomUUID();
	sessions.add(token);
	response.json({ token });
});

app.post('/api/logout', requireAuth, (request, response) => {
	sessions.delete(request.sessionToken);
	response.status(204).end();
});

app.get('/api/users', requireAuth, async (request, response, next) => {
	try {
		response.json(await readUsers());
	} catch (error) {
		next(error);
	}
});

app.post('/api/users', requireAuth, async (request, response, next) => {
	try {
		const { name, email, contact } = request.body || {};
		if (![name, email, contact].every((value) => typeof value === 'string' && value.trim())) {
			return response.status(400).json({ error: 'Name, email, and contact are required.' });
		}
		if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
			return response.status(400).json({ error: 'Enter a valid email address.' });
		}

		const users = await readUsers();
		const id = Math.max(0, ...users.map((user) => Number(user.id) || 0)) + 1;
		const user = { id, name: name.trim(), email: email.trim(), contact: contact.trim() };
		users.push(user);
		await writeUsers(users);
		response.status(201).json(user);
	} catch (error) {
		next(error);
	}
});

app.put('/api/users/:id', requireAuth, async (request, response, next) => {
	try {
		const id = Number(request.params.id);
		const { name, email, contact } = request.body || {};
		if (![name, email, contact].every((value) => typeof value === 'string' && value.trim())) {
			return response.status(400).json({ error: 'Name, email, and contact are required.' });
		}
		if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
			return response.status(400).json({ error: 'Enter a valid email address.' });
		}

		const users = await readUsers();
		const user = users.find((item) => item.id === id);
		if (!user) return response.status(404).json({ error: 'User not found.' });

		user.name = name.trim();
		user.email = email.trim();
		user.contact = contact.trim();
		await writeUsers(users);
		response.json(user);
	} catch (error) {
		next(error);
	}
});

app.delete('/api/users/:id', requireAuth, async (request, response, next) => {
	try {
		const id = Number(request.params.id);
		const users = await readUsers();
		const userIndex = users.findIndex((user) => user.id === id);
		if (userIndex === -1) return response.status(404).json({ error: 'User not found.' });

		users.splice(userIndex, 1);
		await writeUsers(users);
		response.status(204).end();
	} catch (error) {
		next(error);
	}
});

app.use((error, request, response, next) => {
	console.error(error);
	response.status(500).json({ error: 'The server could not complete the request.' });
});

app.listen(port, () => {
	console.log(`Userspace API is running at http://localhost:${port}`);
});
