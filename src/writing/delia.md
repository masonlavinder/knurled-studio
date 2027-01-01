---
id: "4"
title: "DELIA: The AI-Enabled Anything Screen"
slug: "delia"
author: "Mason Lavinder"
publishDate: "2027-01-01"
tags: ["hardware", "raspberry pi", "ai", "woodworking"]
featured: true
excerpt: "An LED panel in an oak box that shows whatever you ask for: the plane overhead, the weather, a goldfish."
image: "/writing/delia/card.jpg"
imageAlt: "An LED panel in an oak box showing an Envoy Air flight with the American Airlines logo, its altitude, speed and distance."
---
This is delia. It's a 128×64 LED panel in an oak box, and it shows whatever I want it to. If it doesn't already know how, I type what I want and it makes it.

Right now it's telling me what just flew over my house.

![The panel in its oak box on a windowsill, showing Envoy Air flight AA4048, an E175 at 3,200 feet, with the American Airlines logo.](/writing/delia/flights.jpg)

If you've seen [FlightWall](https://theflightwall.com), yes, it's a lot like that. You can buy one of those and have it working tonight. I spent a couple hundred dollars on parts and built mine, and it also does weather, messages, holidays, and anything else.

The name is "AI LED" spelled backwards. I know, it's shockingly clever.

This side project started with three requirements:

1. **It has to look good enough to live in my house.** My wife gets a vote, and a bare circuit board with a ribbon cable hanging off it was going to lose. I.e., it has to look nice and non-flammable.
2. **One cord out.** This became the big goal once I got going. One cord to the wall, no second plug for the Pi, no box hiding behind the box.
3. **Control the screen with your phone.** I didn't want a stagnant screen. I wanted something dynamic that could display anything I wanted.

## What You Need

| Part | Which one |
|---|---|
| LED panel | Adafruit 128×64, 2 mm pitch (ID 6484) |
| Computer | Raspberry Pi 3 A+ (ID 4027) |
| Box | Oak, metal brackets, sandpaper, cutting board oil |

In total, it's a couple hundred dollars. I also ended up needing soldering equipment and woodworking tools. Luckily, my dad had a lot of these.

## Step 1: Get to One Cord

The panel wants a lot of 5 V power. The Pi also wants 5 V power. The obvious setup is two supplies and two cords, but I only wanted one.

An Adafruit Pi bonnet fixes this. It sits on top of the Pi and passes 5 V down to it, so if you get power to the bonnet, the Pi comes along for free. I run the supply into the bonnet's screw terminals, and the panel's power wires come off the same two screws. So everything runs off one 5 V rail, and there's one cord out the back.

![The Raspberry Pi in its red case with the bonnet on top. The supply and the panel's power wires share the bonnet's two screw terminals.](/writing/delia/wiring.jpg)

**Before you copy this:** those screw terminals are labeled **5V Out**. They're meant for sending power to the panel, and I'm feeding power in through them. It works, but it's a little hacky. The official way in is the barrel jack marked **5V In**, which has a [protection circuit](https://learn.adafruit.com/adafruit-rgb-matrix-bonnet-for-raspberry-pi/pinouts) for reversed or too-high voltage.

So use the jack if you can. If you do it my way, check the voltage and polarity with a multimeter before you connect anything.

## Step 2: Solder the Jumper You'll Want to Skip

One of the hard parts of this project was using the 64-row panel. The Adafruit hardware and software kinda support it, but you also have to make some electrical and software modifications to the original stuff.

A 64-row panel needs a fifth address line, so I had to solder a jumper on the bonnet (center pad to the one marked **8**). Until I did that, half the rows were dark.

It took me a while to figure that out. I tried every multiplexing setting in the driver first, and none of them had anything to do with it. At some point I also edited the library to use the wrong pin, so I had two problems that looked exactly the same.

## Step 3: Build the Driver

