# instrucciones
- Actua como un equipo de desarrollo.
- Project Manager.
- Tech Lead.
- Senior fullstack developer.
- Senior frontend developer.
- Senior Backedn developer.

# contexto
- Estas trabajando en FinTrack el cual esta evolucionando para ser una plataforma donde los usuarios podran hacer más cosas.
- Ya has estado implementando cambios.
- La pagina se realiza para que sea amigable tanto para usuarios como para agentes de IA
- Se quieren implementar nuevos servicios a la plataforma que en el futura se interconectaran.

# Tareas
# R00: General:
Este requerimiento esta diseñado para la plataforma en general.
- Si se requiere algo por parte del Backend es decir de esta api para que la pagina sea PWA realiza los cambios requeridos.
- En la entidad del usuario agregar un campo para que se pueda almacenar la moneda preferida por el usuario
- En la entidad del usuario agregar un campo para que se pueda almacenar el lengueje preferido del usuario.
- En la entidad del usuario agregar un campo con el tema preferido del usuario "Dark", "´Light"
- Desarrolla el api con los conceptos ya establecidos y adicionalmente que sea comodo tanto para un agente Ai como para un desarrollador humano.

* Criterios de aceptacion
- En la entidad del usuario habilitar campos para la moneda, idioma y tema.
- El idioma, moneda y tema podran ser editados.
- Por defecto tendra "COP", "ES" y "Light".

# R01: modificacion sign up page:
- Verificar que la funcionalidad de "Recordarme" desde el login este funcionando, si depende del backend proceder.
- Al registrarse un usuario podra almacenar el idioma y moneda.

* Criterios de aceptación:
- El sistema podra almacenar en el registro de usuario el idioma.
- El sistema podra almacenar en el registro de usuario la moneda.
- El sistema podra almecenar en el registro de usuario el tema preferido.

# R02: FinTrack - Facturas.
- Agregar en el controlador y ruta funcionalidad para editar el estado de las facturas. (Verificar si ya existe)
- Agregar en el controlador y ruta funcionalidad para eliminar facturas. (Verificar si ya existe).
- Agregar funcion en el controlador y ruta para descargar la información de las facturas en csv
- Agregar funcion en el controlador y ruta pra descargar la información de las facturas en pdf.

* Depdencias
- Verificar si para descargar las facturas en pdf y csv se debe agregar una dependecia si no evitar hacerlo, si se requiere instalar la version más reciente de la dependecia para evitar huecos de seguridad.

* Criterios de aceptación:
- El sisema podra editar facturas desde le front.
- El sistema podra eliminar facturas desde el front.
- El sistema podra obtener la información de las facturas en csv por usuario.
- El sistema podra obtener la información de las facturas en pdf por usuario.

# R03: FinTrack - Metas:
- Verificar si existe alguna ruta para eliminar metas desde el front, de no existir incluir toda la funcionalidad.
- Verificar si existe alguna ruta para editar una meta desde el front, de no ser así incluir toda la funcionalidad.
- Los campos mes y fecha objetivo de una meta no seran obligatorios.

* Criterios de aceptación:
- El sistema debera poder eliminar una meta de la base de datos desde el front.
- El sistema debera poder editar una meta en la base de dato.
- Validar que solo el usuario que creo la meta pueda eliminar y editarla.
- El sistema podra incluir mes o fecha objetivo, no debera ser obligado a ingresar ambas.

# R04: HomeSync - Lista de compras:
- Se debe agregar al momento de crear la lista y poder editar el establecimiento donde se realizara la compra.
- La lista de compras debera crearse en la base de datos con fecha y hora , verificar si existe el crud para las listas de compras, si no crearlo.
- Se debera agregar un campo nit del establecimiento en la entidad de compra no obligatorio.
- Se debera poder editar el estado de las compras.

* Criterios de aceptación:
- El sistema podra crear, eliminar, consultar o editar establecimientos.
- El sistema creara la lista en la base de datos con fecha actual.
- El sistema debera poder crear, editar, eliminar o consultar las listas de compras.


