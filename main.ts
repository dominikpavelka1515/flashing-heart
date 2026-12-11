let hracX = 2
let strelaX = -1
let strelaY = -1
let nepritelX = randint(0, 4)
let nepritelY = 0
let skore = 0
let zivoty = 3
let rychlost = 550
let hraBezi = false

// Vlastní vykreslení dvouciferného čísla (0-99) najednou z teček na 5x5 displeji
function vykresliCislici(cislice: number, posunX: number) {
    let tvary = [
        ["11", "11", "11", "11", "11"], // 0 (upraveno níže)
        ["01", "11", "01", "01", "01"], // 1
        ["11", "01", "11", "10", "11"], // 2
        ["11", "01", "11", "01", "11"], // 3
        ["10", "10", "11", "01", "01"], // 4
        ["11", "10", "11", "01", "11"], // 5
        ["10", "10", "11", "11", "11"], // 6
        ["11", "01", "01", "01", "01"], // 7
        ["11", "11", "11", "11", "11"], // 8
        ["11", "11", "11", "01", "01"]  // 9
    ]
    if (cislice == 0) {
        led.plot(posunX, 0); led.plot(posunX + 1, 0)
        led.plot(posunX, 1); led.plot(posunX + 1, 1)
        led.plot(posunX, 2); led.plot(posunX + 1, 2)
        led.plot(posunX, 3); led.plot(posunX + 1, 3)
        led.plot(posunX, 4); led.plot(posunX + 1, 4)
        led.unplot(posunX, 2)
        return
    }
    let vzor = tvary[cislice]
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 2; x++) {
            if (vzor[y].charAt(x) == "1") {
                led.plot(posunX + x, y)
            }
        }
    }
}

function ukazPresneCislo(cislo: number) {
    basic.clearScreen()
    if (cislo < 10) {
        basic.showNumber(cislo)
    } else if (cislo <= 99) {
        let desitky = Math.floor(cislo / 10)
        let jednotky = cislo % 10
        vykresliCislici(desitky, 0)
        vykresliCislici(jednotky, 3)
    } else {
        basic.showString("VYHRAL JSI!")
    }
}

// Vítězná obrazovka po dosažení 100 bodů
function vyhra() {
    hraBezi = false
    basic.clearScreen()
    music.playMelody("C5 E5 G5 C6 G5 C6 - - ", 300)
    // Vykreslí pohár z teček na displeji
    basic.showLeds(`
        1 1 1 1 1
        1 1 1 1 1
        0 1 1 1 0
        0 0 1 0 0
        0 1 1 1 0
        `)
    basic.pause(1200)
    basic.showString("VYHRAL JSI!")
    // Po vyjetí textu nechá svítit pohár až do další hry
    basic.showLeds(`
        1 1 1 1 1
        1 1 1 1 1
        0 1 1 1 0
        0 0 1 0 0
        0 1 1 1 0
        `)
}

music.setTempo(150)
music.playMelody("C5 G4 E4 C5 G5 - - - ", 240)
basic.showString("A+B START")

// Start / Restart hry (A + B)
input.onButtonPressed(Button.AB, function () {
    skore = 0
    zivoty = 3
    rychlost = 550
    hracX = 2
    strelaY = -1
    nepritelY = 0
    nepritelX = randint(0, 4)
    hraBezi = true
    music.playMelody("C5 E5 G5 C6 ", 300)
})

// Střelba laserem tlačítkem A nebo B
function vystrel() {
    if (hraBezi && strelaY < 0) {
        strelaX = hracX
        strelaY = 3
        music.playTone(988, music.beat(BeatFraction.Sixteenth))
        music.playTone(523, music.beat(BeatFraction.Sixteenth))
    }
}

input.onButtonPressed(Button.A, function () { vystrel() })
input.onButtonPressed(Button.B, function () { vystrel() })

// Rychlá smyčka: pohyb lodě náklonem a let střely
basic.forever(function () {
    if (hraBezi) {
        let naklon = input.acceleration(Dimension.X)
        if (naklon < -300) { hracX = 0 }
        else if (naklon < -100) { hracX = 1 }
        else if (naklon > 300) { hracX = 4 }
        else if (naklon > 100) { hracX = 3 }
        else { hracX = 2 }

        basic.clearScreen()
        led.plotBrightness(hracX, 4, 255)
        led.plotBrightness(nepritelX, nepritelY, 180)

        if (strelaY >= 0) {
            led.plotBrightness(strelaX, strelaY, 255)
            if (strelaX == nepritelX && (strelaY == nepritelY || strelaY == nepritelY + 1)) {
                skore += 1
                strelaY = -1
                nepritelY = 0
                nepritelX = randint(0, 4)
                music.playTone(1319, music.beat(BeatFraction.Sixteenth))

                // Kontrola výhry při překročení 99 bodů
                if (skore > 99) {
                    vyhra()
                    return
                }

                if (skore % 10 == 0) {
                    music.playMelody("E5 G5 C6 E6 ", 320)
                }
                if (rychlost > 200) {
                    rychlost += -15
                }
            } else {
                strelaY += -1
            }
        }
        basic.pause(70)
    }
})

// Pomalá smyčka: pád nepřátel
basic.forever(function () {
    if (hraBezi) {
        basic.pause(rychlost)
        nepritelY += 1

        if (nepritelY > 4 || (nepritelY == 4 && nepritelX == hracX)) {
            zivoty += -1
            music.playTone(147, music.beat(BeatFraction.Quarter))
            nepritelY = 0
            nepritelX = randint(0, 4)

            if (zivoty <= 0) {
                hraBezi = false
                music.playMelody("G4 F#4 F4 E4 - - - - ", 180)
                basic.showIcon(IconNames.Skull)
                basic.pause(800)
                ukazPresneCislo(skore)
            }
        }
    }
})