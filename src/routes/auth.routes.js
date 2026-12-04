import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";
import { validarRegistro, validarLogin, hayErrores } from "../validaciones.js";

export const authRouter = express.Router();

// POST /registro  -> crea un usuario con la clave guardada como hash
authRouter.post("/registro", async function (req, res) {
    try {
        const email = req.body.email;
        const password = req.body.password;

        const errores = validarRegistro({ email: email, password: password });
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        const hash = await bcrypt.hash(password, 10);

        await db.query(
            "INSERT INTO usuarios (email, password) VALUES (?, ?)",
            [email, hash]
        );

        res.status(201).json({ mensaje: "Usuario creado" });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ errores: { email: "Ese email ya está registrado" } });
        }
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /login  -> entrega el token
authRouter.post("/login", async function (req, res) {
    try {
        const email = req.body.email;
        const password = req.body.password;

        const errores = validarLogin({ email: email, password: password });
        if (hayErrores(errores)) {
            return res.status(400).json({ errores: errores });
        }

        const resultado = await db.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [email]
        );
        const filas = resultado[0];

        if (filas.length === 0) {
            return res.status(401).json({ error: "Email o clave incorrectos" });
        }
        const usuario = filas[0];

        const ok = await bcrypt.compare(password, usuario.password);
        if (!ok) {
            return res.status(401).json({ error: "Email o clave incorrectos" });
        }

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({ token: token });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