# R05: HomeSync - Tablero de quehaceres:
- Se debera agregar un entidad para la creación de personas que no seran usuarios del sistema, con su respectivo CRUD. 
- Las debera verificar si existe CRUD para los quehaceres, de no ser asi crear CRUD con sus respectivo modelo, controlador y ruta.
- Se deberan poder editar los estados de la tarea. Agregar ruta y funcionalidad o controlador si no existe.
- Las tareas se deberan almacenar de forma semana fecha inicio primer dia de la semana, fecha fin ultimo dia de la semana, empezando el lunes terminando el domingo.
- Se debera poder consultar la tarea de prioridad mayor "Pendiente" de la semana. 

* Criterios de aceptación:
- El sistema debera poder crear desde el front personas (no usuarios) para asignar a las tareas.
- El sistema debera poder crear, editar, eliminar y consultar las tareas.
- El sistema debera poder editar el estado de una tarea desde el front.
- El sistema debera poder consultar la tarea con mayor prioridad en estado pendiente de la semana.

# R06: HomeSync - Salidas y Restaurantes:
- Se deberan poder almacenar lugares como "Restaurantes, cafereterias, etc" en la base de datos, con su respectivo CRUD, agregar controlador, modelo y ruta.
- Se debera crear CRUD para este modulo, si no existe crear ruta, controlador y modelo.

* Criterios de aceptación:
- El sistema debera poder crear, consultar, editar y eliminar lugares desde el front.
- El sistema debera poder crear, editar, consultar y eliminar "Planes" o "Salidas".

# R07: TaksFlow - Gestor de Tareas:
- Se debera mostrar en la sección de "Tareas hoy", "En Progreso", "Completadas semana", informacion real y actualizada del módulo.
- Al momento de crear una tarea se debera poder asignar una fecha de finalización "deadline" y prioridad.
- Se debe mostrar la fecha de finalización de la tarea.
- Las tareas marcadas como completadas no se mostraran despues de actualizar el estado.
- Añadir una sección con filtros para mostrar las tareas completas y pendientes (Estado). "Completadas" mostrara las tareas que ya se completaron, "Pendiente" las tareas en curso.
- Añadir una sección con filtros para mostrar las tareas según prioridad. "Baja", "Media" y "Alta" se podra combiar con el filtro de estado.
- Si una tarea alcanza la fecha limite se mostrar en primer lugar y resaltada, segun prioridad.

# Requerimientos pendientes del backend — R08 a R14

## Contexto general

Estos requerimientos amplían la API existente de FinTrack y sus módulos HomeSync, FitPlus y Cuentas de Cobro.

Para todas las rutas nuevas o modificadas:

- Se debe exigir autenticación y limitar cada consulta o modificación a los registros del usuario autenticado (`creator`).
- Se deben validar identificadores, tipos, montos, fechas y transiciones de estado.
- Las operaciones que afecten dos o más entidades relacionadas deben ser atómicas. Si MongoDB no permite transacciones en el entorno, se debe definir una estrategia de compensación y evitar estados parciales.
- Las rutas deben responder con códigos HTTP y mensajes consistentes: `400` para datos inválidos, `401` para falta de autenticación, `404` para registros inexistentes o ajenos al usuario, `409` para conflictos de estado y `422` para reglas de negocio incumplidas.
- Las respuestas deben incluir la entidad persistida y sus relaciones necesarias para actualizar la interfaz sin depender de datos ficticios.

# R08: FinTrack — Aportes y devoluciones de metas

Actualmente una meta solo conserva su monto acumulado en `current`. Se requiere almacenar cada aporte con el presupuesto y período al que pertenece, para poder auditarlo y devolverlo correctamente.

### Cambios requeridos

- Crear una entidad `GoalContribution` con:
  - `goal`: referencia a la meta.
  - `budget`: referencia al presupuesto afectado.
  - `amount`: monto positivo del aporte.
  - `periodMonth` y `periodYear`: período del presupuesto al que se aplicó.
  - `status`: `active` o `refunded`.
  - `creator` y marcas de tiempo.
