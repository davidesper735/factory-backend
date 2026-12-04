import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes.js";
import { ordenesRouter } from "./routes/ordenes.routes.js";
import { consultaRouter } from "./routes/consulta.routes.js";

const app = express();
app.set("json spaces", 2);

// CORS: permite que la página (otro puerto) llame a esta API
app.use(cors());
app.use(express.json());

// server.js solo conecta las piezas
app.use(authRouter);
app.use("/ordenes", ordenesRouter);
app.use("/consulta", consultaRouter);

app.listen(3000, function () {
    console.log("Servidor listo en http://localhost:3000");
});
