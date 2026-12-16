
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "task.json");


const TASK_STATUS = Object.freeze({
    TODO: "todo",
    IN_PROGRESS: "in-progress",
    DONE: "done"
});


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

        if (!data.trim()) {
            return [];
        }

        const parsedTasks = JSON.parse(data);

        if (!Array.isArray(parsedTasks)) {
            throw new Error("El archivo debe contener un array de tareas");
        }

        return parsedTasks;

    } catch (error) {
        throw new Error(`Error al cargar tareas: ${error.message}`);
    }
}


function createDate() {
    return new Date().toLocaleString("es-AR");
}


function validDescription(description) {
    return typeof description === "string" && description.trim().length > 0;
}


function validStatus(status) {
    return Object.values(TASK_STATUS).includes(status);
}


function findTask(id) {
    return tasks.find(task => task.id === id);
}


function filterTasks(status) {
    return tasks.filter(task => task.status === status);
}


function statusTask() {
    return tasks.map(task => {
        const status =
            task.status === TASK_STATUS.DONE ? "[x]" :
            task.status === TASK_STATUS.IN_PROGRESS ? "[-]" :
            "[ ]";

        return `${status} ${task.description}`;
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


        const task = {
            id: Date.now(),
            description: description.trim(),
            status: status,
            createdAt: createDate(),
            updatedAt: createDate()
        }

        let posible_id = Date.now()
        while(findTask(posible_id)){
            posible_id++
        }

        tasks.push(task)

        saveTasks(tasks)

        return task

}


// ACTUALIZAR TAREA

function updateTask(id, status) {
    try {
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

        tasks = tasks.map(task =>
            task.id === id ? task_update : task
        );

        saveTasks(tasks);

        return task_update;

    } catch (error) {
        console.error(`Error al actualizar tarea: ${error.message}`);
        return false;
    }
}


// ELIMINAR TAREA

function deleteTask(id) {
    try {
        const task = findTask(id);

        if (!task) {
            throw new Error("No se encontró la tarea");
        }

        tasks = tasks.filter(task => task.id !== id);

        saveTasks(tasks);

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


// EJECUCIÓN



const [comando, ...resto] = process.argv.slice(2)
const contenido = resto.join(' ').trim()


function add (contenido){
	try{
        if(contenido){
		return createTask(contenido);
	    }

	if (!contenido){
	console.error('Uso: note add "Descripcion"')
	process.exitCode = 1

	return 
    }
    
    } 
    catch (error) {
        console.error(`Error al crear la tarea: ${error.message}`);
        return false;
    }
}

function update(){
	const id = Number(resto[0])
	const contenido = resto[1]
	if(id && contenido){
		return updateTask(id,contenido);
	}
	if (!contenido){
	console.error('Uso: note update "id nota y contenido"')
	process.exitCode = 1
	return 
}
}


function remove(){
	const id = Number(resto[0])
	if (id){
		return deleteTask(id)
	}
	if (!id){
	console.error('Uso: id no encontrado ')
	process.exitCode = 1
	return 
}

}


if(comando == "add"){
	 add(contenido) && console.log("Tarea Creada") 
		
}

if(comando === "list"){
	console.log(statusTask().join("\n"))
}

if(comando === "update"){
	update() 
}

if (comando === "remove"){
	remove() && console.log("Tarea eliminada") 
}

