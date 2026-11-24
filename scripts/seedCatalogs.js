require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../shopping/domain/models/category');
const Exercise = require('../fitness/domain/models/exerciseType');
const User = require('../user/domain/models/user');

const supermarketCategories = [
    ['Alimentos y despensa', 'Arroz, pastas, granos, enlatados y básicos de cocina'],
    ['Frutas y verduras', 'Frutas, verduras, tubérculos y hierbas'],
    ['Lácteos y huevos', 'Leche, queso, yogurt, mantequilla y huevos'],
    ['Carnes y pescados', 'Carnes, pollo, pescados y mariscos'],
    ['Panadería y repostería', 'Pan, arepas y productos de repostería'],
    ['Bebidas', 'Agua, jugos, gaseosas, café y bebidas alcohólicas'],
    ['Congelados', 'Alimentos congelados y helados'],
    ['Aseo del hogar', 'Detergentes, limpiadores y productos para cocina y baño'],
    ['Cuidado personal', 'Higiene, cosmética y cuidado personal'],
    ['Bebé', 'Pañales, alimentos y cuidado de bebés'],
    ['Mascotas', 'Alimento y accesorios para mascotas'],
    ['Otros', 'Productos no clasificados']
];

const exercises = [
    ['Sentadilla', 'lower_body', ['quadriceps', 'glutes'], 'bodyweight'], ['Zancada', 'lower_body', ['quadriceps', 'glutes'], 'bodyweight'], ['Puente de glúteos', 'lower_body', ['glutes', 'hamstrings'], 'bodyweight'], ['Peso muerto rumano', 'lower_body', ['hamstrings', 'glutes'], 'barbell'], ['Elevación de pantorrillas', 'lower_body', ['calves'], 'bodyweight'],
    ['Flexión de brazos', 'upper_body', ['chest', 'triceps'], 'bodyweight'], ['Press de banca', 'upper_body', ['chest', 'triceps'], 'barbell'], ['Remo con mancuerna', 'upper_body', ['back', 'biceps'], 'dumbbell'], ['Dominada', 'upper_body', ['back', 'biceps'], 'pull-up bar'], ['Press de hombros', 'upper_body', ['shoulders', 'triceps'], 'dumbbell'], ['Curl de bíceps', 'upper_body', ['biceps'], 'dumbbell'],
    ['Plancha', 'core', ['abdominals'], 'bodyweight'], ['Dead bug', 'core', ['abdominals'], 'bodyweight'], ['Bird dog', 'core', ['core', 'glutes'], 'bodyweight'], ['Mountain climber', 'core', ['abdominals'], 'bodyweight'], ['Burpee', 'full_body', ['full body'], 'bodyweight']
];

async function main() {
    const { DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, SEED_ADMIN_EMAIL } = process.env;
    await mongoose.connect(`mongodb+srv://${DB_USER}:${DB_PASSWORD}@${DB_HOST}/${DB_NAME}`);
    const admin = await User.findOne(SEED_ADMIN_EMAIL ? { email: SEED_ADMIN_EMAIL } : { admin: true });
    if (!admin) throw new Error('Create an admin user first, or set SEED_ADMIN_EMAIL');
    await Promise.all(supermarketCategories.map(([name, description]) => Category.updateOne({ name }, { $set: { name, description, active: true, createdBy: admin._id } }, { upsert: true })));
    await Promise.all(exercises.map(([name, category, muscleGroups, equipment]) => Exercise.updateOne({ name }, { $set: { name, category, muscleGroups, equipment, active: true, createdBy: admin._id } }, { upsert: true })));
    console.log(`Seeded ${supermarketCategories.length} supermarket categories and ${exercises.length} exercise types.`);
    await mongoose.disconnect();
}
main().catch(async err => { console.error(err.message); await mongoose.disconnect(); process.exitCode = 1; });
