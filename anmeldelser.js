const bmoScoreOverskrift = document.querySelector('#bmoScoreOverskrift');
const choosePlaceDropdown = document.querySelector('#choosePlaceDropdown');
const hentBmoScoreInput = document.querySelector('#hentBmoScoreInput');
const hentBmoScore = document.querySelector('#hentBmoScore');
const bmoScoreText = document.querySelector('#bmoScoreText');
const bolleRating = document.querySelector('#bolleRating');
const smørRating = document.querySelector('#smørRating');
const ostRating = document.querySelector('#ostRating');
const kaffeRating = document.querySelector('#kaffeRating');
const sødtRating = document.querySelector('#sødtRating');

let places = [];

// Vis scores for et sted //
const visSted = (place) => {
    bmoScoreOverskrift.textContent = place.name;
    bmoScoreText.textContent = place.score;
    bolleRating.textContent = place.bread;
    smørRating.textContent = place.butter;
    ostRating.textContent = place.cheese;
    kaffeRating.textContent = place.coffee;
    sødtRating.textContent = place.sweet;
}

// Hent steder og fyld dropdown //
fetch("places.json")
    .then(response => response.json())
    .then(data => {
        places = data;
        places.forEach((place, i) => {
            const newDropdown = document.createElement('option');
            newDropdown.textContent = place.name;
            newDropdown.value = i;
            choosePlaceDropdown.appendChild(newDropdown);
        });
    });

// Dropdown //
choosePlaceDropdown.addEventListener('change', () => {
    if (choosePlaceDropdown.value !== '') {
        visSted(places[choosePlaceDropdown.value]);
    }
});

// Søg //
hentBmoScore.addEventListener('click', () => {
    const søgning = hentBmoScoreInput.value.toLowerCase();
    const place = places.find(p => p.name.toLowerCase().includes(søgning));
    if (place) {
        visSted(place);
    }
});
