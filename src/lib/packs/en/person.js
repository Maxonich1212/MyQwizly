// Человек: семья и люди, тело, внешность, здоровье, одежда, профессии.

export const PERSON = [
  {
    id: 'family',
    name: '👨‍👩‍👧 Семья и люди',
    old: 'family|father|mother|brother|sister|son|daughter|parent|husband|wife|child|kid|baby|boy|girl|man|woman|person|people|friend|guy|neighbor|name|age|born|young|old',
    words: `
mom | мама | My mom is a doctor.
dad | папа | My dad likes football.
parents | родители | My parents live in Moscow.
grandmother | бабушка | My grandmother bakes pies.
grandfather | дедушка | My grandfather is 80.
grandma | бабуля | Grandma, I love you!
grandpa | дедуля | Grandpa tells stories.
grandparents | бабушка и дедушка | I visit my grandparents.
grandson | внук | Her grandson is five.
granddaughter | внучка | A sweet granddaughter.
aunt | тётя | My aunt lives in Kazan.
uncle | дядя | My uncle has a car.
cousin | двоюродный брат, сестра | My cousin is my age.
nephew | племянник | My nephew is a student.
niece | племянница | My little niece.
twins | близнецы | They are twins.
relative | родственник | All my relatives came.
boyfriend | парень (молодой человек) | Her boyfriend is tall.
girlfriend | девушка (подруга) | My girlfriend is from Spain.
adult | взрослый | Adults only.
teenager | подросток | A teenager with headphones.
children | дети | Two children.
stranger | незнакомец | Don't talk to strangers.
guest | гость | We have guests tonight.
couple | пара | A young couple.
married | женатый, замужем | Are you married?
single | холостой, одинокий | I'm single.
divorced | разведённый | They are divorced.
wedding | свадьба | A big wedding.
bride | невеста | A beautiful bride.
groom | жених | The groom is nervous.
fiancé | жених (помолвленный) | This is my fiancé.
stepmother | мачеха | Her stepmother is kind.
stepfather | отчим | My stepfather is a pilot.
only child | единственный ребёнок | I'm an only child.
mother-in-law | свекровь, тёща | My mother-in-law cooks well.
best friend | лучший друг | He is my best friend.
classmate | одноклассник | My old classmate.
roommate | сосед по комнате | My roommate is messy.
Mr | господин (обращение) | Mr Smith.
Mrs | госпожа (замужняя) | Mrs Smith.
Ms | госпожа (нейтрально) | Ms Brown.
surname | фамилия | What's your surname?
first name | имя | My first name is Max.
nickname | прозвище, ник | His nickname is Bob.
gender | пол | Gender: male.
male | мужской | Male or female?
female | женский | A female doctor.
lady | дама | Ladies and gentlemen.
gentleman | джентльмен | A real gentleman.
`,
  },
  {
    id: 'body',
    name: '🧍 Тело',
    old: 'body|head|face|eye|ear|nose|mouth|hand|arm|leg|foot|finger|hair|neck|tooth|heart|blood|voice',
    words: `
forehead | лоб | A high forehead.
cheek | щека | Red cheeks.
chin | подбородок | A round chin.
lip | губа | Dry lips.
tongue | язык (орган) | Show me your tongue.
teeth | зубы | Brush your teeth.
eyebrow | бровь | Thick eyebrows.
eyelash | ресница | Long eyelashes.
beard | борода | A long beard.
mustache | усы | A black mustache.
throat | горло | A sore throat.
shoulder | плечо | My shoulder hurts.
elbow | локоть | Elbows off the table!
wrist | запястье | A watch on my wrist.
palm | ладонь | Open your palm.
thumb | большой палец | Thumbs up!
nail | ноготь | Cut your nails.
chest | грудь, грудная клетка | Chest pain.
back | спина | My back hurts.
stomach | живот, желудок | My stomach hurts.
belly | живот (разг.) | A big belly.
waist | талия | A thin waist.
hip | бедро (сбоку) | Hands on your hips.
knee | колено | I hurt my knee.
ankle | лодыжка | A broken ankle.
heel | пятка; каблук | My heel hurts.
toe | палец ноги | Little toe.
feet | ступни, ноги | My feet are cold.
skin | кожа | Soft skin.
bone | кость | A broken bone.
muscle | мышца | Strong muscles.
brain | мозг | Use your brain.
lungs | лёгкие | Healthy lungs.
blood | кровь | Blood test.
sweat | пот; потеть | I sweat a lot.
breath | дыхание | Take a deep breath.
breathe | дышать | Breathe slowly.
left hand | левая рука | Write with your left hand.
right hand | правая рука | Raise your right hand.
`,
  },
  {
    id: 'looks',
    name: '🪞 Внешность',
    old: 'tall|short|beautiful|ugly|pretty',
    words: `
look | выглядеть | You look great.
appearance | внешность | Appearance is not everything.
handsome | красивый (о мужчине) | A handsome man.
good-looking | привлекательный | A good-looking guy.
slim | стройный | A slim girl.
overweight | с лишним весом | He is a bit overweight.
blonde | блондин(ка); светлый (о волосах) | Blonde hair.
dark-haired | темноволосый | A dark-haired boy.
red-haired | рыжий | A red-haired girl.
bald | лысый | A bald head.
curly | кудрявый | Curly hair.
wavy | волнистый | Wavy hair.
straight hair | прямые волосы | Long straight hair.
ponytail | хвост (причёска) | She has a ponytail.
haircut | стрижка | A new haircut.
freckles | веснушки | A girl with freckles.
wrinkles | морщины | Wrinkles around the eyes.
tan | загар | A nice tan.
middle-aged | средних лет | A middle-aged woman.
elderly | пожилой | An elderly man.
of medium height | среднего роста | He is of medium height.
blue-eyed | голубоглазый | A blue-eyed baby.
smart | нарядный; умный | You look smart today.
`,
  },
  {
    id: 'health',
    name: '💊 Здоровье и аптека',
    old: 'rest|health|healthy|ill|sick|pain|hurt|doctor|hospital|medicine|cold|temperature|die|blood',
    words: `
pharmacy | аптека | Is there a pharmacy near here?
drugstore | аптека (амер.) | Buy it at the drugstore.
pill | таблетка | Take a pill.
tablet | таблетка | Two tablets a day.
painkiller | обезболивающее | I need a painkiller.
vitamins | витамины | Take your vitamins.
syrup | сироп | Cough syrup.
drops | капли | Eye drops.
plaster | пластырь (брит.) | Put a plaster on it.
band-aid | пластырь (амер.) | A band-aid on my finger.
bandage | бинт, повязка | A clean bandage.
thermometer | градусник | Use a thermometer.
prescription | рецепт (врача) | You need a prescription.
headache | головная боль | I have a headache.
toothache | зубная боль | A bad toothache.
stomachache | боль в животе | I have a stomachache.
sore throat | больное горло | I have a sore throat.
fever | жар, температура | He has a fever.
cough | кашель; кашлять | A bad cough.
sneeze | чихать | I can't stop sneezing.
runny nose | насморк | A runny nose.
flu | грипп | I've got the flu.
allergy | аллергия | An allergy to cats.
injury | травма | A knee injury.
wound | рана | A deep wound.
bruise | синяк | A big bruise.
burn | ожог; обжечь | A burn on my hand.
cut | порез | A small cut.
broken arm | сломанная рука | He has a broken arm.
dizzy | кружится голова | I feel dizzy.
sick note | больничный | I need a sick note.
appointment | запись (к врачу) | I have an appointment at ten.
dentist | стоматолог | Go to the dentist.
nurse | медсестра | The nurse is kind.
ambulance | скорая помощь | Call an ambulance!
emergency | чрезвычайная ситуация; неотложка | It's an emergency.
patient | пациент | The patient is sleeping.
check-up | осмотр | A yearly check-up.
get better | поправляться | Get better soon!
recover | выздоравливать | He recovered quickly.
rest | отдых; отдыхать | You need rest.
feel sick | тошнит | I feel sick.
I feel bad | мне плохо | I feel bad today.
take medicine | принимать лекарство | Take your medicine.
`,
  },
  {
    id: 'clothes',
    name: '👕 Одежда, обувь, аксессуары',
    old: 'clothes|shirt|T-shirt|jacket|dress|hat|shoes|glasses|pocket|wear|size|wallet',
    words: `
jeans | джинсы | Blue jeans.
trousers | брюки (брит.) | Black trousers.
pants | брюки (амер.); трусы (брит.) | Long pants.
shorts | шорты | Shorts for summer.
skirt | юбка | A short skirt.
sweater | свитер | A warm sweater.
hoodie | худи, толстовка | A grey hoodie.
blouse | блузка | A white blouse.
suit | костюм | A business suit.
tie | галстук | A red tie.
coat | пальто | A long coat.
raincoat | дождевик | Take a raincoat.
down jacket | пуховик | A warm down jacket.
vest | жилет | A black vest.
underwear | нижнее бельё | Clean underwear.
socks | носки | A pair of socks.
tights | колготки | Black tights.
bra | бюстгальтер | A new bra.
swimsuit | купальник | A blue swimsuit.
swimming trunks | плавки | New swimming trunks.
uniform | форма (школьная, рабочая) | A school uniform.
sneakers | кроссовки | White sneakers.
boots | ботинки, сапоги | Winter boots.
sandals | сандалии | Sandals for the beach.
flip-flops | шлёпанцы, вьетнамки | Flip-flops for the pool.
high heels | туфли на каблуках | She wears high heels.
cap | кепка | A baseball cap.
scarf | шарф | A warm scarf.
gloves | перчатки | Leather gloves.
mittens | варежки | Kids' mittens.
belt | ремень | A leather belt.
sunglasses | солнечные очки | Cool sunglasses.
watch | наручные часы | A new watch.
ring | кольцо | A wedding ring.
earrings | серьги | Gold earrings.
necklace | ожерелье, цепочка | A pearl necklace.
bracelet | браслет | A silver bracelet.
handbag | сумочка | A black handbag.
purse | кошелёк; сумочка (амер.) | Money in my purse.
zip | молния (застёжка) | The zip is broken.
sleeve | рукав | Long sleeves.
collar | воротник | A white collar.
hood | капюшон | Put on your hood.
cotton | хлопок | A cotton T-shirt.
wool | шерсть | A wool sweater.
leather | кожа (материал) | Leather shoes.
fit | подходить по размеру | These jeans fit well.
loose | свободный, широкий | A loose shirt.
tight | тесный, узкий | Too tight.
casual | повседневный | Casual clothes.
fashion | мода | Fashion week.
take off | снимать | Take off your coat.
change clothes | переодеться | I need to change clothes.
`,
  },
  {
    id: 'jobs',
    name: '👷 Профессии',
    old: 'job|doctor|engineer|developer|manager|boss|teacher|actor|author|coach|player|police|customer|user|career|colleague',
    words: `
teacher | учитель | My mom is a teacher.
student | студент | A university student.
driver | водитель | A taxi driver.
pilot | пилот | A pilot flies planes.
cook | повар | He works as a cook.
baker | пекарь | The baker makes bread.
waiter | официант | The waiter brings the menu.
seller | продавец | The seller is friendly.
shop assistant | продавец-консультант | Ask the shop assistant.
cashier | кассир | Pay the cashier.
nurse | медсестра | She is a nurse.
dentist | стоматолог | My dentist is great.
vet | ветеринар | Take the dog to the vet.
police officer | полицейский | Ask a police officer.
firefighter | пожарный | Firefighters are brave.
soldier | солдат | A young soldier.
lawyer | юрист, адвокат | Call your lawyer.
accountant | бухгалтер | An accountant counts money.
designer | дизайнер | A web designer.
programmer | программист | A Swift programmer.
tester | тестировщик | A QA tester.
builder | строитель | Builders work outside.
plumber | сантехник | Call a plumber.
electrician | электрик | The electrician fixed the light.
mechanic | механик | A car mechanic.
farmer | фермер | A farmer has cows.
hairdresser | парикмахер | Go to the hairdresser.
barber | барбер, мужской парикмахер | A haircut at the barber.
cleaner | уборщик | The cleaner comes on Monday.
courier | курьер | A courier brought the box.
journalist | журналист | A TV journalist.
photographer | фотограф | A wedding photographer.
artist | художник; артист | A famous artist.
musician | музыкант | A street musician.
singer | певец | A pop singer.
writer | писатель | A famous writer.
scientist | учёный | Scientists study nature.
businessman | бизнесмен | A rich businessman.
director | директор; режиссёр | The film director.
secretary | секретарь | Ask the secretary.
guard | охранник | A security guard.
babysitter | няня | We need a babysitter.
housewife | домохозяйка | She is a housewife.
retired | на пенсии | My dad is retired.
unemployed | безработный | He is unemployed.
`,
  },
]
