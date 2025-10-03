const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const { type } = require('os');

const app = express();
const PORT = process.env.PORT || 3001;

//Middleware
app.use(express.json());
app.use(cors());

//conexion a mongo

const mongoURI = "mongodb+srv://joseduartesls_db_user:7mtovmsxLt4Fhm6T@cluster0.ocucgbp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(mongoURI)
    .then(()=> console.log('Conectado a MongoDB Atlas'))
    .catch(err => console.error('Error de conexión a MongoDB', err));

    // esquema y modelo de usuario

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);

//rutas de API
//ruta de registro del usuario 

app.post('/register', async (req,res)=>{
    try {
        const { email, password } = req.body;
        if (!email || !password){
            return res.status(400).json({message:'Email y constraseña son requeridos'});
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({email, password: hashedPassword});
        await newUser.save();

        res.status(201).json({message: 'Usuario registrado correctamente'});
        } catch (error) {
            res.status(500).json({message: 'Error al crear usario', error: error.message});
        } 
});

//ruta login de usuario

app.post('/login', async (req,res)=>{
    try {
        const { email, password } = req.body;
        if (!email || !password){
            return res.status(400).json({message:'Email y constraseña son requeridos'});
        }
        const user = await User.findOne({email});
        if (!user){
            return res.status(400).json({message: 'Credenciales inválidas, usuario no existe'});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message: 'Credenciales inválidas'});
        }
        res.status(200).json({message:'Inicio de sesión exitoso'});

        } catch (error) {
            res.status(500).json({message: 'Error de inicio de sesión', error: error.message});
        } 
});

//iniciar el servidor

app.listen(PORT,()=>{
    console.log(`Servidor escuchado en http://localhost:${PORT}`);
});