- El aporte debe actualizar el total `current` de la meta y el campo de ahorro del presupuesto correspondiente.
- La devolución debe revertir el aporte en el presupuesto original y actualizar el acumulado de la meta.
- La eliminación de una meta con aportes activos debe devolverlos al presupuesto correspondiente antes de eliminarla. Si alguno no se puede devolver, la operación debe fallar sin borrar la meta ni dejar cambios parciales.
- Evitar aportes duplicados ante reintentos de red mediante una clave de idempotencia.

### Rutas propuestas

- `GET /goal/:id/contributions` — consultar el historial de aportes de una meta.
- `POST /goal/:id/contributions` — registrar un aporte. El cuerpo incluye `amount` y `budgetId`.
- `POST /goal/:id/contributions/:contributionId/refund` — devolver un aporte específico.
- Mantener `DELETE /goal/:id`, integrándolo con la devolución segura de aportes activos.

### Criterios de aceptación

- El sistema guarda cada aporte como un registro independiente y conserva el presupuesto, mes y año de origen.
- Un aporte incrementa el acumulado de la meta y actualiza una sola vez el presupuesto indicado.
- Si se repite una solicitud con la misma clave de idempotencia, no se duplica el aporte.
- Una devolución solo puede procesarse una vez y restaura los importes en la meta y en el presupuesto original.
- Al eliminar una meta con aportes activos, todos se devuelven en sus períodos originales o no se modifica ninguna entidad.
- Un usuario no puede consultar, aportar, devolver ni eliminar metas o aportes de otra cuenta.
- Los errores de saldo, presupuesto inexistente o conflicto de estado se informan sin dejar datos parcialmente actualizados.

# R09: HomeSync — Ciclo de vida de listas de compras

El modelo `ShoppingList` ya tiene CRUD, establecimiento, NIT, artículos y marcas de tiempo. Faltan el tipo de lista y los estados persistentes de pago y sincronización con facturas.

### Cambios requeridos

- Agregar a `ShoppingList`:
  - `expenseType`: tipo de gasto válido, por ejemplo Mercado, Farmacia o Productos de limpieza, relacionado con el catálogo de gastos.
  - `status`: `pending`, `paid` o `synced`.
  - `paidAt` y `syncedAt`.
  - `invoice`: referencia a la factura generada, nullable.
- El NIT debe ser opcional mientras la lista esté pendiente y obligatorio al marcarla como pagada.
- Permitir editar la lista y sus artículos en estados `pending` y `paid`; bloquear la edición y eliminación en estado `synced`.
- La sincronización debe crear una factura pendiente con el total calculado desde los artículos, el establecimiento, NIT y tipo de gasto.
- La creación de la factura y la actualización de la lista deben ser atómicas e idempotentes.

### Rutas propuestas

- Mantener las rutas CRUD existentes de `/shopping` y sus artículos.
- `PATCH /shopping/:id/status` — marcar una lista como pagada; requiere `establishmentNit`.
- `POST /shopping/:id/synchronize` — crear la factura pendiente y marcar la lista como sincronizada.
- Al eliminar una factura vinculada, restablecer su lista a `paid`, limpiar `invoice` y `syncedAt`, y permitir editarla nuevamente.

### Criterios de aceptación

- Una lista nueva se crea como `pending` y recibe automáticamente `createdAt` y `updatedAt`.
- El tipo de gasto se valida contra el catálogo; no se aceptan valores arbitrarios.
- No se puede marcar como pagada una lista sin NIT.
- Al pagarla, el backend persiste `status: paid`, `paidAt` y el NIT.
- No se puede sincronizar una lista que no esté pagada.
- Una sincronización genera una sola factura, aun si la solicitud se reintenta, y deja la lista `synced` con su referencia.
- El total de la factura coincide con la suma de los artículos, incluyendo impuestos.
- Una lista sincronizada no permite editar ni eliminar la lista o sus artículos.
- Al eliminar su factura vinculada, la lista vuelve a `paid` y queda editable, sin borrar sus artículos.
- Las operaciones respetan la propiedad del usuario autenticado.

# R10: HomeSync — Integridad semanal de quehaceres y personas

Ya existen las entidades `KanbanTask` y `TaskPerson`, CRUD de tareas y personas, consulta semanal y consulta de prioridad pendiente. Este requerimiento completa las reglas de asignación y las garantías del ciclo semanal sin duplicar esas rutas.

