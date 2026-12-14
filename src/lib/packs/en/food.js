// Еда: овощи и фрукты, продукты, блюда, напитки и кафе, готовка и вкус.

export const FOOD = [
  {
    id: 'fruitveg',
    name: '🥕 Овощи, фрукты, ягоды',
    old: 'apple|potato|vegetable|fruit|orange',
    words: `
banana | банан | A banana for breakfast.
pear | груша | A sweet pear.
grapes | виноград | A bunch of grapes.
lemon | лимон | Tea with lemon.
lime | лайм | A slice of lime.
peach | персик | A juicy peach.
apricot | абрикос | Dried apricots.
plum | слива | A purple plum.
cherry | вишня, черешня | Cherry pie.
strawberry | клубника | Strawberries and cream.
raspberry | малина | Raspberry jam.
blueberry | черника | Blueberry muffins.
blackcurrant | чёрная смородина | Blackcurrant juice.
watermelon | арбуз | A big watermelon.
melon | дыня | A slice of melon.
pineapple | ананас | Pizza with pineapple.
mango | манго | A ripe mango.
kiwi | киви | A green kiwi.
tangerine | мандарин | Tangerines at New Year.
grapefruit | грейпфрут | Grapefruit juice.
pomegranate | гранат | Pomegranate seeds.
avocado | авокадо | Toast with avocado.
coconut | кокос | Coconut milk.
berry | ягода | Fresh berries.
tomato | помидор | A red tomato.
cucumber | огурец | Cucumber salad.
carrot | морковь | Carrot cake.
onion | лук | Chop an onion.
garlic | чеснок | Garlic bread.
cabbage | капуста | Cabbage soup.
pepper | перец (овощ; специя) | A red pepper.
lettuce | салат-латук | A lettuce leaf.
broccoli | брокколи | Eat your broccoli!
cauliflower | цветная капуста | Fried cauliflower.
beetroot | свёкла | Beetroot soup.
radish | редиска | Fresh radishes.
pumpkin | тыква | Pumpkin soup.
zucchini | кабачок, цукини | Grilled zucchini.
eggplant | баклажан | Eggplant with cheese.
corn | кукуруза | Corn on the cob.
peas | горох, горошек | Green peas.
beans | фасоль, бобы | Baked beans.
mushroom | гриб | Mushroom soup.
spinach | шпинат | Spinach salad.
celery | сельдерей | Celery sticks.
dill | укроп | Potatoes with dill.
parsley | петрушка | Fresh parsley.
herbs | зелень, травы | Fresh herbs.
olive | оливка, маслина | Green olives.
nuts | орехи | A handful of nuts.
walnut | грецкий орех | Walnut cake.
peanut | арахис | Peanut butter.
almond | миндаль | Almond milk.
seeds | семечки, семена | Sunflower seeds.
raisins | изюм | Cookies with raisins.
ripe | спелый | A ripe banana.
peel | кожура; чистить | Banana peel.
seed | косточка, семечко | A cherry seed.
`,
  },
  {
    id: 'products',
    name: '🍞 Продукты и блюда',
    old: 'bread|cheese|egg|meat|chicken|fish|rice|soup|pizza|cake|sugar|salt|milk|food|meal|breakfast|lunch|dinner',
    words: `
butter | сливочное масло | Bread and butter.
oil | растительное масло | Olive oil.
flour | мука | A kilo of flour.
pasta | макароны, паста | Pasta with cheese.
noodles | лапша | Chicken noodles.
cereal | хлопья (сухой завтрак) | A bowl of cereal.
oatmeal | овсянка | Oatmeal for breakfast.
porridge | каша | Hot porridge.
buckwheat | гречка | Buckwheat with milk.
honey | мёд | Tea with honey.
jam | варенье, джем | Strawberry jam.
ketchup | кетчуп | Fries with ketchup.
mayonnaise | майонез | Salad with mayonnaise.
mustard | горчица | Sausage with mustard.
sauce | соус | Tomato sauce.
vinegar | уксус | A bit of vinegar.
spices | специи | Hot spices.
beef | говядина | Roast beef.
pork | свинина | Pork chops.
lamb | баранина; ягнёнок | Lamb with rice.
turkey | индейка | Turkey for Christmas.
sausage | колбаса, сосиска | A hot sausage.
ham | ветчина | A ham sandwich.
bacon | бекон | Bacon and eggs.
steak | стейк | A juicy steak.
minced meat | фарш | Minced meat for burgers.
meatballs | фрикадельки, тефтели | Spaghetti and meatballs.
cutlet | котлета | Cutlets with potatoes.
seafood | морепродукты | I love seafood.
shrimp | креветка | Fried shrimp.
salmon | лосось | Grilled salmon.
tuna | тунец | A tuna sandwich.
yogurt | йогурт | Strawberry yogurt.
cream | сливки | Coffee with cream.
sour cream | сметана | Soup with sour cream.
cottage cheese | творог | Cottage cheese with jam.
kefir | кефир | A glass of kefir.
sandwich | бутерброд, сэндвич | A cheese sandwich.
salad | салат | A green salad.
burger | бургер | A burger and fries.
fries | картошка фри | Large fries, please.
chips | чипсы (амер.); картошка фри (брит.) | A bag of chips.
mashed potatoes | картофельное пюре | Fish with mashed potatoes.
cookie | печенье | A chocolate cookie.
biscuit | печенье (брит.) | Tea and biscuits.
chocolate | шоколад | A bar of chocolate.
candy | конфета, сладости | Kids love candy.
sweets | сладости, конфеты (брит.) | Too many sweets.
ice cream | мороженое | Vanilla ice cream.
pie | пирог | Apple pie.
pancake | блин, оладья | Pancakes with honey.
toast | тост, поджаренный хлеб | Toast with butter.
omelette | омлет | A cheese omelette.
scrambled eggs | яичница-болтунья | Scrambled eggs for breakfast.
fried eggs | яичница-глазунья | Two fried eggs.
boiled egg | варёное яйцо | A soft-boiled egg.
dumplings | пельмени, вареники | Russian dumplings.
roll | булочка; ролл | A sweet roll.
bun | булочка | A bun with raisins.
loaf | буханка | A loaf of bread.
slice | ломтик, кусок | A slice of pizza.
snack | перекус | A healthy snack.
dessert | десерт | Ice cream for dessert.
vegetarian | вегетарианский; вегетарианец | A vegetarian meal.
frozen food | замороженные продукты | Frozen food is in the freezer.
canned food | консервы | Canned food lasts long.
groceries | продукты (покупки) | Buy groceries.
`,
  },
  {
    id: 'drinks',
    name: '☕ Напитки, кафе и ресторан',
    old: 'coffee|tea|juice|water|drink|cafe|restaurant|menu|bill|order|dinner',
    words: `
waiter | официант | Call the waiter.
waitress | официантка | The waitress is nice.
tip | чаевые | Leave a tip.
receipt | чек | Can I have the receipt?
check | счёт (амер.) | Check, please!
takeaway | еда навынос | A takeaway coffee.
to go | с собой (о еде) | A latte to go, please.
for here | здесь (поесть на месте) | For here or to go?
starter | закуска | Soup as a starter.
main course | основное блюдо | Steak for the main course.
side dish | гарнир | Rice as a side dish.
portion | порция | A big portion.
reservation | бронь (столика) | I have a reservation.
book a table | забронировать столик | Book a table for two.
table for two | столик на двоих | A table for two, please.
beer | пиво | A glass of beer.
wine | вино | Red wine.
lemonade | лимонад | Cold lemonade.
soda | газировка | A can of soda.
sparkling water | газированная вода | Sparkling water, please.
still water | вода без газа | Still water, please.
hot chocolate | горячий шоколад | Hot chocolate in winter.
cocoa | какао | A cup of cocoa.
smoothie | смузи | A banana smoothie.
milkshake | молочный коктейль | A chocolate milkshake.
latte | латте | A large latte.
cappuccino | капучино | A cappuccino, please.
espresso | эспрессо | A double espresso.
green tea | зелёный чай | I prefer green tea.
black tea | чёрный чай | Black tea with sugar.
sugar-free | без сахара | A sugar-free drink.
decaf | кофе без кофеина | A decaf coffee.
ice cubes | кубики льда | Juice with ice cubes.
refill | долить (ещё) | Can I get a refill?
cocktail | коктейль | A fruit cocktail.
snack bar | закусочная | Let's eat at the snack bar.
canteen | столовая | Lunch in the canteen.
bar | бар | Let's go to a bar.
bakery | пекарня | Fresh bread from the bakery.
chef | шеф-повар | The chef is great.
cook | повар | My mom is a good cook.
I'd like | я бы хотел | I'd like a tea, please.
Can I have | можно мне | Can I have the menu?
Enjoy your meal | приятного аппетита | Enjoy your meal!
I'm full | я наелся | No more, I'm full.
`,
  },
  {
    id: 'cooking',
    name: '👩‍🍳 Готовим: действия и вкус',
    old: 'add|cook|taste|delicious|smell|hungry|thirsty|cut|feed',
    words: `
boil | варить, кипятить | Boil the water.
fry | жарить | Fry the onions.
bake | печь | Bake a cake.
roast | запекать | Roast the chicken.
grill | жарить на гриле | Grill the meat.
stew | тушить; рагу | Beef stew.
steam | готовить на пару | Steam the vegetables.
mix | смешивать | Mix the flour and milk.
chop | рубить, нарезать | Chop the carrots.
slice | нарезать ломтиками | Slice the bread.
peel | чистить (от кожуры) | Peel the potatoes.
grate | тереть (на тёрке) | Grate the cheese.
beat | взбивать | Beat two eggs.
heat | нагревать | Heat the oil.
warm up | разогревать | Warm up the soup.
melt | растапливать, таять | Melt the butter.
freeze | замораживать | Freeze the meat.
defrost | размораживать | Defrost the fish.
add | добавлять | Add some salt.
serve | подавать (на стол) | Serve it hot.
taste | пробовать на вкус | Taste the soup.
sweet | сладкий | Sweet tea.
salty | солёный | Too salty.
sour | кислый | A sour lemon.
bitter | горький | Bitter coffee.
spicy | острый | Spicy food.
tasty | вкусный | A tasty dinner.
yummy | вкуснятина (разг.) | Yummy!
fresh | свежий | Fresh fish.
raw | сырой | Raw meat.
cooked | приготовленный | Cooked rice.
rotten | гнилой | A rotten apple.
juicy | сочный | A juicy steak.
crispy | хрустящий | Crispy bacon.
tender | нежный, мягкий | Tender meat.
burnt | подгоревший | Burnt toast.
homemade | домашний | Homemade bread.
fried | жареный | Fried potatoes.
boiled | варёный | Boiled potatoes.
baked | печёный, запечённый | Baked fish.
ingredient | ингредиент | Main ingredients.
dough | тесто | Make the dough.
starving | умираю с голоду | I'm starving!
`,
  },
]
