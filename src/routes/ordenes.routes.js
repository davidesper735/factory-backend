import express from "express";
import { db } from "../db.js";
import { verificarToken, soloAdmin } from "../middlewares/auth.middleware.js";
import { ESTADOS, CAMPOS_ORDEN, validarOrden, hayErrores } from "../validaciones.js";

export const ordenesRouter = express.Router();

// Saca del cuerpo de la petición solo los campos de una orden
function tomarDatos(cuerpo) {
    const datos = {};
    for (let i = 0; i < CAMPOS_ORDEN.length; i++) {
        const campo = CAMPOS_ORDEN[i];
        datos[campo] = cuerpo[campo];
    }
    return datos;
}

// Un id es válido si es un número entero mayor que 0 (así /ordenes/abc responde 404 y no un error)
function idInvalido(id) {
    return !Number.isInteger(id) || id < 1;
}

// Busca una orden por id. Devuelve la orden, o undefined si no existe
async function buscarOrden(id) {
    const resultado = await db.query("SELECT * FROM ordenes WHERE id = ?", [id]);
    return resultado[0][0];
}

// Guarda en la base todos los campos de la orden (lo usan PUT y PATCH)
async function guardarOrden(id, orden) {
    await db.query(
        "UPDATE ordenes SET cliente = ?, cedula = ?, telefono = ?, equipo = ?, falla = ?, diagnostico = ?, estado = ? WHERE id = ?",
        [orden.cliente, orden.cedula, orden.telefono, orden.equipo, orden.falla, orden.diagnostico, orden.estado, id]
    );
}

// GET /ordenes  (requiere token; opcional: ?estado=Listo&buscar=laura)
ordenesRouter.get("/", verificarToken, async function (req, res) {
    try {
        const estado = req.query.estado;
        const buscar = req.query.buscar;
        const condiciones = [];
        const valores = [];

        if (estado !== undefined) {
            if (!ESTADOS.includes(estado)) {
                return res.status(400).json({ errores: { estado: "El estado debe ser uno de: " + ESTADOS.join(", ") } });
            }
            condiciones.push("estado = ?");
            valores.push(estado);
        }

        if (typeof buscar === "string" && buscar.trim() !== "") {
            const patron = "%" + buscar.trim() + "%";
            condiciones.push("(cliente LIKE ? OR cedula LIKE ? OR equipo LIKE ? OR CAST(id AS CHAR) LIKE ?)");
            valores.push(patron, patron, patron, patron);
        }

        let sql = "SELECT * FROM ordenes";
        if (condiciones.length > 0) {
            sql = sql + " WHERE " + condiciones.join(" AND ");
        }
        sql = sql + " ORDER BY id DESC";

        const resultado = await db.query(sql, valores);
        res.status(200).json(resultado[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// GET /ordenes/:id  (requiere token)
ordenesRouter.get("/:id", verificarToken, async function (req, res) {
    try {
        const id = Number(req.params.id);
        if (idInvalido(id)) {
            return res.status(404).json({ error: "No existe" });
        }

        const orden = await buscarOrden(id);
        if (orden === undefined) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(200).json(orden);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /ordenes  (requiere token)
ordenesRouter.post("/", verificarToken, async function (req, res) {
    try {
        const datos = tomarDatos(req.body);

        // El diagnóstico y el estado son opcionales al crear
        if (datos.diagnostico === undefined) {
            datos.diagnostico = "";
        }
        if (datos.estado === undefined) {
            datos.estado = "Recibido";
        }

        const errores = validarOrden(datos, false);
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        const resultado = await db.query(
            "INSERT INTO ordenes (cliente, cedula, telefono, equipo, falla, diagnostico, estado) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [datos.cliente, datos.cedula, datos.telefono, datos.equipo, datos.falla, datos.diagnostico, datos.estado]
        );

        const nueva = await buscarOrden(resultado[0].insertId);
        res.status(201).json(nueva);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PUT /ordenes/:id  (requiere token, reemplaza todos los campos)
ordenesRouter.put("/:id", verificarToken, async function (req, res) {
    try {
        const id = Number(req.params.id);
        if (idInvalido(id)) {
            return res.status(404).json({ error: "No existe" });
        }

        const existente = await buscarOrden(id);
        if (existente === undefined) {
            return res.status(404).json({ error: "No existe" });
        }

        const datos = tomarDatos(req.body);
        const errores = validarOrden(datos, false);
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        await guardarOrden(id, datos);

        const actualizada = await buscarOrden(id);
        res.status(200).json(actualizada);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PATCH /ordenes/:id  (requiere token, cambia solo los campos enviados)
ordenesRouter.patch("/:id", verificarToken, async function (req, res) {
    try {
        const id = Number(req.params.id);
        if (idInvalido(id)) {
            return res.status(404).json({ error: "No existe" });
        }

        const orden = await buscarOrden(id);
        if (orden === undefined) {
            return res.status(404).json({ error: "No existe" });
        }

        const datos = tomarDatos(req.body);

        // Contamos cuántos campos llegaron
        let llegaron = 0;
        for (let i = 0; i < CAMPOS_ORDEN.length; i++) {
            if (datos[CAMPOS_ORDEN[i]] !== undefined) {
                llegaron = llegaron + 1;
            }
        }
        if (llegaron === 0) {
            return res.status(400).json({ error: "No enviaste ningún campo" });
        }

        const errores = validarOrden(datos, true);
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        // Partimos de la orden que ya existe y cambiamos lo que llegó
        for (let i = 0; i < CAMPOS_ORDEN.length; i++) {
            const campo = CAMPOS_ORDEN[i];
            if (datos[campo] !== undefined) {
                orden[campo] = datos[campo];
            }
        }

        await guardarOrden(id, orden);

        const actualizada = await buscarOrden(id);
        res.status(200).json(actualizada);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// DELETE /ordenes/:id  (requiere token y rol admin)
ordenesRouter.delete("/:id", verificarToken, soloAdmin, async function (req, res) {
    try {
        const id = Number(req.params.id);
        if (idInvalido(id)) {
            return res.status(404).json({ error: "No existe" });
        }

        const resultado = await db.query(
            "DELETE FROM ordenes WHERE id = ?",
            [id]
        );

        if (resultado[0].affectedRows === 0) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(204).end();
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