The panel runs on [rpi-rgb-led-matrix](https://github.com/hzeller/rpi-rgb-led-matrix), which does the hard part. On the Pi:

```bash
git clone https://github.com/hzeller/rpi-rgb-led-matrix
cd rpi-rgb-led-matrix
make LTO_FLAGS= -j2
```

Those flags matter. The 3 A+ has 512 MB of RAM, and the default build will use all of it and then fall over. Run this and wait. It takes a while, but you need it.

While that ran, I turned off the Pi's audio, because it fights the driver over the same timing hardware. I set `dtparam=audio=off` in `/boot/firmware/config.txt` and rebooted when the build was done.

Then we got to test if it lit up:

```bash
cd examples-api-use
sudo ./demo -D0 --led-rows=64 --led-cols=128 \
  --led-gpio-mapping=adafruit-hat \
  --led-slowdown-gpio=2 --led-brightness=40
```

We got the initial rotating square. If red and blue are swapped, your panel is wired BGR like mine. Add `--led-rgb-sequence=BGR` and move on.

## Step 4: Build the Box

I started with cardboard. The panel has eight threaded inserts on the back, and holes in the wrong place are a lot cheaper in cardboard.

![The back of the LED panel, with eight brass threaded inserts, lying on a cardboard template.](/writing/delia/template.jpg)

Once the template fit, I copied it onto the wood, drilled the holes, and cut the slots.

![Cutting a slot in a small oak board by hand, with the cardboard template on the table.](/writing/delia/chisel.jpg)

My dad had the tools and helped with the woodworking.

I sanded it and then finished with cutting board oil. Simple finish, but well worth the effort.

![Oiled oak boards stacked on a table next to a bottle of cutting board oil.](/writing/delia/oil.jpg)

The panel screws to an oak board through those eight inserts, and brackets hold the board inside the box. The ribbon cable and power wires come through the slots.

![The back of the box, open. The Pi sits in the corner with a ribbon cable and power wires running through slots in the oak to the panel.](/writing/delia/inside.jpg)

The wiring is very DIY for now. Nobody sees the back (outside of this photo).

From the front:

![The assembled oak box with the panel switched off, on a granite counter.](/writing/delia/box.jpg)

Please do not zoom in on the corners (they are not perfect). My family saw it and said "they aren't that bad" and that was acceptable to me. I think for the next iteration I might 3D print it.

The panel ended up in there upside down (mind your business). That's one line of config (`Rotate:180`), so it's staying that way.

![The box in a dark kitchen, the word delia scrolling across the panel and reflecting in the counter.](/writing/delia/first-light.jpg)

## Step 5: Run It From Your Phone

You could have this load one thing and then never change it. I wrote an app to modify it on the fly.

![The phone app: a text box reading "make a background of a baby hippo", a brightness slider, and buttons for a goldfish, a cat, a teddy bear and the flight tracker.](/writing/delia/phone-ui.png)

You pick a background, then stack things on top of it: clock, date, weather, a scrolling message. Each one gets its own color and font, and you can move it around.

### It Stays on My WiFi

The Pi serves the app itself, so there's no cloud server and nothing to install. Anyone in my house can open `delia.local:8080` on their phone and change the screen (for better or worse).

There's no login, so what keeps it secure is that it's not on the public internet. You have to be on my WiFi to even load the page. The Pi does go out to get things like weather, planes, and AI backgrounds, but nobody outside can get in to the app. Just don't open it up on your router if you build one.

And if someone on my WiFi does mess with it, the app can only change what's on the screen. Driving the LEDs needs root, and I didn't want a web server running as root. So there are two programs on the Pi. I made a small renderer that controls the panel and a separate web app that sends it requests like this:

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

The renderer checks every request before drawing it. If something is wrong, it ignores it and keeps showing whatever was there.

## Step 6: Make It Do Planes

I wanted it to do what FlightWall does. Planes broadcast their position, and volunteers with antennas collect it and share it for free (which is awesome). So I wrote a flight tracker that does this:

1. Every 15 seconds, ask [adsb.lol](https://adsb.lol) what's in the air nearby.
2. Take the closest plane.
3. Look up its airline and route on [adsbdb](https://www.adsbdb.com).
4. Draw it: airline, logo, flight, aircraft type, altitude, speed, and how far away it is.

The little plane points the way the real one is heading. The numbers turn green when it's climbing and orange when it's descending.

There were a few things I had never thought about. Regional airlines fly under a bigger airline's name, so I had to map those (that's why Envoy has an American logo). Flight numbers also get reused, so if the route doesn't make sense for my house, it leaves it off. And if two planes are about the same distance away, it sticks with the one it's already showing so it doesn't flip back and forth.

You don't need any API keys or a subscription for this. If nothing is up there, it says "clear skies."

## Step 7: Ask It for a Goldfish

My final step to make it more dynamic was to add an AI-enabled box that can create new backgrounds or add existing components from the library. Type what you want in the box. If it already has something that fits, it puts that up. If it doesn't, it makes one.

This is what makes it feel like magic.

![The panel showing a yellow goldfish swimming through blue water with bubbles.](/writing/delia/goldfish.jpg)

Language models can be bad at pixel art, so it doesn't work that way.

The model fills out a contract instead: this subject, these bubbles, this direction, this speed. An image model draws the fish, and my code cuts it out, shrinks it, and animates it into a GIF. The AI never writes code that runs on the Pi. The worst it can do is an ugly fish.

For the prebuilt backgrounds I made, I used Python scripts to create the animated GIFs and stuff.

I set a limit of 20 new ones a day because there's no login (and I don't want a surprise bill). I also used Cloudflare because I already use it for a bunch of my side projects, and they have the models I need with a small free tier.

We can also make graphics for holidays and special occasions. I made a bunch: a pumpkin for Halloween, a tree for Christmas, fireworks for New Year's, falling leaves for fall, and more.

![Six backgrounds as the panel draws them: a rocket, an aurora, fireworks, a pumpkin, a Christmas tree, and a starfield.](/writing/delia/backgrounds.png)

If you'd rather draw your own, drop a 128×64 GIF in the assets folder and add an entry to one Python file. The button shows up in the app on its own:

```python
"tree": {"emoji": "🎄", "brightness": 35, "layers": [
    {"type": "gif", "asset_id": "tree", "fit": "cover", "fps": 12},
]},
```

## Known Issues

Light up a big area and you'll sometimes see bright lines flash across the panel. I think the Pi is occasionally late switching a row off. The likely fix is one more soldered wire, which I will get to at some point.

It's also a clock, which I put next to another clock (I know).

![The box on a windowsill reading 9:58, with a wall clock beside it showing the same time.](/writing/delia/sill.jpg)

The code is [on GitHub](https://github.com/masonlavinder/delia), along with the [runbook](https://github.com/masonlavinder/delia/blob/main/matrix/raspberry_pi/led-matrix-setup.md) I wrote so I never have to figure all of this out again.
