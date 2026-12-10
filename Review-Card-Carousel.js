
const carousel = document.getElementById("review-carousel")

const columnUp = document.getElementById("column-up")

const columnDown = document.getElementById("column-down")



// Filnavn på billedet i bmo-billeder/: "Brandt Brød" -> "brandt-broed"
const slug = name => name.toLowerCase()
    .replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Top 10 steder fra places.json
fetch("places.json")
  .then(response => response.json())
  .then(places => {

const reviews = places
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(place => ({
        title: place.name,
        image: `bmo-billeder/${slug(place.name)}.jpg`,
        review: `${place.city} - BMO score: ${place.score}/6`,
        rating: Math.round(place.score),
    }))

reviews.forEach((review, index) => {

    const card = document.createElement("div")

    card.classList.add("review-card")

    if (index % 2 === 0) {

        columnUp.appendChild(card)

    } else {

        columnDown.appendChild(card)

    }


    const heading = document.createElement("h2")

    heading.textContent = review.title

    card.appendChild(heading)


    const image = document.createElement("img")

    image.src = review.image

    card.appendChild(image)


    const paragraph = document.createElement("p")

    paragraph.textContent = review.review

    card.appendChild(paragraph)

    for(let i = 0; i < 7; i++) {
        const star = document.createElement("span")

        star.classList.add("fa", "fa-star")

        card.appendChild(star)

        if (i < review.rating){
            star.classList.add("checked")
        }
    }
})


const upCards = Array.from(columnUp.children)
const downCards = Array.from(columnDown.children)

upCards.forEach((card)=>{
    const cardCopy = card.cloneNode(true)
    columnUp.appendChild(cardCopy)
})

downCards.forEach((card)=>{
    const cardCopy = card.cloneNode(true)
    columnDown.appendChild(cardCopy)
})

  })


// Genstart animationen når kolonnerne skifter højde (kort, billeder, fonte),
// så Safari regner -50% ud fra den rigtige højde
new ResizeObserver(() => {
    columnUp.style.animation = "none"
    columnDown.style.animation = "none"
    columnUp.offsetHeight
    columnUp.style.animation = ""
    columnDown.style.animation = ""
}).observe(columnUp)