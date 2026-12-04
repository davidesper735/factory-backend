// Cada función "error..." devuelve un mensaje si el dato está mal,
// o un texto vacío ("") si el dato está bien.

export const ESTADOS = ["Recibido", "En diagnostico", "En reparacion", "Listo", "Entregado"];

export const CAMPOS_ORDEN = ["cliente", "cedula", "telefono", "equipo", "falla", "diagnostico", "estado"];

function textoVacio(valor) {
    return typeof valor !== "string" || valor.trim() === "";
}

function errorCliente(cliente) {
    if (textoVacio(cliente)) {
        return "El nombre del cliente es obligatorio";
    }
    if (cliente.length > 100) {
        return "El nombre no puede pasar de 100 caracteres";
    }
    return "";
}

function errorCedula(cedula) {
    if (textoVacio(cedula)) {
        return "La cédula es obligatoria";
    }
    if (!/^[0-9]{5,12}$/.test(cedula)) {
        return "La cédula debe tener solo números (de 5 a 12 dígitos)";
    }
    return "";
}

function errorTelefono(telefono) {
    if (textoVacio(telefono)) {
        return "El teléfono es obligatorio";
    }
    if (!/^[0-9]{7,15}$/.test(telefono)) {
        return "El teléfono debe tener solo números (de 7 a 15 dígitos)";
    }
    return "";
}

function errorEquipo(equipo) {
    if (textoVacio(equipo)) {
        return "El equipo es obligatorio";
    }
    if (equipo.length > 100) {
        return "El equipo no puede pasar de 100 caracteres";
    }
    return "";
}

function errorFalla(falla) {
    if (textoVacio(falla)) {
        return "La falla es obligatoria";
    }
    if (falla.length > 255) {
        return "La falla no puede pasar de 255 caracteres";
    }
    return "";
}

// El diagnóstico puede ir vacío (aún no se ha revisado el equipo)
function errorDiagnostico(diagnostico) {
    if (typeof diagnostico !== "string") {
        return "El diagnóstico debe ser texto";
    }
    if (diagnostico.length > 500) {
        return "El diagnóstico no puede pasar de 500 caracteres";
    }
    return "";
}

function errorEstado(estado) {
    if (!ESTADOS.includes(estado)) {
        return "El estado debe ser uno de: " + ESTADOS.join(", ");
    }
    return "";
}

function errorEmail(email) {
    if (textoVacio(email)) {
        return "El email es obligatorio";
    }
    if (!email.includes("@") || !email.includes(".")) {
        return "El email no es válido";
    }
    return "";
}

function errorClave(password) {
    if (typeof password !== "string" || password === "") {
        return "La clave es obligatoria";
    }
    if (password.length < 6) {
        return "La clave debe tener mínimo 6 caracteres";
    }
    return "";
}

function errorNumeroOrden(orden) {
    if (textoVacio(orden)) {
        return "El número de orden es obligatorio";
    }
    if (!/^[0-9]+$/.test(orden)) {
        return "El número de orden debe ser un número";
    }
    return "";
}

// ---------- Las que usan las rutas ----------
// Devuelven un objeto con un error por campo, por ejemplo:
// { cliente: "El nombre del cliente es obligatorio", cedula: "La cédula es obligatoria" }
// Si todo está bien, devuelven un objeto vacío {}

// Lista de reglas: cada campo con la función que lo revisa
const REGLAS_ORDEN = [
    { campo: "cliente", revisar: errorCliente },
    { campo: "cedula", revisar: errorCedula },
    { campo: "telefono", revisar: errorTelefono },
    { campo: "equipo", revisar: errorEquipo },
    { campo: "falla", revisar: errorFalla },
    { campo: "diagnostico", revisar: errorDiagnostico },
    { campo: "estado", revisar: errorEstado }
];

// parcial = true  -> solo revisa los campos que llegaron (PATCH)
// parcial = false -> revisa todos los campos (POST y PUT)
export function validarOrden(datos, parcial) {
    const errores = {};

    for (let i = 0; i < REGLAS_ORDEN.length; i++) {
        const regla = REGLAS_ORDEN[i];
        const valor = datos[regla.campo];

        if (parcial && valor === undefined) {
            continue;
        }

        const mensaje = regla.revisar(valor);
        if (mensaje !== "") {
            errores[regla.campo] = mensaje;
        }
    }

    return errores;
}

export function validarConsulta(datos) {
    const errores = {};

    const mensajeCedula = errorCedula(datos.cedula);
    if (mensajeCedula !== "") {
        errores.cedula = mensajeCedula;
    }

    const mensajeOrden = errorNumeroOrden(datos.orden);
    if (mensajeOrden !== "") {
        errores.orden = mensajeOrden;
    }

    return errores;
}

export function validarRegistro(datos) {
    const errores = {};

    const mensajeEmail = errorEmail(datos.email);
    if (mensajeEmail !== "") {
        errores.email = mensajeEmail;
    }

    const mensajeClave = errorClave(datos.password);
    if (mensajeClave !== "") {
        errores.password = mensajeClave;
    }

    return errores;
}

// En el login solo pedimos que los campos no estén vacíos
export function validarLogin(datos) {
    const errores = {};

    if (textoVacio(datos.email)) {
        errores.email = "El email es obligatorio";
    }
    if (typeof datos.password !== "string" || datos.password === "") {
        errores.password = "La clave es obligatoria";
    }

    return errores;
}

export function hayErrores(errores) {
    return Object.keys(errores).length > 0;
}
