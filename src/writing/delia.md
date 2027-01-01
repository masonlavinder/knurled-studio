---
id: "4"
title: "DELIA: The AI-Enabled Anything Screen"
slug: "delia"
author: "Mason Lavinder"
publishDate: "2027-01-01"
tags: ["hardware", "raspberry pi", "ai", "woodworking"]
featured: true
excerpt: "An LED panel in an oak box that shows whatever you ask for: the plane overhead, the weather, a goldfish. How to build one, and how to get it past your wife."
image: "/writing/delia/card.jpg"
imageAlt: "An LED panel in an oak box showing an Envoy Air flight with the American Airlines logo, its altitude, speed and distance."
---
This is delia. It's a 128×64 LED panel in an oak box, and it shows whatever I want it to. If it doesn't already know how, I type what I want and it makes it.

Right now it's telling me what just flew over my house.

![The panel in its oak box on a windowsill, showing Envoy Air flight AA4048, an E175 at 3,200 feet, with the American Airlines logo.](/writing/delia/flights.jpg)

If you've seen [FlightWall](https://theflightwall.com), yes, it's a lot like that. You can buy one of those and have it working tonight. I spent a couple hundred dollars on parts and built mine, and it also does weather, messages, holidays, and a goldfish.

The name is "AI LED" spelled backwards. I'm very proud of this.

It's a side project with two requirements:

1. **It has to look good enough to live in the house.** My wife gets a vote, and a bare circuit board with a ribbon cable hanging off it was going to lose.
2. **One cord out.** This became the big goal once I got going. One cord to the wall, no second plug for the Pi, no box hiding behind the box.

## What You Need

| Part | Which one |
|---|---|
| LED panel | Adafruit 128×64, 2 mm pitch (ID 6484) |
| Computer | Raspberry Pi 3 A+ (ID 4027) |
| Adapter | Adafruit RGB Matrix Bonnet |
| Power | Adafruit 5 V, 10 A supply (ID 658) |
| Power lead | Female barrel pigtail, 18 AWG, bare ends |
| Box | Oak, metal brackets, sandpaper, cutting board oil |

Call it a couple hundred dollars. You'll also need a soldering iron, and someone who owns real woodworking tools. I used my dad.

## Step 1: Get to One Cord

The panel wants a lot of 5 V power. The Pi also wants 5 V power. The obvious setup is two supplies and two cords, which breaks rule two.

The bonnet fixes this. It sits on top of the Pi and passes 5 V down to it, so if you get power to the bonnet, the Pi comes along for free. I run the supply into the bonnet's screw terminals, and the panel's power wires come off the same two screws. One 5 V rail, everything hangs off it, one cord out the back.

![The Raspberry Pi in its red case with the bonnet on top. The supply and the panel's power wires share the bonnet's two screw terminals.](/writing/delia/wiring.jpg)

**Before you copy this:** those screw terminals are labeled **5V Out**. They're meant for sending power to the panel, and I'm feeding power in through them. It works, but it isn't how Adafruit intended it. The official way in is the barrel jack marked **5V In**, which has a [protection circuit](https://learn.adafruit.com/adafruit-rgb-matrix-bonnet-for-raspberry-pi/pinouts) for reversed or too-high voltage. Don't count on that protection if you come in through the exit like I did.

So use the jack if you can. If you do it my way, check the voltage and polarity with a multimeter before you connect anything.

## Step 2: Solder the Jumper You'll Want to Skip

A 64-row panel needs a fifth address line, called E, and the bonnet ships with it disconnected. Bridge the center pad of the E jumper to the pad marked **8**.

Skip it and you get 16 rows lit, 16 rows dark, repeating. I know this because I got 16 rows lit, 16 rows dark, repeating.

I then did the sensible thing and tried every multiplexing setting in the driver, none of which had anything to do with it. At some point I also edited the library to send E to the wrong pin, so I could have two problems with the same symptom.

To save you the trouble, stripe height tells you which line is dead:

