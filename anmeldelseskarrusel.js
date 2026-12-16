const op = document.getElementById("op")
const ned = document.getElementById("ned")

// Filnavn på billedet i Billeder/: "Brandt Brød" -> "brandt-broed"
const slug = name => name.toLowerCase()
    .replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Top 10 steder fra steder.json
fetch("steder.json")
    .then(response => response.json())
    .then(places => {
        const top10 = places.sort((a, b) => b.score - a.score).slice(0, 10)

        top10.forEach((place, index) => {
            const card = document.createElement("div")
            card.classList.add("sted")

            const heading = document.createElement("h2")
            heading.textContent = place.name
            card.appendChild(heading)

            const image = document.createElement("img")
            image.src = `Billeder/${slug(place.name)}.jpg`
            card.appendChild(image)

            const paragraph = document.createElement("p")
            paragraph.textContent = place.city
            card.appendChild(paragraph)

            for (let i = 0; i < 6; i++) {
                const star = document.createElement("span")
                star.classList.add("stjerne")
                star.textContent = "★"
                if (i < Math.round(place.score)) {
                    star.classList.add("fyldt")
                }
                card.appendChild(star)
            }

            const score = document.createElement("span")
            score.classList.add("tal")
            score.textContent = place.score
            card.appendChild(score)

            if (index % 2 === 0) {
                op.appendChild(card)
            } else {
                ned.appendChild(card)
            }
        })

        // Kopier kortene, så kolonnerne kan køre i ring
        Array.from(op.children).forEach(card => op.appendChild(card.cloneNode(true)))
        Array.from(ned.children).forEach(card => ned.appendChild(card.cloneNode(true)))

        // Klik på et sted i top 10: zoom ind på kortet og åbn popup
        document.querySelectorAll(".sted").forEach(card => {
            card.addEventListener("click", () => {
                const marker = markers[card.querySelector("h2").textContent]
                map.flyTo(marker.getLatLng(), 16)
                map.once("moveend", () => marker.openPopup())
                document.querySelector("#kort").scrollIntoView({ behavior: "smooth" })
            })
        })
    })

// Genstart animationen når kolonnerne skifter højde, så Safari regner -50% ud fra den rigtige højde
new ResizeObserver(() => {
    op.style.animation = "none"
    ned.style.animation = "none"
    op.offsetHeight
    op.style.animation = ""
    ned.style.animation = ""
}).observe(op)
