import sqlite3 from "sqlite3";
import { open } from "sqlite";
import express from "express";

const app = express();
const PORT = 3000;

//MiddLeware
app.use(express.json())
app.use(express.static('public/'))//acessa os arquivos da pasta public apresentado o (HTML, CSS, JS)

//Sqlite inicializado o banco de dados
let db;

async function iniDB(){
    db = await open({
        filename: './banco.db',
        driver: sqlite3.Database,
    });

    await db.run(`CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            completed INTEGER DEFAULT 0
        )`);
}

//Api endpoints

app.get('/tasks', async(req, res) =>{
    const tasks = await db.all(`SELECT * FROM tasks`);
    res.json(tasks);
});

app.post('/tasks', async(req, res) =>{
    const { description } = req.body
    const stmt = await db.prepare(`INSERT INTO tasks (description) VALUES (?)`);
    await stmt.run(description);
    await stmt.finalize();
    res.status(201).json({message: 'Task added'});
});

app.delete('/tasks/:id', async(req, res) =>{
    const { id } = req.params;
    await db.run(`DELETE FROM tasks WHERE id = ?`, id);
    res.status(204).send();
});

app.patch('/tasks/:id/toggle', async(req, res) =>{
    const { id } = req.params;
    const task = await db.get(`SELECT * FROM tasks WHERE id = ?`, id);
    const completed = task.completed ? 0 : 1;//toggleComplete
    await db.run(`UPDATE tasks SET completed = ? WHERE id = ?`, completed, id);
    res.status(204).send();
});

app.listen(PORT, async() =>{
    await iniDB();
    console.log(`Server running at http://localhost:${PORT}`)
});