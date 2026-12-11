import "server-only"

import type { Block, ColumnBlock } from "@/lib/blocks"
import { journal } from "@/lib/public-journal"

export type { Block, ColumnBlock }
export { journal }

export type Story = {
  slug: string
  kicker: string
  yesterday: string
  tomorrow: string
  deck: string
  author: string
  image: string
  imageAlt: string
  imageWidth: number
  imageHeight: number
  imagePosition: string
  imageFit?: "cover" | "contain"
  imagePlace?: "hero" | "beside"
  caption: string
  body: Block[]
}

export function yesterdayLine(text: string) {
  return `${text} is so yesterday.`
}

export function tomorrowLine(text: string) {
  return `${text} is tomorrow.`
}

export function storyText(story: Story) {
  return story.body
    .filter((block) => block.kind !== "h")
    .map((block) => block.text)
    .join("")
}

export const stories: Story[] = [
  {
    slug: "more-color",
    kicker: "I",
    yesterday: "The black wardrobe",
    tomorrow: "More color",
    deck: "More color is good. Start with one thing you can take off. Then the leg. Then the shoulder. Then the whole figure in one hue. Black can stay. It cannot be the only way you know how to get dressed.",
    author: "Hanae Sato",
    image: "/images/story-column.jpg",
    imageAlt:
      "A model in a matching yellow sweatsuit (cropped hoodie and sweatpants) with white pointed boots, standing on an outdoor basketball court.",
    imageWidth: 1600,
    imageHeight: 2215,
    imagePosition: "center center",
    caption:
      "One pigment, head to ankle. The white boot is the only contrast, and it is pointed. Photograph via Unsplash.",
    body: [
      {
        kind: "p",
        text: "The black wardrobe had a good run. A black coat, a black knit, a black trouser, a black shoe. Each piece could defend itself. Together they hid you. That used to look like taste. Now it looks like a habit you stopped questioning. More color is tomorrow. Color is how the eye finds you. Black can stay in the closet. It can be the quiet piece. It cannot be the only sentence you know how to say.",
      },
      {
        kind: "p",
        text: "Look at her before you try to be her. Yellow, head to ankle. The hoodie is cropped above the waist so a little skin can speak. The boot is white and pointed, and that boot is the balance. No logo shouting from across the court. This is the far end, the day color is the garment and not a sticker you stuck on black. Do not start there if black is still your whole personality. Walk there in order. Swap every piece in one afternoon and you look assembled. One move. Then the next. Until you can put it on and forget you are being brave.",
      },
      {
        kind: "h",
        text: "Start where you can take it off",
      },
      {
        kind: "p",
        text: "If color still makes you nervous, do not put it next to your face first. Start with something you can take off in a hallway. A bag. A shoe. A belt. A scarf tied at the waist, not looped at the neck like you are apologizing. A black coat with a colored bag is a different coat. The coat did not change. You did. One red bag is a decision. A red bag, a red shoe, and a red earring is a pile, and a pile is how color got a bad name. Ask what that color does to the rest of you. A pale bag lifts the hip. A deep green shoe under navy is almost a secret, and a secret is allowed. A tiny logo that wants credit for being color is a tag. You are not a tag.",
      },
      {
        kind: "p",
        text: "Live with that one object for a week. Wear it on the days you would have worn all black, not on the days you already feel like performing. Your coat still works. Your walk still works. The street does not need a caption. When you stop noticing the bag as an event, you are ready to put the color on your body. People quit because they begin with a dress that needs a new personality. Begin with a shoe that only needs you to walk in it. Are you willing to wear one colored thing on an ordinary Tuesday?",
      },
      {
        kind: "h",
        text: "Then give the color the leg",
      },
      {
        kind: "p",
        text: "This is the move that turns a detail into a look. Put the color on the trouser or the skirt. Keep everything above the waist quiet. Black is still useful here. So is gray, white, navy, camel, a cream that is actually cream. The top does not compete. A colored bottom is seen when you walk. It takes the stride. A colored tee over the black jean you have owned for years does the opposite. The new idea sits on your chest. Yesterday stays on your legs. A pink trouser with a white shirt looks like you decided. A pink tee with that old black jean looks like a compromise you hope nobody mentions.",
      },
      {
        kind: "p",
        text: "Once the cloth is loud, the cut has to be honest. A colored trouser should be full enough to move and exact enough at the waist to look chosen. A skinny colored jean is yesterday twice. Once because the color showed up late. Once because the leg is finished. The hem should meet the shoe on purpose. A pale color can disappear into a matching shoe, and that can be elegant. A strong color wants a white shoe or a black shoe, the way the pointed boot stops the yellow. Do not crop the ankle just to show a sock. That gap is a hesitation. Either the hem covers the shoe, or the shoe is so sure of itself that the little gap is the point.",
      },
      {
        kind: "h",
        text: "Only then, the shoulder",
      },
      {
        kind: "p",
        text: "Color from the waist up is what a room sees before it sees your face. That is why it feels bigger than a trouser. If a bright knit still feels like a costume, do not force the loudest one. Use a color that can pass, from across the room, for a neutral with a pulse. Dusty rose. Lavender. Sage. Terracotta. A powder that is not quite blue and not quite gray. They sit next to denim. They sit next to camel. They do not make a speech. If you are past the fear, pink and turquoise are the two brights that earn the volume right now. They are clear. They do not apologize. A turquoise shirt is the outfit. The jean under it should just be a jean. One metal. Not much of it.",
      },
      {
        kind: "quote",
        text: "More color is good when each color has a job. If nothing is in charge, it is just noise with a hem.",
      },
      {
        kind: "p",
        text: "Hold the cloth under your face in daylight. Not under a shop bulb that flatters everything. If it turns you gray, that shade is wrong. It is not proof you cannot wear color. Almost everyone can wear a red, a blue, a green, a yellow. The version is the work. A cool yellow and a butter yellow are not the same face. A blue with violet in it and a blue with green in it will not both love you. Pick the one that makes your eye look awake. Buy that one twice, in two weights. Five colors you rotate out of guilt is not a wardrobe. It is an apology.",
      },
      {
        kind: "h",
        text: "All the way, in one hue",
      },
      {
        kind: "p",
        text: "Full color has two grown ways, and the yellow figure is the first. One hue, head to ankle, or a few depths of the same hue until it becomes your shape. You do not need a second color. You need the cloth to feel different in the hand. A fine knit over something heavier, same family. A washed color next to a dense one. Burgundy in a tee, a cargo, and a coat. If every surface matches in shine and thickness, you look dyed after the fact. Let the pieces disagree in the hand and agree in the color. Crop the top so skin breaks the line. Point the shoe so the line has a finish. Leave the logo off. The color is already speaking.",
      },
      {
        kind: "p",
        text: "When you do want a second color, make it small and sure of itself. A yellow bag on burgundy works because those two colors know they are not related. A beige bag on burgundy looks like the burgundy lost its nerve. On the yellow set, white is the one that stays clean. Brown would drag it back toward sport. Black would hand the outfit back to the wardrobe you are leaving. White says the yellow is confident enough to stand next to nothing.",
      },
      {
        kind: "h",
        text: "Or two colors, and then stop",
      },
      {
        kind: "p",
        text: "Blocking is stricter than people remember. Two colors. Sometimes a neutral holding one of the places. A full colored skirt with a plain white top lets the skirt be the one who speaks. Pink with green. Blue with orange. They look intentional when the cuts are simple. They fall apart when every piece is also a print, a ruffle, and a logo. If you are unsure, match one thing to the hero so the eye trusts you. A red skirt and a red boot feel planned. A red skirt and a random gold sandal feel shopped. A stripe or a small check can rest the eye the way navy used to. Use that once. A print plus two brights plus a metallic is how a look tips from dressed into sorted.",
      },
      {
        kind: "p",
        text: "High and low is the version you can actually wear on a Wednesday. Take the piece you already trust. A striped shirt. A white vest. A black knit. Set it against one thing with a pulse. A long colored skirt. A lacquered coat. A saturated trouser. The trusted piece is your manners. The colored piece is the news. Do not change both on the same morning. And do not add a third headline in the bag. If the skirt is the event, the bag is leather and quiet. The jewelry is what you wear when you are not thinking about jewelry.",
      },
      {
        kind: "h",
        text: "Your face does not have to compete",
      },
      {
        kind: "p",
        text: "More color on the body means less story on the face. A strong color already does what a dark lip used to do. It ends the sentence. Add a dark lip, a contoured cheek, and a shiny lid and you have two looks fighting. Keep the mouth close to your own lip. Keep the brow where it grew. Let the skin look like skin in daylight. Hair should clear the collar. A blowout covering the shoulder of a colored coat is a second garment. Slick it, crop it, or tie it low. The yellow hood at the neck frames the face because the hair is slicked back and not also trying to be a hat. When you want an actual hat, that story is waiting. Until then the color is doing the talking. Your head does not have to imitate it.",
      },
      {
        kind: "p",
        text: "Here is the order, if you want it plain. This month: one colored bag or one colored shoe, with what you already own. Next: one colored trouser or skirt, the top quiet, the shoe decided. After that: one colored top you checked against your face in a window, not a mirror with yellow bulbs. Only then the full color, head to ankle, with one contrast at the foot. If you need a speech to explain it to a friend, it is not ready. If you can put it on and walk to the corner without fixing it, more color has stopped being an idea. It is your clothes. Are you willing to let one color speak before you ask the whole closet to?",
      },
    ],
  },
  {
    slug: "fruit",
    kicker: "II",
    yesterday: "The animal print",
    tomorrow: "Fruit",
    deck: "Leopard had its decade. Fruit can be a print, or it can be the colors the fruit already agreed on. Yellow with brown, like a banana. Red with a little green, like a strawberry. One fruit. Let everything else keep quiet so the fruit can speak.",
    author: "Nia Okonkwo",
    image: "/images/fruit.jpg",
    imageAlt:
      "A model in a sleeveless cherry-red V-neck dress with a small gold and navy floral motif and a woven tan square-buckle belt, against a flat golden-yellow ground.",
    imageWidth: 1400,
    imageHeight: 1825,
    imagePosition: "center center",
    caption:
      "Cherry red, a motif small enough to be cloth, a belt that gives the waist. The ground stays out of it. Photograph via Unsplash.",
    body: [
      {
        kind: "p",
        text: "The animal print had a good run. Leopard on a coat, snake on a shoe, a spot that did the flirting so you did not have to. It photographed. Then it was on everything, including things that were not clothes. Fruit is tomorrow. A fruit has a color, a season, and a size. Cherry is not lemon. Lemon is not fig. You cannot wear all of them at once and still look like you got dressed. The animal print asked you to be a little wild. Fruit asks you to be specific. Specific is the more modern of the two.",
      },
      {
        kind: "p",
        text: "Look at the dress before you look at the drawing. It is cherry red first. The motif is small, gold and navy, scattered like seed, not like a cartoon pinned to the chest. A belt with a real buckle takes the waist, so the skirt has a reason to move and the bodice has a reason to stop. The ground behind her is one flat color. It does not compete. Nothing on her is a pineapple with a face. Fruit is a color with a subject. The moment it becomes a joke, a shiny tee, a cover-up printed edge to edge with cocktails, you have left the clothes and walked into a costume shop. Costume is yesterday. A red dress that knows where the waist is, that is tomorrow.",
      },
      {
        kind: "h",
        text: "Name the fruit first",
      },
      {
        kind: "p",
        text: "Cherry, citrus, and berry are three closets. Treat them that way. Cherry is red against black or against white. It can go to dinner if the cloth is silk and the line of the dress is clean. A waist helps. So does a skirt that moves without a pile of ruffles. Deep cherry, the burgundy end, is evening. Black next to it is a shadow, not a second print. Bright cherry is day. It wants a white shirt or a plain sandal, not another red. On cotton it is cheerful. On silk it is a decision. On a cheap shine it is a costume, even when the drawing is pretty. Feel the cloth before you fall for the picture.",
      },
      {
        kind: "p",
        text: "Citrus is lemon and orange. Sun, a simple cut, a quiet shoe. A slip, a straight skirt, a shirt dress, a scarf. Do not add a citrus earring on top of it. Citrus is already bright. If the cut shouts too, you look like a holiday. Berry is the grown one. Raspberry, fig, that stained pink. Berry can be a color with no drawing at all. A fig trouser, a white shirt, a black shoe. That is often the most expensive-looking version, because nothing on it can date except the color, and the color is old. If you are new to this, start with berry as a solid. You will understand the family before you invite the print in.",
      },
      {
        kind: "h",
        text: "Let the fruit inspire the outfit",
      },
      {
        kind: "p",
        text: "You do not have to put the fruit on the clothes. You can let the fruit inspire the outfit. You want to have in mind the colors the fruit already agreed on. A banana is yellow and brown. Wear the yellow. Let the brown be the shoe, the belt, the bag, the stem. A strawberry is red and a little green. Wear the red down the body. Let the green be the small thing, an earring, a scarf, a shoe. That green is the cap. It is not half the outfit. If the green is as big as the red, you do not have a strawberry. You have a flag.",
      },
      {
        kind: "p",
        text: "A lemon is yellow, with white, and a little green leaf. A yellow slip. A white shirt. One green bag. Then stop. An orange is the fruit and the leaf, and the leaf stays smaller, a burnt-orange trouser and a deep green knit. Peach is blush and gold. A pale pink dress and a gold sandal, or a camel coat if you want the pit to be cloth. A fig is green on the outside and purple when you open it. Wear two of those, not all three. Blueberry is that soft blue on a darker blue. Coconut is white and brown, a white dress and a brown shoe, and you do not even have to say the word. Watermelon wants to show off. Pink, green, and white all shouting is a joke. Pink on you, one green thing, white as the shirt. That is a watermelon you can actually wear.",
      },
      {
        kind: "quote",
        text: "Match yellow and brown like a banana. Match red and a little green like a strawberry.",
      },
      {
        kind: "p",
        text: "One fruit. Yellow with brown plus red with green is a fruit salad, and a fruit salad is too many stories for one body. Let the cloth do what the fruit would have done. Yellow with some weight. Brown in suede or leather, so the stem feels different, the way a real stem does. Red that can take the light. Green that stays quieter, because a leaf is not as shiny as the berry. Your face stays out of it. A yellow dress does not need yellow on the mouth. A strawberry red does not need green on the eye. You already spent the idea on the clothes. If you remember one fruit, which one did you choose?",
      },
      {
        kind: "h",
        text: "One print. The rest keep quiet",
      },
      {
        kind: "p",
        text: "The mistake has a cute name. Do not use it. Tutti-frutti. Two fruit prints in one outfit, or one fruit print plus a floral plus a stripe, and you are dressing a table. One printed piece. Everything else solid. White linen, black tailoring, navy, tan leather, a cream that is actually cream. The solid is not you losing your nerve. It is what makes the fruit look chosen. A cherry skirt with a white tee is a Tuesday. A cherry skirt with a lemon blouse needs a set and a photographer. Dress for the Tuesday, and for the dinner after it.",
      },
      {
        kind: "p",
        text: "If you want the solids to feel related to the print, lift one color out of it. The green of a leaf becomes the shoe. The black of a seed becomes the bag. The gold of a stem becomes one bracelet, not five. Do not match every color or the outfit starts pointing at itself. One echo is enough. Three echoes are a costume. The belt in the photograph is the right kind. It is not printed. It is shaped. It answers the red by giving the waist a job. A thin gold chain could do a smaller version of the same job. A cherry-shaped buckle would undo it.",
      },
      {
        kind: "quote",
        text: "If the print is the wit, the cut has to keep a straight face. A fruit without a waist is a tablecloth that learned to walk.",
      },
      {
        kind: "h",
        text: "Cloth, waist, and a straight face",
      },
      {
        kind: "p",
        text: "The cloth changes the meaning faster than the drawing does. The same cherry, on silk, with a marked waist, feels like you meant it. The line is the structure. The print is the surprise inside it. On linen or cotton, that cherry becomes lunch, a market, a warm afternoon. Cut it simply. A skirt, a shirt, a dress you can sit in. A knit with a small cherry needs a plain trouser, not a printed one, and not a trouser so covered in logos that the fruit becomes one more patch. If you cannot imagine the piece in a solid and still want it, you do not want the piece. You want the joke. Jokes do not survive a second season.",
      },
      {
        kind: "p",
        text: "Once the print is bigger than a scatter, the waist has to show up. Fruit is round. Clothes that are also round, no belt, no seam, no shoulder, turn your body into more fruit. A belt. A real shoulder. A sharp shoe. A blazer that is tailored and not a costume blazer in the same print. That is the straight face. Put the playful cloth with a serious cut. A silk skirt in raspberry, an oversized black blazer, a pointed pump. That is evening. The same skirt with a straw wedge and a shell necklace is a resort you are not at. Know which day it is. The photograph chooses the serious cut. Sleeveless. Waist marked. Skirt full, but hemmed like a dress.",
      },
      {
        kind: "h",
        text: "What you do not add",
      },
      {
        kind: "p",
        text: "Do not put a cherry earring on a cherry dress. The drawing is already the jewel. Jewelry should be metal, small, and sure of its shape. A hoop. A single chain. A ring you already owned. Hands otherwise bare. A watch is allowed because it is a tool. A stack of charm bracelets shaped like fruit is not. Not on this dress. Not on a lemon slip. Not on a fig trouser. If you love the novelty, put it on a black coat on a day when nothing else is fruit. One object can be the whole idea. A beaded lemon bag on navy. A cherry scarf at the neck of a white shirt, and then no other cherry. People buy too many because the print is fun in a picture and lonely in a closet. Buy one excellent piece. Wear it twelve ways. That is more fashion than four cheaper fruits that only match each other.",
      },
      {
        kind: "p",
        text: "The shoe tells the truth about whether you mean it. A lemon dress with a structured mule, a slingback, or a clean loafer can go into a city. The same dress with a heavy espadrille announces a holiday, even on a side street. That announcement is the problem. Match the day, not the theme. If the dress is playing, the shoe can be plain. If the dress is silk and strict, the shoe can be a little precious. It should still be a shoe, not a fruit. Same for the bag. Raffia is a material, not a personality. It works when you are already in citrus and the day is warm. At night, leather. One bag. Fruit does not need a second voice.",
      },
      {
        kind: "h",
        text: "Day, then after dark",
      },
      {
        kind: "p",
        text: "For day, choose something you can walk in. A cherry midi, a white shirt tucked, a flat or a low heel. A citrus slip under a navy jacket you take off when you arrive. A berry trouser, a black knit, a shoe that is not a sneaker unless the sneaker is plain leather and the only casual thing on you. Hair can be easy. The print is the effort. Keep makeup close to your skin. A stain in the family of the fruit is enough, and only if the print is small. If the dress is already bright cherry from neck to hem, the mouth should be your mouth. You spent the color on the clothes.",
      },
      {
        kind: "p",
        text: "After dark, fruit works when the shape gets stricter, not louder. The same cherry on a better cloth. A black shoe. No second pattern. Hair polished or simply tied, so the red can be the event. The skirt can have volume. Almost nothing else can. A full skirt moves. It has air. The motif gets to be a surface instead of a label stuck on your body. If your evening piece is a skirt, give it a black top with a neckline and a shoulder. Not a top that is also a print, a feather, and a slogan. Sit down in it before you leave. Fruit that only works standing is a photograph. Fruit you can sit in is a dress.",
      },
      {
        kind: "p",
        text: "The shops will blur this. Vegetable prints, cocktail prints, and fruit prints are being sold as one summer. They are not. A tomato can be as sharp as a cherry if it follows the same rules. One motif. A real cloth. A waist. A straight face. A piña colada printed on polyester does not become fashion because someone called it a trend. Ask of any piece: if I took the joke off, would I still want the color, the cut, and the cloth? If yes, it is fruit, and fruit is tomorrow. If no, leave it. Wear the cherry. Give it a belt. Or skip the drawing and wear what the fruit already agreed on. Yellow with brown, the banana. Red with a little green, the strawberry. Let the rest of you stay quiet enough that the fruit can be heard. If you remember one thing, which fruit did you actually choose?",
      },
    ],
  },
  {
    slug: "hats",
    kicker: "III",
    yesterday: "The bare head",
    tomorrow: "The hat",
    deck: "Hair had its decade of doing all the framing. The hat is the first line of the outfit. A brim that clears the cheek. A crown that fits the head you have. Clothes simple enough to let it speak.",
    author: "Rafael Quinn",
    image: "/images/hats-look.jpg",
    imageAlt:
      "A model in a bright yellow flowing sundress, a wide-brimmed green felt hat, dark brown lace-up shoes, and a long-strap brown leather purse, full length on a city street.",
    imageWidth: 720,
    imageHeight: 1280,
    imagePosition: "center center",
    caption: "",
    body: [
      {
        kind: "p",
        text: "The bare head had a good run. A blowout, a slick, a curtain of something expensive. Hats were left to weddings, to costumes, to the person who wanted to be noticed for owning a hat rather than for how the clothes sat. That arrangement is finished. The clothes of the moment are simpler than the hair we used to hide inside: a pale dress, a coat with a clean shoulder, a trouser that falls straight. When the body is that quiet, the head is the last place to cut a line. The hat is tomorrow because it is tailoring what you wear above the brow. It has a brim, a crown, a color, and a relationship to your shoulders. It is not an accessory you add after the outfit is done. It is the first line of the outfit.",
      },
      {
        kind: "p",
        text: "Hat to shoe, you want to have in mind everything speaks. The Green hat pops out the moment you arrive showing confidence and a thorough self. A bright yellow sundress to add to the spice: thin straps that give a sense of freedom as your shoulders get some sun. A bodice that stops at the waist to capture your curves, the shoes bring balance to the Bold Green hat to complete your story to the eye. If you remember one thing from the picture, what would it be?",
      },
      {
        kind: "h",
        text: "The brim, the crown, the head you have",
      },
      {
        kind: "p",
        text: "Three things matter more than the romance of any one style. The brim should at least meet the widest part of your face. A brim that dies inside the cheekbones makes the head look bigger, because the frame ends before the thing it is framing. That is why a hat that looked charming in a close mirror looks wrong when you see your whole self. The crown adds length. A shorter, wider face can use that length. A long face usually cannot. A tall fedora that looked dramatic on a stand will make you look longer still. Fit is not a mood. A small hat perches and widens you. A large hat slides, cuts your eye, and makes you fix it with your hand all day. Measure your head. If you are between sizes, take the larger one only if the band can be tightened. A hat you are always rescuing is not a hat you will wear. It is a sculpture.",
      },
      {
        kind: "p",
        text: "Then look at your shoulders. The hat does not end at the hairline. A broader shoulder, or a coat with some structure, can carry a wider brim. A narrow frame gets swallowed by that same brim. A beret or a short brim will treat you better. The Green hat in the picture clears the cheek, and you can see her from hat to shoe. A black felt, a bucket, a boater should do the same for you. Tilt is its own decision. A little forward can shorten a long face. A tilt to the side breaks a square jaw, which is often what you want. Do not bend a brim into a curve it was not made to hold. If it springs back, the hat is telling you its line. Listen.",
      },
      {
        kind: "h",
        text: "Which hat, and for which day",
      },
      {
        kind: "p",
        text: "A beret is the hat most people mean when they say they might. Large and loose, or smaller and close. Smaller often suits a rounder face. Larger suits a longer, sharper one. There are three honest ways to wear it. All three are correct. Straight: the band sits level, the edge folded under, the cloth even. That one belongs with a coat, a plain shoe, and no fussy collar fighting the band. Slanted: the cloth pulled over one brow. Sharper. It needs a clean neck. Back: the cloth shifted toward the nape. Softer. It only works if your hair is not also trying to be big. Pick one. Set it before you leave the mirror. A beret you adjust in public is a beret you do not trust.",
      },
      {
        kind: "p",
        text: "A bucket is the low crown and the soft brim. It is often right for a long face, or for anyone who wants width without a ceremony. It still has to fit. A bucket in your eyes is not a mood. It is too big. A cap with a real brim, not a logo cap from a gift shop, can be the city hat. Close. Good with a coat. Wrong with a dress that is already trying to be sweet. The hat in the picture is green felt, wide brim, worn level and close to the head. It is not the color of the dress. It does not need to be. The yellow is one clean field. The hat is the pop. The brown shoe and the long-strap purse keep it from floating. A wide straw is the other daytime hat, for warm light and a bare shoulder. A tall evening hat is a different instrument. It looks sweet when the rest of you is sweet, and serious when the look is severe. If you are not ready for severe, do not start there. Start with the beret or the straw, on a day you already know how to dress.",
      },
      {
        kind: "quote",
        text: "Put the hat on before you do your hair. The head has a line now. The hair lives under it.",
      },
      {
        kind: "h",
        text: "The hair lives under the band",
      },
      {
        kind: "p",
        text: "Volume goes under the hat or it goes away. A low tail, a braid, a bun at the nape, hair worn down with the wave starting at the jaw. Those survive. A quiff, a teased crown, a high blowout, anything that needs the top of the head, those do not. The hat wins by pressure. Plan for that. If you have bangs, sweep them or tuck them. A fringe fighting a brim looks like an accident. Short hair is not a problem. It is a reason to pick a hat that shows the shape you actually have at the nape. In the picture the hair falls from under the brim to the shoulder, out of the hat’s way. It does not build a second shape on top. The hair is the stem. The hat is the flower. You do not need two flowers.",
      },
      {
        kind: "p",
        text: "A hat sits closer to your skin than any coat. It will change your face more than a shoe ever has. Fair skin often looks cleaner in sand, camel, gray, and navy than in a dead black that drains it. Black can still be right if your eye and your brow are strong enough to hold it. Deeper skin can carry wine, a racing green, a true red, a black that looks like cloth and not like a hole. A hat the color of your eyes will do more for you than a hat the color of the season. The picture is the stricter way. The sundress is one bright yellow. No print. No second color in the cloth. The Green hat is allowed to be new because nothing else is asking to be the idea. The brown shoes and the long-strap purse hold the yellow down. What fails is a third bright. Green at the head, yellow on the body, and a red bag in the hand. Two notes and a brown balance is a look. Three brights is a diagram. If your clothes are already patterned, take the hat from a color already there, or keep it quiet. If the dress is one clean color, the hat may be the other one. Do not add a third.",
      },
      {
        kind: "h",
        text: "Take something off",
      },
      {
        kind: "p",
        text: "A hat replaces the other framing. It does not join it. When the hat is on, take off the necklace that sits in the jaw, unless it is so fine it disappears. Take off the earring that hits the brim. A small stud, or nothing. A scarf plus a hat is two necks. One of them has to go. The collar under a beret should be low or sharp, not a ruffle climbing into the band. The clothes under the hat should be plain enough to be led. That is the whole point of the yellow sundress. Thin straps. A skirt with flow. No jewel climbing toward the brim. The brown shoes and the long-strap purse are the only other objects, and they are the same brown. If you needed a statement earring, a printed scarf, and a hat, you needed to take something off. One bag. Plain. On a long strap at the hip, away from the face.",
      },
      {
        kind: "p",
        text: "The coat and the hat have to be the same scale. A large coat with a real lapel can take the straw or a wide felt. A skinny coat with a tiny collar looks uneasy under a huge brim, like the head belongs to someone else. A clean coat wants a clean brim. A softer coat can take the beret pushed back. In the cold, the straight beret earns its place. Band low. Ears covered. That is not a loss of style. Clothes that also work are still clothes. In the heat, the straw earns its place the same way. You do not need a ribbon that repeats a print from your dress. The material is the decoration. Straw, felt, a crisp cotton. Let it be seen.",
      },
      {
        kind: "h",
        text: "How you know it is yours",
      },
      {
        kind: "p",
        text: "Try two hats that do opposite things. Decide in a full-length mirror and a walk to the door, not in a selfie from above. One taller in the crown. One lower and wider. Wear each where it wants to sit. Then try one tilt. Keep the hair and the clothes the same, so you are judging the hat. The right one will repeat a line you like in your face, or answer a line you are tired of. A round face does not need to be fixed. A diagonal beret if you want length. A rounded bucket if you want the curve. Neither one is a moral choice. The wrong hat makes you touch it, apologize for it, or stand very still so it will not move. A hat you can forget for ten minutes is a hat that fits your life. Buy that one. Leave the one that only works if you hold your chin at an angle.",
      },
      {
        kind: "p",
        text: "Wear it on an ordinary day first. Not the wedding. Not the photograph you promised someone. A Tuesday. The coat you trust. The shoe you can walk in. Set it at home. Put the hair where the band will allow. Take off the extra jewel. Then leave. If you feel costumed for the first block, that is information, not failure. The brim may be too wide. The crown may be too tall. The rest of the outfit may be too busy. Change one of those. Not your nerve. The bare head can come back in a season when the clothes are doing enough framing on their own. They are not doing it now. Put the hat on. Let the hair follow.",
      },
      {
        kind: "h",
        text: "How do you walk when no one is watching?",
      },
      {
        kind: "p",
        text: "How do you walk when no one is watching? Walk with your head up like you are walking a stage. Confidence in front of others is created when you are alone.",
      },
      {
        kind: "quote",
        text: "Are you willing to walk 1,000 catwalks in your backyard or living room by yourself?",
      },
      {
        kind: "p",
        text: "One length of the room. The yellow sundress. The Green hat. The brown shoes. Let the skirt move. Turn. Come back with your head up. No audience. No photograph. You are building that confidence before anyone gets to see it. When people finally look, you are only repeating a walk you already did for yourself.",
      },
    ],
  },
  {
    slug: "vest",
    kicker: "VI",
    yesterday: "The hoodie",
    tomorrow: "The vest",
    deck: "A logo on the chest had a long run. The vest is a button, a collar, and a shoulder that has to be yours. Cream hat. White shirt. Fitted jean. Dark brown suede boot. Hat to boot, everything speaks.",
    author: "Rafael Quinn",
    image: "/images/men-vest.jpg",
    imageAlt:
      "A man in a cream hat, charcoal vest, white long-sleeve collared shirt, fitted dark jeans, and dark brown suede boots, full length on a city sidewalk.",
    imageWidth: 720,
    imageHeight: 1280,
    imagePosition: "center center",
    caption: "",
    body: [
      {
        kind: "p",
        text: "The hoodie had a good run. A logo on the chest, a jean you did not think about, a sneaker that did the walking for you. It was easy. Easy started to look like you never got dressed. That arrangement is finished. The vest is tomorrow. A vest has buttons, a collar under it, and a shoulder it has to respect. It is not a jacket you throw on after the outfit is done. It is the line down the center of you.",
      },
      {
        kind: "p",
        text: "Look at him before you try to be him. Cream hat, level on the head. A white long-sleeve shirt with a real collar. A dark vest, buttoned, cut so it stops at the waist and lets the shirt finish. Fitted jeans. Dark brown suede boots, both of them on the ground. Nothing on him is shouting. The hat is quiet. The vest is the structure. The boot is the balance. If you remember one thing from the picture, what would it be?",
      },
      {
        kind: "h",
        text: "Hat to boot, everything speaks",
      },
      {
        kind: "p",
        text: "Hat to boot, you want to have in mind everything speaks. The cream hat is the first thing they see when you arrive. It shows you decided before you left the house. A bright hat would fight the vest. Cream lets the vest be the idea. The white shirt is there so the vest has something clean to sit on. If the shirt is a print, you do not have a vest. You have a pile. The jean is fitted so the leg is yours, not a bag you are hiding in. The dark brown suede boot holds the cream hat down. Light at the head. Dark at the foot. That is the story.",
      },
      {
        kind: "quote",
        text: "The cream hat pops quiet. The vest does the talking. The suede boot finishes it.",
      },
      {
        kind: "h",
        text: "The shirt has to be a shirt",
      },
      {
        kind: "p",
        text: "A long sleeve is not a suggestion. The cuff has to show. A vest with a bare forearm looks like you lost the shirt on the way out. Collar up, collar neat, top button open if you want air. Not three buttons open. That is a different costume. White is the cleanest version. A pale blue can work if it stays pale. A black shirt under a dark vest disappears, and then you paid for a vest nobody can see. Tuck the shirt. A shirt tail hanging under a vest is yesterday trying to come back. The vest is the waist. Let it be the waist.",
      },
      {
        kind: "p",
        text: "Button the vest. Not all the way to the throat if the collar needs room, but buttoned enough that it has a shape. An open vest is a scarf with buttons. You can see his: closed, sitting on the shirt, ending where the jean begins. That break at the waist is how the eye knows you have a body and not a column of cloth. If the vest is too long, it covers the jean and you look hemmed in. If it is too short, it looks borrowed. It should meet the top of the jean and stop.",
      },
      {
        kind: "h",
        text: "Fitted means fitted",
      },
      {
        kind: "p",
        text: "The jean is where men lie to themselves. Too skinny and you cannot walk. Too loose and the vest did all that work for nothing, because the bottom half went back to the hoodie years. Fitted means the thigh is close and the knee can still bend. The hem meets the boot. It does not puddle on the suede. It does not stop halfway up the ankle so a sock can make a speech. Dark denim. A wash that is almost clean. A ripped knee under this hat is a joke. You already chose the vest. Do not undo it at the knee.",
      },
      {
        kind: "p",
        text: "One jean. The one that fits today, not the one that fit in a picture from three years ago. Sit down in it before you leave. If the vest rides up and the shirt comes out, fix the shirt, not your posture. Stand up. Walk to the door. If you have to pull the jean down every block, it is not fitted. It is climbing. Leave it.",
      },
      {
        kind: "h",
        text: "The boot is suede, and it is brown",
      },
      {
        kind: "p",
        text: "Dark brown. Suede. Not a sneaker you colored brown. Not a shiny dress shoe that wants a wedding. The suede boot is soft enough for the day and serious enough for the vest. In the picture both boots are on the pavement. You can see the sole. That is the point. A boot you crop out of the mirror is a boot you are not committed to. Wear the pair. Clean the nap. A suede brush lives by the door now. If you will not take care of the nap, wear leather and be honest. The hat is cream. The boot is the dark answer to it. They are a set even though they never touch.",
      },
      {
        kind: "p",
        text: "The height of the boot stays low. An ankle boot. A Chelsea if the side is clean. No buckle screaming from across the street. No lug sole thick enough to be a truck. The vest is tailored. The boot should be able to stand next to it without apologizing. Sock dark, or no sock showing. A white sport sock under this outfit sends you back to the hoodie. You just left.",
      },
      {
        kind: "h",
        text: "The cream hat is the first line",
      },
      {
        kind: "p",
        text: "Put the hat on before you decide the rest is finished. The head has a line now. The hair lives under it. Short hair is not a problem. It is the reason the hat can sit close. If your hair is trying to be a second hat, cut the volume or lose the brim. The brim should clear the brow enough that your eyes still exist. A hat in your eyes is not a mood. It is too big. Level. Not a costume tilt on the first day. You can tilt it once you can forget you are wearing it.",
      },
      {
        kind: "p",
        text: "Cream, not white-white, not yellow. Cream sits next to the white shirt without matching it like a uniform. The vest is dark so the hat can be light. If you flip it, a black hat and a cream vest, you have a different story and you should mean it. This one is the picture. Light on the head. Dark through the middle. Dark brown at the foot. Do not add a third color in the bag. One bag if you need one. Leather, brown, close to the boot. A bright bag and this hat cannot share a sidewalk.",
      },
      {
        kind: "quote",
        text: "Are you willing to wear the vest on a Tuesday, when nobody is taking the picture?",
      },
      {
        kind: "h",
        text: "How do you walk when no one is watching?",
      },
      {
        kind: "p",
        text: "How do you walk when no one is watching? Walk with your head up like you are walking a stage. The hat stays because your chin is not hiding. Confidence in front of others is created when you are alone. One length of the room. The cream hat. The vest buttoned. The fitted jean. The dark brown suede boots. Turn. Come back. No audience. No photograph.",
      },
      {
        kind: "p",
        text: "If the hat makes you touch it every ten steps, it does not fit. If the vest makes you hold your arms out like a mannequin, it is too tight in the shoulder. If the boot makes you watch the ground, the sole is wrong or your nerve is. Change the thing that is wrong. Not the decision to get dressed. The hoodie can stay in the drawer for the day you are moving house. It is not the day you want to be seen. Put the hat on. Button the vest. Let the boot hit the ground like you meant to arrive.",
      },
    ],
  },
]

