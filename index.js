require('dotenv').config();
const mongoose = require('mongoose'); 


mongoose.set('strictQuery', false); 
console.log('URI:', process.env.MONGODB_URI);
mongoose.connect(process.env.MONGODB_URI)
    .then(() => { console.log('Connected to MongoDB'); })
    .catch((error) => { console.log('Error connecting to MongoDB:', error.message); });      

const express = require('express'); 
const morgan = require('morgan');  
const cors = require('cors'); 
const Person = require('./models/person');

 const app = express();  

app.use(cors());
app.use(express.json()); 
app.use(express.static('dist'));

morgan.token('body',(req) => { 
    return req.method === 'POST' ? JSON.stringify(req.body) : ''; 
} );
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'));

const reqLogger = (req, res, next) => {
    console.log('Method:', req.method);
    console.log('Path:  ', req.path); 
    console.log('Body:  ', req.body);
    console.log('---'); 
    next(); 
} 
app.use(reqLogger); 

app.get('/api/persons',(req, res) => {
    Person.find({}).then(persons => {
        res.json(persons); 
    } );
} );

app.get('/info', async (req, res) => {
    try {
        const count = await Person.countDocuments({});
        const date = new Date();
        res.send(`<p>Phonebook has info for ${count} people</p><p>${date}</p>`);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    } 
} );

app.get('/api/persons/:id', (req, res) => {
    Person.findById(req.params.id)
        .then(person => {
            if (person) { 
                res.json(person); 
            } else {
                res.status(404).end(); 
            } 
        } )
        .catch(error => {
            console.log(error); 
            res.status(400).send({ error: 'malformatted id' }); 
        }); 
} ); 

app.delete('/api/persons/:id', async (req, res) => {
    try {
        await Person.findByIdAndDelete(req.params.id);
        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: 'malformatted id' });
    } 
} ); 

app.post('/api/persons', async (req, res) => {
 const { name, number } = req.body; 

 if (!name || !number) {
     return res.status(400).json({ error: 'name or number is missing' });
 } 
    try {
        const person = new Person({ name,number });
        const savedPerson = await person.save();
        res.json(savedPerson);
    } catch (error) {
        res.status(400).json({ error: 'Internal server error' }); 
    }
}); 

app.put('/api/persons/:id', async (req, res) => {
    const { name, number } = req.body;

    try {
        const updatedPerson = await Person.findByIdAndUpdate(
            req.params.id,
            { name, number },
            { new: true, runValidators: true, context: 'query' }
        )
        res.json(updatedPerson);
    } catch (error) {
        res.status(400).json({ error: 'Internal server error' });
    } 
} );

    const unknownEndpoint = (req, res) => {
        res.status(404).send({ error: 'unknown endpoint' });
    } 
    app.use(unknownEndpoint); 
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
