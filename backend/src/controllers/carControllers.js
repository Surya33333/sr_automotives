import pool from "../config/db.js";
// GET /api/cars/brands
export const getCarBrands = async (req, res) => {
    try {
        const [brands] = await pool.query(`
            SELECT DISTINCT car_brand
            FROM cars
            WHERE is_active = TRUE
            ORDER BY car_brand ASC
        `);
        return res.status(200).json({
            success: true,
            brands: brands.map((row) => row.car_brand),
        });
    } catch (error) {
        console.error("Get Car Brands Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch car brands",
        });
    }
};
// GET /api/cars/models?brand=Toyota
export const getCarModels = async (req, res) => {
    try {
        const brand = req.query.brand?.trim();
        if (!brand) {
            return res.status(400).json({
                success: false,
                message: "Car brand is required",
            });
        }
        const [models] = await pool.query(
            `
                SELECT DISTINCT car_model
                FROM cars
                WHERE car_brand = ?
                  AND is_active = TRUE
                ORDER BY car_model ASC
            `,
            [brand]
        );
        return res.status(200).json({
            success: true,
            models: models.map((row) => row.car_model),
        });
    } catch (error) {
        console.error("Get Car Models Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch car models",
        });
    }
};
// GET /api/cars/years?brand=Toyota&model=Innova%20Crysta
export const getCarYears = async (req, res) => {
    try {
        const brand = req.query.brand?.trim();
        const model = req.query.model?.trim();
        if (!brand || !model) {
            return res.status(400).json({
                success: false,
                message: "Car brand and model are required",
            });
        }
        const [years] = await pool.query(
            `
                SELECT DISTINCT car_year
                FROM cars
                WHERE car_brand = ?
                  AND car_model = ?
                  AND is_active = TRUE
                ORDER BY car_year DESC
            `,
            [brand, model]
        );
        return res.status(200).json({
            success: true,
            years: years.map((row) => row.car_year),
        });
    } catch (error) {
        console.error("Get Car Years Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch car years",
        });
    }
};