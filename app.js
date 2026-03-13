const express = require('express');
const {engine} = require('express-handlebars');
const path = require('path');
const cancelButton = require('./helpers/cancelButton');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'phones.json');

app.engine('hbs', engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
        cancelButton: require('./helpers/cancelButton')
    }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({extended: true}));
app.use(express.json());

async function readPhones() {
    try{
        let data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch(err) {
        await writePhones([]);
        return [];
    }
}

async function writePhones(phones) {
    await fs.writeFile(DATA_FILE, JSON.stringify(phones, null, 2));
}

app.get('/', async (req, res) => {
    let phones = await readPhones();
    res.render('home', {phones});
});

app.get('/Add', async (req, res) => {
    let phones = await readPhones();
    res.render('add', {phones});
});

app.post('/Add', async (req, res) => {
    let phones = await readPhones();
    let {surname, name, phone} = req.body;

    let newId = phones.length > 0 ? Math.max(...phones.map(p => p.id)) + 1 : 1;
    let newContact = {id: newId, surname, name, phone};

    phones.push(newContact);
    await writePhones(phones);

    res.redirect('/');
});

app.get('/Update', async (req, res) => {
    let phones = await readPhones();
    let selectedId = parseInt(req.query.id);
    let selected = phones.find(p => p.id == selectedId);

    if(!selected){
        return res.redirect('/');
    }

    res.render('update', {phones, selected});
});

app.post('/Update', async (req, res) => {
    let phones = await readPhones();
    let {id, surname, name, phone} = req.body;

    let index = phones.findIndex(p => p.id == parseInt(id));

    if(index !== 1) {
        phones[index] = {...phones[index], surname, name, phone};
        await writePhones(phones);
    }

    res.redirect('/');
});

app.post('/Delete', async (req, res) => {
    let phones = await readPhones();
    let {id} = req.body;

    let filtered = phones.filter(p => p.id !== parseInt(id));
    await writePhones(filtered);

    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});