| Stripes | Dead line |
|---|---|
| 1 row | A |
| 2 rows | B |
| 4 rows | C |
| 8 rows | D |
| 16 rows | E (it's E) |

## Step 3: Build the Driver

The panel runs on [rpi-rgb-led-matrix](https://github.com/hzeller/rpi-rgb-led-matrix), which does the hard part. On the Pi:

```bash
git clone https://github.com/hzeller/rpi-rgb-led-matrix
cd rpi-rgb-led-matrix
make LTO_FLAGS= -j2
```

Those flags matter. The 3 A+ has 512 MB of RAM, and the default build will use all of it and then fall over. Run this, go get a coffee, and don't Ctrl-C it because it looks stuck.

While that runs, turn off the Pi's audio, because it fights the driver over the same timing hardware. Set `dtparam=audio=off` in `/boot/firmware/config.txt`, and reboot when the build is done.

Then see if it lights up:

```bash
cd examples-api-use
sudo ./demo -D0 --led-rows=64 --led-cols=128 \
  --led-gpio-mapping=adafruit-hat \
  --led-slowdown-gpio=2 --led-brightness=40
```

You should get a rotating square. If red and blue are swapped, your panel is wired BGR like mine. Add `--led-rgb-sequence=BGR` and move on.

## Step 4: Build the Box

Cardboard first. The panel has eight threaded inserts on the back, and holes in the wrong place are a lot cheaper in cardboard.

![The back of the LED panel, with eight brass threaded inserts, lying on a cardboard template.](/writing/delia/template.jpg)

Once the template fits, copy it onto the wood, drill the holes, and cut the slots.

![Cutting a slot in a small oak board by hand, with the cardboard template on the table.](/writing/delia/chisel.jpg)

My dad had the tools and helped with the woodworking, which is why it looks like a box.

Sand it, then wipe on cutting board oil. This is the best five minutes of the whole project.

![Oiled oak boards stacked on a table next to a bottle of cutting board oil.](/writing/delia/oil.jpg)

The panel screws to an oak board through those eight inserts, and brackets hold the board inside the box. The ribbon cable and power wires come through the slots.

![The back of the box, open. The Pi sits in the corner with a ribbon cable and power wires running through slots in the oak to the panel.](/writing/delia/inside.jpg)

The wiring is very DIY for now. Nobody sees the back. I mean, you just did, but nobody else.

From the front:

![The assembled oak box with the panel switched off, on a granite counter.](/writing/delia/box.jpg)

Please do not zoom in on the corners. My wife liked it, so the review process is closed.

The panel ended up in there upside down. That's one line of config (`Rotate:180`), so it's staying that way.

![The box in a dark kitchen, the word delia scrolling across the panel and reflecting in the counter.](/writing/delia/first-light.jpg)

## Step 5: Run It From Your Phone

You could stop at the demo square. I wrote an app.

![The phone app: a text box reading "make a background of a baby hippo", a brightness slider, and buttons for a goldfish, a cat, a teddy bear and the flight tracker.](/writing/delia/phone-ui.png)

You pick a background, then stack things on top of it: clock, date, weather, a scrolling message. Each one gets its own color and font, and you can move it around.

There are two programs on the Pi. Driving the LEDs takes root, and I didn't want a web server running as root on my WiFi, so a small renderer owns the panel and a separate web app sends it requests like this:

```json
{
  "name": "greeting",
  "layers": [
    {"type": "solid", "color": [0, 0, 0]},
    {"type": "text", "content": "hello", "font": "7x13",
     "color": [120, 40, 200], "align": "center", "y": 40}
  ]
}
```

The renderer checks every one before drawing it. If it doesn't like what it sees, it says no and keeps showing whatever was there.

## Step 6: Make It Do Planes

Planes broadcast their position, and volunteers with antennas collect it and share it for free. So the flight tracker is mostly asking nicely:

1. Every 15 seconds, ask [adsb.lol](https://adsb.lol) what's in the air nearby.
2. Take the closest plane.
3. Look up its airline and route on [adsbdb](https://www.adsbdb.com).
4. Draw it: airline, logo, flight, aircraft type, altitude, speed, and how far away it is.

The little plane points the way the real one is heading. The numbers turn green when it's climbing and orange when it's descending.

The fiddly parts were all things I had never thought about. Regional airlines fly under a bigger airline's name, which is why Envoy gets an American logo up there. Flight numbers get reused, so if the route it finds couldn't plausibly pass over my house, it leaves the route off. And if two planes are about equally close, it sticks with the one it's already showing, or the panel flips between them like it can't decide.

No API keys and no subscription. If nothing is up there, it says "clear skies."

## Step 7: Ask It for a Goldfish

It's called AI LED, so it needed some AI. Type what you want in the box. If it already has something that fits, it puts that up. If it doesn't, it makes one.

![The panel showing a yellow goldfish swimming through blue water with bubbles.](/writing/delia/goldfish.jpg)

Language models are bad at pixel art, so I don't ask one for any. The model fills out a recipe instead: this subject, these bubbles, this direction, this speed. An image model draws the fish, and my code cuts it out, shrinks it, and animates it into a GIF. The AI never writes code that runs on the Pi. The worst it can do is an ugly fish.

There's a limit of 20 new ones a day, because there's no login and I know my guests.

This is also how we do holidays and special occasions. It had a pumpkin for Halloween, it has a tree for Christmas, and it has wished someone a happy birthday.

![Six backgrounds as the panel draws them: a rocket, an aurora, fireworks, a pumpkin, a Christmas tree, and a starfield.](/writing/delia/backgrounds.png)

If you'd rather draw your own, drop a 128×64 GIF in the assets folder and add an entry to one Python file. The button shows up in the app on its own:

```python
"tree": {"emoji": "🎄", "brightness": 35, "layers": [
    {"type": "gif", "asset_id": "tree", "fit": "cover", "fps": 12},
]},
```

## Known Issues

Light up a big area and you'll sometimes see bright lines flash across the panel. I think the Pi is occasionally late switching a row off. The likely fix is one more soldered wire, which I will get to at some point. Meanwhile, most of my backgrounds are mostly black, and I'm calling that a style.

It's also a clock, which I put next to another clock.

![The box on a windowsill reading 9:58, with a wall clock beside it showing the same time.](/writing/delia/sill.jpg)

They agree, which is more than I expected.

The code is [on GitHub](https://github.com/masonlavinder/delia), along with the [runbook](https://github.com/masonlavinder/delia/blob/main/matrix/raspberry_pi/led-matrix-setup.md) I wrote so I never have to figure out the E line again.
