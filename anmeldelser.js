const overskrift = document.querySelector('#overskrift');
const stedValg = document.querySelector('#stedValg');
const søg = document.querySelector('#søg');
const søgKnap = document.querySelector('#søgKnap');
const overrask = document.querySelector('#overrask');
const bmoScore = document.querySelector('#bmoScore');
const bolle = document.querySelector('#bolle');
const smør = document.querySelector('#smør');
const ost = document.querySelector('#ost');
const kaffe = document.querySelector('#kaffe');
const sødt = document.querySelector('#sødt');
const top10 = document.querySelector('#top10');
const billede = document.querySelector('#billede');
const instagram = document.querySelector('#instagram');
const undertitel = document.querySelector('#undertitel');
const brugerScore = document.querySelector('#brugerScore');
const antal = document.querySelector('#antal');
const formular = document.querySelector('#formular');
const karakterer = document.querySelector('#karakterer');
const kommentar = document.querySelector('#kommentar');
const navn = document.querySelector('#navn');
const kommentarer = document.querySelector('#kommentarer');

const API = 'http://localhost:3000';

let places = [];
let valgtSted = null;
let valgtStedId = null;

// Brugernes score og kommentarer hentes fra databasen //
const visBrugerAnmeldelser = () => {
    valgtStedId = null;
    fetch(`${API}/hentBmoMedNavnGuest/${encodeURIComponent(valgtSted.name)}`)
        .then(response => response.json())
        .then(data => {
            valgtStedId = data[0].places_id;
            brugerScore.textContent = data[0].avg_bmo_score || '-';
            antal.textContent = `${data[0].antal} anmeldelser, kaffe ${data[0].avg_kaffe || '-'}, sødt ${data[0].avg_sødt || '-'}`;
            return fetch(`${API}/getComment/${valgtStedId}`);
        })
        .then(response => response.json())
        .then(data => {
            kommentarer.innerHTML = '';
            data.forEach(c => {
                const li = document.createElement('li');
                li.textContent = `${c.author_name}: ${c.comment} (${c.created_at})`;
                kommentarer.appendChild(li);
            });
        })
        .catch(() => {
            brugerScore.textContent = '-';
            antal.textContent = 'Serveren kører ikke';
        });
}

// En karakter for hver kategori, kaffe og sødt er frivillige //
['Bolle', 'Smør', 'Ost', 'Kaffe', 'Sødt'].forEach(kategori => {
    const select = document.createElement('select');
    select.required = kategori === 'Bolle' || kategori === 'Smør' || kategori === 'Ost';
    select.innerHTML = `<option value="">${kategori}</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option>`;
    karakterer.appendChild(select);
});

const send = (sti, data) => fetch(API + sti, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
});

// Score gemmes i guest_rating, kommentaren i guest_comments //
formular.addEventListener('submit', (event) => {
    event.preventDefault();
    const [nyBolle, nySmør, nyOst, nyKaffe, nySødt] = [...karakterer.querySelectorAll('select')].map(s => s.value === '' ? null : Number(s.value));
    send('/guestRating', { places_id: valgtStedId, bolle_rating: nyBolle, ost_rating: nyOst, smør_rating: nySmør, kaffe_rating: nyKaffe, sødt_rating: nySødt })
        .then(() => {
            if (kommentar.value !== '') {
                return send('/comments', { places_id: valgtStedId, comment: kommentar.value, author_name: navn.value || 'Anonym' });
            }
        })
        .then(() => {
            formular.reset();
            visBrugerAnmeldelser();
        })
        .catch(() => {
            antal.textContent = 'Kunne ikke sende, serveren kører ikke';
        });
});

// Filnavn på billedet, fx "Brandt Brød" -> "brandt-broed" //
const slug = (name) => name.toLowerCase()
    .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Vis scores for et sted //
const visSted = (place) => {
    overskrift.textContent = place.name;
    undertitel.textContent = `${place.city}, ost: ${place.cheeseType}`;
    if (place.price) {
        undertitel.textContent += `, ${place.price} kr.`;
    }
    bmoScore.textContent = place.score;
    bolle.textContent = place.bread;
    smør.textContent = place.butter;
    ost.textContent = place.cheese;
    kaffe.textContent = place.coffee;
    sødt.textContent = place.sweet;
    billede.src = `Billeder/${slug(place.name)}.jpg`;
    billede.hidden = false;
    instagram.href = place.reviewUrl;
    instagram.hidden = false;
    stedValg.value = places.indexOf(place);
    valgtSted = place;
    formular.hidden = false;
    visBrugerAnmeldelser();
    document.querySelectorAll('#top10 li').forEach(li => {
        if (li.dataset.navn === place.name) {
            li.classList.add('valgt');
        } else {
            li.classList.remove('valgt');
        }
    });
}

// Skjul billedet, hvis stedet ikke har et //
billede.addEventListener('error', () => {
    billede.hidden = true;
});

// Hent steder og fyld dropdown //
fetch("steder.json")
    .then(response => response.json())
    .then(data => {
        places = data;
        places.forEach((place, i) => {
            const newDropdown = document.createElement('option');
            newDropdown.textContent = place.name;
            newDropdown.value = i;
            stedValg.appendChild(newDropdown);
        });

        // Top 10 //
        [...places].sort((a, b) => b.score - a.score).slice(0, 10).forEach(place => {
            const li = document.createElement('li');
            li.dataset.navn = place.name;
            li.innerHTML = `<img src="Billeder/${slug(place.name)}.jpg" alt=""> ${place.name} <b>${place.score}</b>`;
            li.addEventListener('click', () => {
                visSted(place);
                overskrift.scrollIntoView({ behavior: 'smooth' });
            });
            top10.appendChild(li);
        });
    });

// Dropdown //
stedValg.addEventListener('change', () => {
    if (stedValg.value !== '') {
        visSted(places[stedValg.value]);
    }
});

// Søg //
søgKnap.addEventListener('click', () => {
    const søgning = søg.value.toLowerCase();
    const place = places.find(p => p.name.toLowerCase().includes(søgning));
    if (søgning !== '' && place) {
        visSted(place);
    } else {
        søg.value = '';
        søg.placeholder = 'Intet sted fundet, prøv igen';
    }
});

søg.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        søgKnap.click();
    }
});

// Overrask mig: vis et tilfældigt sted //
overrask.addEventListener('click', () => {
    const place = places[Math.floor(Math.random() * places.length)];
    visSted(place);
});
