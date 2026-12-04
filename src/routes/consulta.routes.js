import express from "express";
import { db } from "../db.js";
import { validarConsulta, hayErrores } from "../validaciones.js";

export const consultaRouter = express.Router();

// GET /consulta?cedula=1065432100&orden=1   (público, para el cliente)
// Solo responde si la cédula y el número de orden coinciden.
// No devuelve el teléfono ni la cédula.
consultaRouter.get("/", async function (req, res) {
    try {
        const cedula = req.query.cedula;
        const orden = req.query.orden;

        const errores = validarConsulta({ cedula: cedula, orden: orden });
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        const resultado = await db.query(
            "SELECT id, cliente, equipo, falla, diagnostico, estado, creado_en FROM ordenes WHERE id = ? AND cedula = ?",
            [Number(orden), cedula]
        );
        const filas = resultado[0];

        if (filas.length === 0) {
            return res.status(404).json({ error: "No encontramos una orden con esos datos" });
        }
        res.status(200).json(filas[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
