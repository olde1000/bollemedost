require('dotenv').config();
const cors = require('cors');
const express = require('express');
const mysql = require('mysql2');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

// Databaseforbindelse
const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    dateStrings: true
});

// Test databaseforbindelse
connection.query('SELECT DATABASE() AS db', (error, result) => {
    if (error) {
        console.error(error);
    } else {
        console.log("Database connected:", result[0].db);
    }
});

// Endpoints
app.get('/', (req, res) => {
    res.json({
        message: 'Server is running'
    });
});


// Hent gæsternes score med navn //
app.get('/hentBmoMedNavnGuest/:navn', (req, res) => {
  const navn = req.params.navn
    connection.query("select * from bmo_oversigt_rangering where navn = ?",
      [navn],
        (error, results) => {
            if (error) {
                return res.status(500).json({message: "Database error"})
            }
            res.status(200).json(results);
        }
    )
});


// Get comment //
app.get('/getComment/:places_id', (req, res) => {
const placesID = req.params.places_id
    connection.query("select * from guest_comments where places_id = ? order by created_at desc, id desc",
     [placesID],
       (error, results) => {
            if (error) {
                return res.status(500).json({message: "Database error"})
            }
            res.status(200).json(results);
        });
});


// Post Comment //
app.post('/comments', (req, res) => {
    const placesID = req.body.places_id
    const newComment = req.body.comment
    const authorName = req.body.author_name

    if (!Number.isInteger(placesID) || placesID < 1) {
        return res.status(400).json({message: "Invalid ID"})
    }
    if (typeof newComment !== 'string' || newComment.trim() === '' || newComment.length > 500) {
        return res.status(400).json({message: "Invalid comment"})
    }
    if (typeof authorName !== 'string' || authorName.trim() === '' || authorName.length > 35) {
        return res.status(400).json({message: "Invalid Name"})
    }

connection.query("insert into guest_comments (places_id, comment, author_name) values (?, ?, ?)",
        [placesID, newComment, authorName],
            (error, results) => {
              if (error) {
                return res.status(500).json({message: "Database error"})
            }
              res.status(201).json({message: "Succes!"})
            }
    )
});


// Guest rating //
app.post('/guestRating', (req, res) => {
    const placesID = req.body.places_id
    const bolleRating = req.body.bolle_rating
    const ostRating = req.body.ost_rating
    const smørRating = req.body.smør_rating
    const kaffeRating = req.body.kaffe_rating
    const sødtRating = req.body.sødt_rating


    if (!Number.isInteger(placesID) || placesID < 1) {
            return res.status(400).json({message: "Invalid ID"})
            }
    if (!Number.isFinite(bolleRating) || bolleRating < 0.5 || bolleRating > 7.0 || bolleRating % 0.5) {
            return res.status(400).json({message: "Not a valid number (bolle)"})
    }
    if (!Number.isFinite(ostRating) || ostRating < 0.5 || ostRating > 7.0 || ostRating % 0.5) {
            return res.status(400).json({message: "Not a valid number (Ost)"})
    }
    if (!Number.isFinite(smørRating) || smørRating < 0.5 || smørRating > 7.0 || smørRating % 0.5) {
            return res.status(400).json({message: "Not a valid number (Smør)"})
    }
    if (kaffeRating !== null) {
        if (!Number.isFinite(kaffeRating) || kaffeRating < 0.5 || kaffeRating > 7.0 || kaffeRating % 0.5) {
            return res.status(400).json({message: "Not a valid number (kaffe)"})
        }
    }
    if (sødtRating !== null) {
        if (!Number.isFinite(sødtRating) || sødtRating < 0.5 || sødtRating > 7.0 || sødtRating % 0.5) {
            return res.status(400).json({message: "Not a valid number (sødt)"})
        }
    }

connection.query("insert into guest_rating (places_id, bolle_rating, ost_rating, smør_rating, kaffe_rating, sødt_rating) values (?, ?, ?, ?, ?, ?)",
    [placesID, bolleRating, ostRating, smørRating, kaffeRating, sødtRating],
        (error, results) => {
        if (error) {
            return res.status(500).json({message: "Database error"})
        }
        res.status(201).json({message: "Succes!"})
        }
)
});


// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