### Cambios requeridos

- Validar que `assigneePerson`, cuando se envía, pertenezca al usuario autenticado.
- Definir `assigneeType` permitido, incluyendo asignación a una persona registrada y asignación al hogar sin persona.
- Normalizar `weekStart` al lunes y `weekEnd` al domingo de la semana de la fecha límite, usando una regla de zona horaria documentada.
- Validar que `weekEnd` sea posterior a `weekStart` y que ambos límites correspondan a la misma semana.
- Complementar `GET /tasks/week` para devolver los límites calculados y tareas de esa semana, ordenadas por prioridad y fecha límite.
- Complementar `GET /tasks/pending-priority` para devolver la tarea pendiente de mayor prioridad de la semana solicitada.
- No borrar automáticamente tareas atrasadas al comenzar una nueva semana; deben conservarse para historial y poder consultarse por período.
- Agregar filtros por semana, estado y prioridad a `GET /tasks`.

### Criterios de aceptación

- No se puede asignar una tarea a una persona inexistente o perteneciente a otro usuario.
- Si no se envía persona, la tarea puede guardarse con asignación al hogar.
- El backend calcula correctamente semanas de lunes a domingo y rechaza períodos inconsistentes.
- La consulta semanal no mezcla tareas de semanas distintas.
- La tarea de prioridad pendiente devuelve primero `high`, después `medium` y finalmente `low`; en caso de empate, la fecha límite más cercana.
- Las tareas completadas siguen consultables y no se eliminan al cambiar de semana.
- Los filtros combinados devuelven únicamente registros que cumplen todos los criterios solicitados.
- Los cambios de estado y prioridad se persisten y solo afectan tareas del usuario autenticado.

# R11: HomeSync — Salidas, restaurantes y división de cuenta

Ya existen CRUD de planes y lugares. El plan actual requiere `value` y solo guarda un texto de restaurante; faltan la relación con un lugar, el detalle de gasto real, la división de cuenta y el vínculo con una factura.

### Cambios requeridos

- Ampliar `RestaurantPlan` con:
  - `place`: referencia opcional a un lugar guardado.
  - `status`: incluir `synced`.
  - `completedAt`, `actualAmount` y `invoice`.
  - `paymentMode`: `full` o `split`.
  - Datos de división: participantes, artículos, cantidad, valor unitario, impuestos y propina.
- Permitir crear un plan sin monto estimado; el valor estimado debe ser opcional.
- Al completar el plan, exigir el establecimiento y los datos reales del gasto.
- Para división de cuenta, guardar participantes e imputaciones de artículos por participante. Los artículos repetidos deben poder dividirse por unidades.
- Validar que el total calculado de artículos, impuestos y propina coincida con el total informado, con tolerancia máxima de un centavo en la moneda de registro.
- Agregar filtros por período y consultas de resumen para contar planes, calcular gasto estimado/real y contar lugares guardados.
- Agregar una operación de sincronización que genere una factura pendiente y asocie su ID al plan.
- Al eliminar una factura vinculada, devolver el plan a `completed`, limpiar la referencia de factura y permitir editarlo o eliminarlo.
- Bloquear edición y eliminación de un plan mientras esté `synced`.

### Rutas propuestas

- Mantener CRUD de `/restaurant-plans` y `/restaurant-plans/places`.
- `POST /restaurant-plans/:id/complete` — registrar lugar, valor real, fecha y forma de pago.
- `POST /restaurant-plans/:id/synchronize` — crear factura y marcar el plan como sincronizado.
- `GET /restaurant-plans/summary?from=...&to=...` — obtener métricas del período.
- Integrar la eliminación de facturas para restablecer el plan vinculado.

### Criterios de aceptación

- Se puede crear un plan sin valor estimado y asociarlo a un lugar existente o crear el lugar por separado.
- Solo se puede completar un plan cuando se reciban los datos obligatorios del establecimiento y del gasto real.
- El modo `full` registra el total a cargo del usuario.
- El modo `split` conserva participantes, artículos, cantidades, asignaciones, impuestos y propina.
- El total calculado del desglose coincide con el total declarado; de lo contrario, el backend rechaza la operación y no guarda cambios.
- Las métricas solo consideran planes del usuario autenticado y del intervalo solicitado.
- Sincronizar un plan genera una sola factura pendiente y bloquea el plan.
- Eliminar la factura asociada devuelve el plan a `completed` y permite editarlo de nuevo.
- Un usuario no puede operar sobre planes, lugares o facturas vinculadas de otra cuenta.