export function getStory(slug: string) {
  return stories.find((story) => story.slug === slug)
}

export function neighborStories(slug: string) {
  const index = stories.findIndex((story) => story.slug === slug)
  return {
    previous: index > 0 ? stories[index - 1] : undefined,
    next: index >= 0 && index < stories.length - 1 ? stories[index + 1] : undefined,
  }
}

export type SearchHit = { kicker: string; href: string }

export function previewEnd(body: Block[]) {
  let paragraphs = 0
  for (let index = 0; index < body.length; index++) {
    if (body[index].kind === "p") paragraphs += 1
    if (paragraphs === 2) return index + 1
  }
  return body.length
}

export function storyPreview(body: Block[]) {
  return body.slice(0, previewEnd(body))
}

export function storyRemainder(body: Block[]) {
  return body.slice(previewEnd(body))
}

export const letterLockId = "letter:p-phone"

export function letterParts() {
  const index = edit.essay.findIndex((block) => block.id === letterLockId)
  const cut = index < 0 ? edit.essay.length : index
  return {
    preview: edit.essay.slice(0, cut),
    remainder: edit.essay.slice(cut),
    signoff: `${journal.editor}, editor`,
  }
}

export function searchJournal(query: string): SearchHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const hits: SearchHit[] = []
  for (const story of stories) {
    const haystack = [
      story.kicker,
      story.yesterday,
      story.tomorrow,
      story.deck,
      story.author,
      story.caption,
      ...story.body.map((block) => block.text),
    ]
      .join(" ")
      .toLowerCase()
    if (haystack.includes(needle)) {
      hits.push({ kicker: story.kicker, href: `/stories/${story.slug}` })
    }
  }
  const letter = [edit.kicker, edit.title, ...edit.essay.map((block) => block.text)]
    .join(" ")
    .toLowerCase()
  if (letter.includes(needle)) hits.push({ kicker: edit.kicker, href: "/letter" })
  return hits
}

