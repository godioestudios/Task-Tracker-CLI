#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);	
const filePath = path.join(process.cwd(), "task.json");

const TASK_STATUS = Object.freeze({
    TODO: "todo",
    IN_PROGRESS: "in-progress",
    DONE: "done"
});

// PERSISTENCIA

function saveTasks(tasks) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2), "utf-8");
        return true;
    } catch (error) {
        throw new Error(`Error al guardar tareas: ${error.message}`);
    }
}

function loadTasks() {
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, "[]", "utf-8");
            return [];
        }

        const data = fs.readFileSync(filePath, "utf-8");

        if (!data.trim()) return [];

        const parsedTasks = JSON.parse(data);

        if (!Array.isArray(parsedTasks)) {
            throw new Error("El archivo debe contener un array de tareas");
        }

        return parsedTasks;

    } catch (error) {
        throw new Error(`Error al cargar tareas: ${error.message}`);
    }
}

// UTILIDADES

function createDate() {
    return new Date().toLocaleString("es-AR");
}

function validDescription(description) {
    return typeof description === "string" &&
        description.trim().length > 0;
}

function validStatus(status) {
    return Object.values(TASK_STATUS).includes(status);
}

function validId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

function findTask(id) {
    return tasks.find(task => task.id === id);
}

function filterTasks(status) {
    return tasks.filter(task => task.status === status);
}

function statusTask(list) {
    return list.map(task => {
        const status =
            task.status === TASK_STATUS.DONE ? "[x]" :
            task.status === TASK_STATUS.IN_PROGRESS ? "[-]" :
            "[ ]";

        return `${status} id:${task.id} ${task.description}`;
    });
}

// CREAR TAREA

function createTask(description, status = TASK_STATUS.TODO) {
    if (!validDescription(description)) {
        throw new Error("La descripción no es válida");
    }

    if (!validStatus(status)) {
        throw new Error("El estado de la tarea no es válido");
    }

    let id = Date.now();

    while (findTask(id)) {
        id++;
    }

    const date = createDate();

    const task = {
        id,
        description: description.trim(),
        status,
        createdAt: date,
        updatedAt: date
    };

    tasks.push(task);
    saveTasks(tasks);

    return task;
}

// ACTUALIZAR TAREA

function updateTask(id, status) {
    try {
        if (!validId(id)) {
            throw new Error("El ID debe ser un número entero válido");
        }

        const task = findTask(id);

        if (!task) {
            throw new Error("No se encontró la tarea");
        }

        if (!validStatus(status)) {
            throw new Error("El estado de la tarea no es válido");
        }

        const task_update = {
            ...task,
            status,
            updatedAt: createDate()
        };

        const updatedTasks = tasks.map(task =>
            task.id === id ? task_update : task
        );

        saveTasks(updatedTasks);
        tasks = updatedTasks;

        return task_update;

    } catch (error) {
        console.error(`Error al actualizar tarea: ${error.message}`);
        return false;
    }
}

// ELIMINAR TAREA

function deleteTask(id) {
    try {
        if (!validId(id)) {
            throw new Error("El ID debe ser un número entero válido");
        }

        const task = findTask(id);

        if (!task) {
            throw new Error("No se encontró la tarea");
        }

        const updatedTasks = tasks.filter(task => task.id !== id);

        saveTasks(updatedTasks);
        tasks = updatedTasks;

        return true;

    } catch (error) {
        console.error(`Error al eliminar tarea: ${error.message}`);
        return false;
    }
}

// INICIO DEL PROGRAMA

let tasks = [];

try {
    tasks = loadTasks();
} catch (error) {
    console.error(error.message);
    process.exit(1);
}

// CLI

const [comando, ...resto] = process.argv.slice(2);
const contenido = resto.join(" ").trim();

// AGREGAR

function add() {
    try {
        if (resto.length < 1 || resto.length > 2) {
            throw new Error('Uso: task add "Descripción" [estado]');
        }

        const [description, status = TASK_STATUS.TODO] = resto;

        if (!validDescription(description)) {
            throw new Error('Uso: task add "Descripción" [estado]');
        }

        if (!validStatus(status)) {
            throw new Error("El estado de la tarea no es válido");
        }

        createTask(description, status);
        console.log("Tarea creada correctamente");

        return true;

    } catch (error) {
        console.error(`Error al crear tarea: ${error.message}`);
        return false;
    }
}

// ACTUALIZAR

function update() {
    const id = Number(resto[0]);
    const status = resto[1];

    if (!validId(id) || !status || resto.length !== 2) {
        console.error("Uso: task update ID ESTADO");
        return false;
    }

    const result = updateTask(id, status);

    if (result) {
        console.log("Tarea actualizada correctamente");
        return true;
    }

    return false;
}

// ELIMINAR

function remove() {
    const id = Number(resto[0]);

    if (!validId(id) || resto.length !== 1) {
        console.error("Uso: task remove ID");
        return false;
    }

    const result = deleteTask(id);

    if (result) {
        console.log("Tarea eliminada correctamente");
        return true;
    }

    return false;
}

// LISTAR

function list() {
    let result = tasks;

    if (contenido === "not-done") {
        result = tasks.filter(task => task.status !== TASK_STATUS.DONE);

    } else if (contenido) {
        if (!validStatus(contenido)) {
            console.error("Estado inválido. Usa: todo, in-progress o done");
            process.exitCode = 1;
            return;
        }

        result = filterTasks(contenido);
    }

    if (result.length === 0) {
        console.log("No hay tareas para mostrar");
        return;
    }

    console.log(statusTask(result).join("\n"));
}

// HELP

function help() {
    console.log(`
Task Tracker CLI

Comandos:

  task add "Descripción" [estado]  Agregar tarea
  task list                    Listar todas las tareas
  task list todo               Listar pendientes
  task list in-progress        Listar en progreso
  task list done               Listar completadas
  task list not-done           Listar no completadas
  task update ID ESTADO        Actualizar estado
  task remove ID               Eliminar tarea
  task --help                  Mostrar ayuda

Estados:

  todo
  in-progress
  done
    `);
}

// EJECUCIÓN

if (comando === "add") {
    if (!add()) process.exitCode = 1;

} else if (comando === "list") {
    if (resto.length > 1) {
        console.error("Uso: task list [estado]");
        process.exitCode = 1;
    } else {
        list();
    }

} else if (comando === "update") {
    if (!update()) process.exitCode = 1;

} else if (comando === "remove") {
    if (!remove()) process.exitCode = 1;

} else if (comando === "--help" || comando === "-h") {
    help();

} else {
    console.error("Comando desconocido. Usa task --help para ver los comandos.");
    process.exitCode = 1;
}