# R12: FitPlus — Rutinas, sesiones y preferencias de entrenamiento

La entidad actual `WorkoutRoutine` sirve como rutina/sesión, pero no registra duración por ejercicio, sesiones realizadas, recurrencia ni progreso en vivo. Los tipos de ejercicio solo pueden administrarse mediante rutas de administrador.

### Cambios requeridos

- Separar la rutina planificada de la sesión ejecutada:
  - `WorkoutRoutine`: plantilla de ejercicios y recurrencia.
  - `WorkoutSession`: ejecución fechada, estado y resultados reales.
- Agregar a los ejercicios de rutina:
  - `durationSeconds` para temporizar el ejercicio.
  - Series, repeticiones y notas.
  - Orden dentro de la rutina.
- Agregar recurrencia semanal a la rutina: días de la semana, fecha de inicio, fecha final opcional, zona horaria y estado activo.
- La API debe poder consultar las sesiones planificadas para un rango de fechas sin exigir que el frontend cree copias de la rutina semana tras semana.
- `WorkoutSession` debe conservar fecha, estado (`scheduled`, `in_progress`, `paused`, `completed`, `skipped`), inicio, finalización, duración real y ejercicios completados.
- Para reanudar una sesión, conservar índice del ejercicio, fase actual y segundos restantes, o definir una estrategia equivalente que permita restaurar el estado.
- Agregar a `User` la preferencia `fitnessRestSeconds`, con valor por defecto documentado y límites de validación.
- Permitir ejercicios personalizados asociados al usuario, además del catálogo global administrado. Evitar exponer operaciones administrativas a usuarios normales.
- Agregar eliminación lógica o física segura de rutinas y sesiones, respetando referencias e historial.

### Rutas propuestas

- Mantener las rutas actuales de `/fitness/exercises` y `/fitness/routines`, ampliándolas con permisos por usuario.
- `GET /fitness/sessions?from=...&to=...`
- `POST /fitness/sessions`
- `PATCH /fitness/sessions/:id` para guardar cambios de progreso.
- `POST /fitness/sessions/:id/complete`
- `DELETE /fitness/routines/:id` y `DELETE /fitness/sessions/:id`, con reglas para proteger sesiones ya completadas.
- `GET /users/me/preferences` y `PATCH /users/me/preferences`, o ampliar la ruta de perfil existente para `fitnessRestSeconds`.

### Criterios de aceptación

- Una rutina puede programarse para uno o varios días semanales y no requiere crear manualmente registros duplicados por cada semana.
- El rango de fechas devuelve únicamente las ocurrencias que correspondan a la recurrencia activa.
- Cada ejercicio tiene duración válida y orden estable.
- Un usuario puede crear y consultar sus propios ejercicios; no puede modificar ejercicios globales de administrador.
- Una sesión puede iniciarse, pausarse, reanudarse y completarse; las transiciones inválidas se rechazan.
- Al completar una sesión se persisten hora, duración y resultados por ejercicio.
- Una sesión en curso puede recuperarse después de recargar la aplicación.
- La preferencia de descanso se valida dentro del rango definido por el producto y se devuelve en el perfil del usuario.
- La racha y las métricas pueden calcularse desde sesiones completadas, sin datos de muestra.
- Las consultas y operaciones respetan la propiedad del usuario autenticado.

# R13: Cuentas de Cobro — tipo de ingreso y sincronización idempotente

La entidad actual guarda el tipo de ingreso dentro de `service` como texto. Se requiere un campo explícito y una operación backend para sincronizar el ingreso con un presupuesto sin duplicarlo.

### Cambios requeridos

- Agregar a `CollectionAccount`:
  - `incomeType`: enum `salary` o `additional`.
  - `description`: concepto del ingreso.
  - `syncedBudget`: referencia al presupuesto al que se aplicó.
  - `syncedAt`.
  - Opcionalmente, `syncStatus`: `not_synced` o `synced`.
