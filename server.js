require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());

// Habilitar CORS para tu front en Vercel y pruebas locales
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', /\.vercel\.app$/]
}));

// Conexión a Supabase usando la LLAVE SECRETA del servidor
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
    console.error("Faltan variables de entorno de Supabase");
}

const supabase = createClient(supabaseUrl, supabaseSecretKey);

// GET /api/cotizaciones - Lista el historial
app.get('/api/cotizaciones', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('cotizaciones')
            .select('*')
            .neq('estado', 'eliminada')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/cotizaciones - Crea validando reglas de negocio
app.post('/api/cotizaciones', async (req, res) => {
    const { referencia, ancho_cm, alto_cm, cantidad, precio_final, material_id, forma, sangria_mm, pliegos_requeridos, desperdicio_pct, costo_produccion } = req.body;

    // REGLA DE NEGOCIO EN EL SERVIDOR: Validar valores positivos
    if (ancho_cm <= 0 || alto_cm <= 0 || cantidad <= 0) {
        return res.status(400).json({ error: "El ancho, alto y cantidad deben ser mayores a cero." });
    }

    try {
        const { data, error } = await supabase
            .from('cotizaciones')
            .insert([{
                referencia, ancho_cm, alto_cm, cantidad, precio_final,
                material_id, forma, sangria_mm, pliegos_requeridos, 
                desperdicio_pct, costo_produccion
            }])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`API de CotizaSticker corriendo en el puerto ${PORT}`);
});
