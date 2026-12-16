# Veredicto — Task Tracker CLI

## Resultado

**Cumple parcialmente (~60%).** La base funciona (CLI con argumentos posicionales, persistencia en JSON con `fs` nativo, sin dependencias externas), pero faltan requisitos funcionales explícitos y hay problemas de manejo de errores.

## Requisitos funcionales

| Requisito | Estado | Observación |
|---|---|---|
| Añadir tarea | ✅ | `add "desc"` funciona; valida descripción vacía. |
| Actualizar tarea | ⚠️ Parcial | `update` solo cambia el **estado**, no la descripción. El mensaje de uso habla de "contenido", lo que confunde. |
| Eliminar tarea | ✅ | `remove <id>` funciona. |
| Marcar en progreso / terminada | ✅ | Vía `update <id> in-progress` / `update <id> done`. Funciona, pero no es descubrible. |
| Listar todas | ✅ | Muestra `[ ]`, `[-]`, `[x]`, pero **no muestra los IDs**. |
| Listar terminadas | ❌ | No existe. |
| Listar no terminadas | ❌ | No existe. |
| Listar en curso | ❌ | No existe. |

**Problema grave de usabilidad:** el `list` no imprime el `id`, y `update`/`remove` lo necesitan. Hoy el usuario tiene que abrir `task.json` para averiguarlo. Los IDs son `Date.now()` (números largos tipo `1797034151149`), incómodos de recordar.

## Restricciones

| Restricción | Estado | Observación |
|---|---|---|
| CLI con argumentos posicionales | ✅ | Usa `process.argv.slice(2)`. |
| JSON en el directorio actual | ⚠️ | Usa `__dirname` (carpeta del script), no `process.cwd()`. Si ejecutás `node ruta/main.js` desde otra carpeta, el JSON se crea junto al script, no donde estás parado. |
| JSON se crea si no existe | ✅ | `loadTasks` lo crea con `[]`. |
| Módulo nativo de archivos | ✅ | Solo `fs`, `path`, `url`. |
| Sin librerías/frameworks externos | ✅ | `package.json` sin `dependencies`. |
| Manejo de errores y casos límite | ⚠️ | Ver abajo. |

## Problemas de manejo de errores y casos límite

1. **Comando desconocido silencioso**: `node main.js foo` no imprime nada y sale con código `0`. Debería mostrar ayuda/error y salir con código distinto de 0.
2. **Códigos de salida inconsistentes**: si falla `createTask`, `updateTask` o `deleteTask` (ID inexistente, error al guardar, etc.), se imprime el error pero el proceso termina con código `0`. Solo los errores de uso ponen `process.exitCode = 1`.
3. **`update` solo permite estado**: no podés corregir la descripción de una tarea. El requisito dice "actualizar tareas", que normalmente incluye descripción y/o estado.
4. **`list` vacío** imprime una línea en blanco en vez de un mensaje tipo "No hay tareas".
5. **Colisión de IDs**: `Date.now()` puede repetirse si se crean dos tareas en el mismo milisegundo (raro, pero posible).
6. **Fechas no ISO**: `toLocaleString("es-AR")` es dependiente del locale y del formato de sistema; para persistencia conviene algo estándar, aunque no es requisito.
7. **Detalles menores**: mensajes de uso dicen `note ...` en vez del nombre real de la app; `remove` con ID inválido dice "Uso: id no encontrado"; el JSON versionado tiene datos de prueba (`test`, `test-1`, `test-update`).

## Lo que sí está bien

- Valida descripción vacía, estado válido, archivo JSON corrupto o que no sea un array.
- Crea el archivo automáticamente y maneja archivo vacío.
- Separación razonable en funciones (`loadTasks`, `saveTasks`, `createTask`, etc.).
- ESM correcto con `"type": "module"`.

## Próximos pasos sugeridos (en orden)

1. Agregar filtros de listado (`list done`, `list todo`, `list in-progress` o similar) — es el bloque de requisitos faltante más grande.
2. Mostrar el `id` en el listado.
3. Permitir actualizar descripción y estado.
4. Definir comportamiento para comando desconocido y unificar códigos de salida en errores.
5. Decidir si el JSON va en `__dirname` o en `process.cwd()`.

---

_Análisis hecho solo leyendo el código y probando `list`, comando desconocido y `update` sin argumentos. No se ejecutaron comandos que modifiquen `task.json` ni se verificó la ejecución desde otro directorio._
