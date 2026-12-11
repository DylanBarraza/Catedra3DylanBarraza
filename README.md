# Norte Salud - Cátedra III

## Autor
- Nombre: Dylan Barraza
- Asignatura: Introducción al Desarrollo Web / Móvil, Universidad Católica del Norte (Segundo Semestre 2026)

## Descripción
Aplicación móvil desarrollada en React Native con Expo para el centro médico ficticio Norte Salud. Resuelve el problema de tener que llamar por teléfono o ir presencialmente para pedir una hora, permitiendo a los pacientes revisar las especialidades disponibles, ver a los profesionales y agendar o cancelar sus consultas desde el celular.

Principales características:
- Pantalla principal con la información del centro médico, accesos rápidos y la próxima hora agendada.
- Listado con 5 especialidades y 10 profesionales (2 por especialidad), con filtro por área y búsqueda por nombre.
- Reserva de horas con selección de fecha, bloqueo automático de horarios ocupados y validación de datos del paciente (incluyendo RUT chileno).
- Vista de horas agendadas donde se pueden revisar las citas activas y cancelarlas para liberar el horario.
- Guardado local de las reservas en el dispositivo sin necesidad de backend.

## Tecnologías
- React Native y Expo
- TypeScript
- Expo Router (navegación con Tabs y Stack)
- Zustand para el estado global
- `@react-native-async-storage/async-storage` para persistencia local
- `@expo/vector-icons` (Ionicons) y `react-native-safe-area-context`

## Instalación
Se necesita tener instalado Node.js, npm y la app Expo Go en el teléfono.

1. Clonar el repositorio y entrar a la carpeta del proyecto:
   ```bash
   git clone [https://github.com/DylanBarraza/Catedra3DylanBarraza.git](https://github.com/DylanBarraza/Catedra3DylanBarraza.git)
   cd Catedra3DylanBarraza
   ```
2. Instalar las dependencias:
   ```bash
   npm install
   ```

## Ejecución
1. Levantar el servidor de desarrollo de Expo:
   ```bash
   npx expo start
   ```
   Si hay problemas de red local o firewall al conectar el teléfono, se puede iniciar con túnel:
   ```bash
   npx expo start --tunnel
   ```
2. Escanear el código QR desde Expo Go (Android) o desde la cámara (iOS).

### Persistencia en JSON
El proyecto no utiliza backend ni base de datos externa. Los datos iniciales se importan desde `src/data/db.json`, y el estado de las reservas se maneja con Zustand (`src/store/useReservasStore.ts`) usando el middleware `persist` junto con `AsyncStorage`. Cada vez que se crea o cancela una reserva, el listado se guarda localmente en formato JSON bajo la clave `norte-salud-reservas-v1`, por lo que los cambios y horarios ocupados se mantienen al cerrar y volver a abrir la app.

## Datos
El archivo `src/data/db.json` está organizado en cuatro bloques:
- `centroMedico`: datos básicos de la clínica (nombre, eslogan, dirección y horario de atención).
- `especialidades`: arreglo con 5 especialidades (Medicina General, Pediatría, Dermatología, Traumatología y Cardiología), cada una con `id`, `nombre`, `descripcion` e `icono`.
- `profesionales`: arreglo con 10 profesionales (2 por cada especialidad) que incluye `id`, `nombre`, `especialidadId`, `especialidad`, `imagen`, `descripcion`, `valorConsulta`, `box` y `horariosDisponibles`.
- `reservasIniciales`: arreglo con una hora médica de ejemplo precargada para poder probar desde el inicio la vista de próxima hora, el bloqueo de bloques horarios y la cancelación.

## Funcionalidades
- Inicio (`src/app/(tabs)/index.tsx`): muestra el nombre y datos del centro médico, un mensaje de bienvenida, la próxima hora médica confirmada (o un aviso con botón para agendar si no hay citas) y accesos directos a las especialidades y a las horas reservadas.
- Especialidades y profesionales (`src/app/(tabs)/especialidades.tsx`): muestra a los médicos en tarjetas (`ProfesionalCard`) con su foto, especialidad, box, descripción, valor de la consulta en CLP y el botón para reservar. Permite filtrar por especialidad y buscar por nombre sin distinguir tildes ni mayúsculas.
- Reserva de horas (`src/app/reservar/[id].tsx`): permite seleccionar una fecha (lunes a sábado) y un horario disponible. Si un bloque ya fue tomado para ese médico y día, queda deshabilitado y marcado como ocupado. Valida que no falten campos obligatorios, formatea y valida el RUT con Módulo 11 y muestra una alerta al confirmar.
- Mis horas (`src/app/(tabs)/reservas.tsx`): ordena cronológicamente las citas activas en tarjetas (`ReservaCard`), actualiza el contador de la barra inferior y pide confirmación antes de cancelar una reserva para evitar borrados por error, liberando el horario apenas se confirma.
- Diseño y accesibilidad: los colores, tamaños y espaciados están centralizados en `src/theme/index.ts`. Se cuidó el contraste, el tamaño táctil de los botones, el manejo de pantalla segura y teclado (`SafeAreaProvider`, `KeyboardAvoidingView`) y se agregaron propiedades de accesibilidad (`accessibilityLabel`, `accessibilityRole`, `accessibilityHint` y `accessibilityState`), junto con mensajes claros de error y confirmación.

## AI Disclosure
Durante el desarrollo utilicé Google Gemini como herramienta de consulta puntual en algunas partes del proyecto:
- Generar datos ficticios para llenar `src/data/db.json` (perfiles de médicos, descripciones y horarios de ejemplo).
- Consultar y resolver errores específicos de TypeScript (tipado en `FlatList` e iconos de `@expo/vector-icons`) y problemas de conexión con el túnel de Expo Go.
- Revisar propiedades de accesibilidad en React Native y estructurar este archivo `README.md`.

La implementación de las pantallas, la integración de la lógica, las decisiones de diseño y las pruebas en Expo Go fueron realizadas por el autor del proyecto.