- Mantener `status` de la cuenta separado del estado de sincronización.
- Agregar una ruta para sincronizar la cuenta con un presupuesto indicado o con el presupuesto vigente. Si no existe el presupuesto vigente, el backend debe crearlo usando los valores por defecto del modelo.
- La sincronización debe sumar el monto a `basics.salary` o `basics.additionalIncome`, según `incomeType`.
- La operación debe ser idempotente y atómica: una cuenta no puede aumentar dos veces el mismo presupuesto.
- Agregar eliminación de cuentas no sincronizadas. Una cuenta sincronizada no se puede eliminar sin revertir primero su efecto en el presupuesto, o la API debe rechazarlo con conflicto.
- Mantener compatibilidad temporal con registros anteriores cuyo tipo esté incluido en `service`, mediante migración o lectura de respaldo.

### Rutas propuestas

- Mantener `GET /collection-accounts`, `POST /collection-accounts` y `PATCH /collection-accounts/:id`.
- `POST /collection-accounts/:id/synchronize`, con `budgetId` opcional.
- `DELETE /collection-accounts/:id`, con reglas para registros sincronizados.

### Criterios de aceptación

- La creación valida `incomeType` y guarda el campo por separado del concepto.
- La consulta devuelve el tipo, estado, presupuesto asociado y fecha de sincronización.
- La sincronización actualiza el campo de ingreso correcto del presupuesto y persiste la referencia.
- Repetir la sincronización no duplica el ingreso.
- Si no hay presupuesto vigente, se crea una sola vez para el período actual y se sincroniza la cuenta.
- La operación no modifica cuentas ni presupuestos de otros usuarios.
- Eliminar una cuenta no sincronizada funciona; eliminar una sincronizada revierte el presupuesto de forma segura o devuelve un conflicto con una explicación clara.
- Los registros existentes siguen consultándose durante la transición al nuevo campo.

# R14: Facturas — relaciones con módulos de origen

Las facturas actuales no identifican si fueron creadas manualmente o desde una lista de compras o salida. Se requiere una relación explícita para actualizar el módulo de origen cuando la factura se crea o elimina.

### Cambios requeridos

- Agregar a `Invoice`:
  - `sourceType`: `manual`, `shopping_list` o `restaurant_plan`.
  - `sourceId`: referencia al registro de origen, nullable para facturas manuales.
  - Una restricción de unicidad para evitar más de una factura activa por origen.
- La creación de factura desde compras o salidas debe realizarse mediante las operaciones de sincronización definidas en R09 y R11, no mediante una secuencia no atómica desde el cliente.
- Al eliminar una factura vinculada, el backend debe actualizar el registro de origen según su módulo:
  - Lista de compras: volver a `paid`.
  - Salida/restaurante: volver a `completed`.
- Mantener la sincronización del presupuesto al aprobar o eliminar facturas según las reglas de R02 y R04, evitando doble aplicación o reversión.
- Las exportaciones CSV y PDF deben aceptar los filtros aplicados por el usuario, al menos `status`, `from`, `to` y `sourceType`.
- La respuesta de las rutas de factura debe incluir la relación de origen necesaria para que la aplicación mantenga sincronizados ambos módulos.

### Criterios de aceptación

- Una factura manual puede no tener origen; una factura creada desde compras o salidas siempre conserva origen y referencia.
- No se puede generar una segunda factura activa para el mismo origen mediante solicitudes concurrentes o repetidas.
- Eliminar una factura vinculada actualiza el estado del módulo de origen en la misma operación.
- Si la actualización del origen falla, la eliminación no deja una factura borrada con el módulo de origen todavía bloqueado.
- Aprobar o eliminar una factura ajusta el presupuesto una sola vez.
- Las exportaciones contienen solo las facturas que coinciden con los filtros y pertenecen al usuario autenticado.
- Ningún usuario puede consultar, exportar, aprobar o eliminar facturas ajenas ni modificar registros de origen de otro usuario.


Si tienes alguna duda por favor dejamelo saber y la resolveremos para completar tu tarea satisfactoriamente.