const columnOpening =
  "There is a specific kind of silence that exists only in the first twenty minutes after waking, before the world has had a chance to announce its expectations of you. It is a fragile, unpolished space. The light in the room has not yet been curated for an angle. Your face has not yet settled into the expressions you use to navigate conversations, negotiate respect, or signal approachability. Your body is simply a body—warm, heavy with sleep, entirely unconcerned with how it translates to an observer."

export const edit = {
  title: "IV",
  kicker: "IV",
  standfirst: columnOpening,
  selfLove: {
    title: "Self-love",
    line: "Create one daily routine just for you.",
    paragraphs: [columnOpening],
  },
  essay: [
    { id: "letter:h-threshold", kind: "h", text: "I. The Threshold of the Unwatched Morning" },
    { id: "letter:p-silence", kind: "p", text: columnOpening },
    {
      id: "letter:p-phone",
      kind: "p",
      text: "Most people abandon this space within seconds. The hand reaches out before the eyes have fully adjusted, finding the smooth, cold glass of the phone. With a single tap, the bedroom ceases to be a private sanctuary and becomes a public square. Suddenly, you are looking at someone else’s morning, someone else’s opinion, someone else’s carefully edited proof of life. Before your feet have even touched the floor, you have entered an audience, and the moment you become an audience, you begin to prepare for your own turn on stage.",
    },
    {
      id: "letter:p-routine",
      kind: "p",
      text: "Create one daily routine just for you. Not for the picture. Not for the people who will see you later.",
    },
    {
      id: "letter:p-rebellion",
      kind: "p",
      text: "To build a routine that belongs entirely to you is a quiet act of rebellion in a culture obsessed with documentation. We live in an era where experiences are frequently treated as raw material for external validation. A quiet cup of coffee becomes a still life to be framed; a morning run becomes a metric to be shared; an outfit becomes a broadcast. Even when we do not literally take a photograph, we often carry an invisible camera in the back of our minds, constantly checking how our actions would look if someone were watching. We adjust our posture, curate our habits, and choose our aesthetic based on an imagined spectator.",
    },
    {
      id: "letter:p-spectator",
      kind: "p",
      text: "When you strip away the spectator, what remains? That question is the foundation of everything that follows. If no one were ever going to see you today—if there were no meetings, no errands, no chance encounters on the sidewalk, no lens to capture the light hitting your shoulders—how would you treat yourself? What would you drink first? How would you move? What would you put against your skin?",
    },
    {
      id: "letter:p-blueprint",
      kind: "p",
      text: "The answers to those questions form the blueprint of a life that is lived from the inside out rather than the outside in.",
    },
    { id: "letter:h-water", kind: "h", text: "II. Water Before the Phone" },
    {
      id: "letter:p-boundary",
      kind: "p",
      text: "Every ritual needs a clean beginning, a physical boundary that separates the passive state of sleep from the active state of inhabiting your own life. That boundary is water before the phone.",
    },
    {
      id: "letter:p-simple",
      kind: "p",
      text: "It sounds almost too simple to matter, yet its power lies precisely in its refusal to be complicated. When you wake up, your body is dehydrated, quiet, and waiting for instructions. Reaching for a glass of water before reaching for a screen establishes an immediate hierarchy: your physical vessel comes before your digital footprint. Your internal state takes precedence over external noise.",
    },
    {
      id: "letter:p-reverse",
      kind: "p",
      text: "Consider what happens when you reverse that order. When the phone comes first, your nervous system is immediately hijacked by things outside your control. A headline triggers low-grade anxiety; a message demands an emotional response; an image sparks a subtle, unconscious comparison. Your heart rate shifts, your jaw tightens slightly, and your mind begins racing ahead into the day’s obligations before you have even acknowledged that you are awake. You have given away the very first moments of your consciousness to strangers, algorithms, and demands.",
    },
    {
      id: "letter:p-sovereignty",
      kind: "p",
      text: "Water before the phone is a declaration of sovereignty. You sit up. You feel the weight of your limbs. You walk to the kitchen or reach for the glass on your nightstand, and you drink. You feel the cool liquid travel down your throat, waking up your stomach, clearing the dryness from your mouth. There is nothing to post about this. There is no aesthetic to optimize. It is pure, unadorned maintenance of the self.",
    },
    {
      id: "letter:p-unreachable",
      kind: "p",
      text: "In those few seconds while you drink, you are completely unreachable. You are not a brand, an employee, a partner, a friend, or a silhouette in someone else’s periphery. You are simply a living organism tending to its most basic requirement. By honoring that requirement first, you send a clear, unmistakable signal to your own mind: I belong to myself before I belong to anyone else.",
    },
    { id: "letter:h-piece", kind: "h", text: "III. The First Piece on Your Skin" },
    {
      id: "letter:p-touch",
      kind: "p",
      text: "Once the body is awake, the next threshold is touch. Before the armor of the day goes on, before the structured layers and the deliberate styling, there is the first piece—the garment that sits directly against your skin.",
    },
    {
      id: "letter:p-hidden",
      kind: "p",
      text: "We rarely pay attention to this layer because it is usually hidden. In a world driven by appearances, anything beneath the surface is treated as an afterthought, something functional to be rushed past on the way to what people will actually see. Yet the first piece is the only part of your wardrobe that you experience continuously, without interruption, from the moment you put it on until the moment you take it off.",
    },
    {
      id: "letter:p-choose",
      kind: "p",
      text: "Choose the first piece because it feels like you on your skin.",
    },
    {
      id: "letter:p-fabric",
      kind: "p",
      text: "Think about the difference between fabric chosen for an observer and fabric chosen for the wearer. Fabric chosen for an observer is often stiff, restrictive, scratchy, or precarious. It requires constant micro-adjustments—pulling a hem down, shifting a strap, holding your breath slightly so a seam lies flat. It looks effortless from six feet away, while up close it is a source of low-level friction and distraction. You spend the day managing the garment rather than living inside it.",
    },
    {
      id: "letter:p-wearer",
      kind: "p",
      text: "Fabric chosen for the wearer does the opposite. It breathes. It moves when you move. Whether it is soft, washed cotton, smooth silk, heavyweight jersey, or worn-in linen, it meets your skin without resistance. When you put it on, your shoulders drop half an inch. Your breathing deepens because nothing is pinching, binding, or demanding your vigilance.",
    },
    {
      id: "letter:p-comfort",
      kind: "p",
      text: "This is not about luxury for the sake of status; it is about intimacy with your own physical reality. When the first layer against your skin feels right, it creates a quiet baseline of comfort that",
    },
  ] satisfies ColumnBlock[],
}
