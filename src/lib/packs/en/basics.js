// Основа языка: самые частые слова, без которых не собрать ни одной фразы.
// Формат строки: английский | перевод | короткий пример. old — слова, которые уже есть в колоде «1000 базовых»:
// они переедут в эту тему вместе с прогрессом.

export const BASICS = [
  {
    id: 'hello',
    name: '👋 Первые слова и вежливость',
    old: 'hello|hi|bye|yes|no|please|thanks|thank|sorry|okay|welcome|excuse|well|maybe|of course|certainly|sure',
    words: `
goodbye | до свидания | Goodbye, see you soon!
good morning | доброе утро | Good morning, Mom!
good afternoon | добрый день | Good afternoon, sir.
good evening | добрый вечер | Good evening, everyone.
good night | спокойной ночи | Good night, sleep well.
see you | увидимся, пока | See you tomorrow!
see you later | до встречи, увидимся позже | OK, see you later.
nice to meet you | приятно познакомиться | Hi, I'm Max. Nice to meet you.
how are you | как дела? | Hi! How are you?
I'm fine | у меня всё хорошо | I'm fine, thank you.
not bad | неплохо | — How are you? — Not bad.
thank you | спасибо (вам) | Thank you for the help.
thank you very much | большое спасибо | Thank you very much!
you're welcome | пожалуйста (в ответ на спасибо) | — Thanks! — You're welcome.
no problem | без проблем, не за что | No problem, any time.
excuse me | простите, извините (чтобы обратиться) | Excuse me, where is the bus stop?
I'm sorry | мне жаль, извини | I'm sorry, I'm late.
pardon | простите, что? (переспросить) | Pardon? Can you say it again?
all right | хорошо, ладно; в порядке | All right, let's go.
of course not | конечно нет | Of course not!
let's | давай(те) | Let's eat.
come in | входите | Come in, please.
sit down | садитесь | Please sit down.
wait a minute | подожди минутку | Wait a minute, please.
help me | помогите мне | Can you help me?
I don't know | я не знаю | Sorry, I don't know.
I don't understand | я не понимаю | I don't understand this word.
say it again | повтори(те) | Can you say it again, please?
speak slowly | говорите медленно | Please speak slowly.
what's your name | как тебя зовут? | Hi! What's your name?
my name is | меня зовут | My name is Max.
where are you from | откуда ты? | Where are you from?
I'm from | я из | I'm from Russia.
how old are you | сколько тебе лет? | How old are you?
happy birthday | с днём рождения | Happy birthday, Anna!
congratulations | поздравляю | Congratulations on your new job!
good luck | удачи | Good luck on the exam!
have a nice day | хорошего дня | Thanks, have a nice day!
cheers | будем! ваше здоровье; спасибо (брит. разг.) | Cheers, everyone!
bless you | будь здоров (когда чихнули) | — Achoo! — Bless you.
`,
  },
  {
    id: 'pronouns',
    name: '🙋 Я, ты, мы: местоимения',
    old: 'I|you|he|she|it|we|they|me|him|her|us|them|my|your|his|its|our|their|myself|yourself|this|that|these|those|someone|something|somewhere|anything|everyone|everything|everywhere|nobody|nothing|whatever|whom|whose|other|another|each|every|both|either|neither|all|some|any|own',
    words: `
mine | мой (без существительного) | This bag is mine.
yours | твой, ваш (без существительного) | Is this phone yours?
hers | её (без существительного) | The red car is hers.
ours | наш (без существительного) | This house is ours.
theirs | их (без существительного) | The dog is theirs.
himself | (он) сам, себя | He did it himself.
herself | (она) сама, себя | She made the cake herself.
ourselves | (мы) сами, себя | We cleaned the flat ourselves.
themselves | (они) сами, себя | They built it themselves.
itself | само, себя (о предмете) | The door opened by itself.
somebody | кто-то, кто-нибудь | Somebody is at the door.
anybody | кто-нибудь; никто (в отрицании) | Is anybody home?
anyone | кто-нибудь; любой | Can anyone help me?
everybody | все, каждый | Everybody likes pizza.
no one | никто | No one is here.
anywhere | где-нибудь; нигде (в отрицании) | I can't find it anywhere.
nowhere | нигде, никуда | There is nowhere to sit.
one another | друг друга | They help one another.
each other | друг друга | We love each other.
none | ни один, нисколько | None of them came.
`,
  },
  {
    id: 'numbers',
    name: '🔢 Числа и количество',
    old: 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|thousand|million|first|second|third|half|number|count|a lot|many|much|more|most|few|little|enough|less|only|once|per|whole|both|pair',
    words: `
zero | ноль | Zero degrees today.
thirteen | тринадцать | She is thirteen.
fourteen | четырнадцать | Fourteen days.
fifteen | пятнадцать | Fifteen minutes.
sixteen | шестнадцать | I'm sixteen.
seventeen | семнадцать | Seventeen people.
eighteen | восемнадцать | He is eighteen.
nineteen | девятнадцать | Nineteen euros.
thirty | тридцать | Thirty seconds.
forty | сорок | Forty kilometers.
fifty | пятьдесят | Fifty dollars.
sixty | шестьдесят | Sixty minutes in an hour.
seventy | семьдесят | Seventy years old.
eighty | восемьдесят | Eighty percent.
ninety | девяносто | Ninety pages.
billion | миллиард | A billion people.
fourth | четвёртый | The fourth floor.
fifth | пятый | My fifth year.
last but one | предпоследний | The last but one page.
twice | дважды | Twice a week.
three times | три раза | Three times a day.
quarter | четверть | A quarter of an hour.
double | двойной, вдвое | A double room.
dozen | дюжина | A dozen eggs.
percent | процент | Ten percent off.
plus | плюс | Two plus two is four.
minus | минус | Ten minus three.
equal | равный; равняться | Two and two equal four.
amount | количество, сумма | A small amount of sugar.
several | несколько | Several times.
a little | немного | A little milk, please.
a few | несколько | A few apples.
lots of | много, куча | Lots of friends.
no more | больше не | No more sugar, thanks.
extra | дополнительный, лишний | An extra bed.
total | итого; общий | The total is 20 dollars.
average | средний | An average price.
maximum | максимум | Maximum ten people.
minimum | минимум | Minimum two hours.
`,
  },
  {
    id: 'verbs1',
    name: '🏃 Глаголы: каждый день',
    old: 'be|have|do|go|come|get|make|take|give|see|look|know|think|want|need|like|love|live|say|tell|talk|speak|ask|answer|use|try|call|feel|find|put|let|keep|help|start|begin|finish|stop|wait|work|play|read|write|listen|hear|watch|eat|drink|sleep|wake up|get up|give up|find out|go on|look for|buy|pay|open|close|learn|study|understand|remember|forget|mean|can|could|must|should|would|will|might|have to|going to|used to|seem|become|happen|stay|leave|come back|return|bring|send|show|meet|wish|hope|believe|decide|choose|prefer|enjoy|hate',
    words: `
go out | выходить (из дома), гулять | Let's go out tonight.
go home | идти домой | I go home at six.
go to bed | ложиться спать | I go to bed at eleven.
have breakfast | завтракать | I have breakfast at eight.
take a shower | принимать душ | I take a shower every morning.
brush teeth | чистить зубы | Brush your teeth!
get dressed | одеваться | Get dressed, we're late.
put on | надевать | Put on your coat.
take off | снимать (одежду); взлетать | Take off your shoes.
turn on | включать | Turn on the light.
turn off | выключать | Turn off the TV.
look at | смотреть на | Look at this picture.
listen to | слушать (что-то) | I listen to music.
wait for | ждать (кого-то) | Wait for me!
talk to | разговаривать с | I talk to my mom every day.
think about | думать о | I think about you.
look after | присматривать, заботиться | She looks after the kids.
pick up | поднимать; забирать | Pick up your toys.
sit down | садиться | Sit down, please.
stand up | вставать | Stand up, please.
lie down | ложиться | I want to lie down.
try on | примерять | Can I try on this shirt?
fill in | заполнять (анкету) | Fill in the form.
hurry up | поторопиться | Hurry up, the bus is here!
calm down | успокоиться | Calm down, it's OK.
grow up | вырастать | I grew up in Moscow.
look like | быть похожим | You look like your dad.
want to | хотеть (сделать) | I want to sleep.
need to | нужно (сделать) | I need to go.
would like | хотел бы | I would like a coffee.
like doing | любить делать | I like reading.
`,
  },
  {
    id: 'verbs2',
    name: '🤲 Глаголы: движение и руки',
    old: 'walk|run|jump|sit|stand|lie|fall|move|carry|hold|push|pull|throw|catch|hit|kick|touch|cut|break|fix|build|draw|wash|cook|clean|fly|swim|drive|ride|climb|turn|raise|rise|pick|knock|hang|hide|open|fill|reach|step|dance|sing|cry|laugh|smile|shout|sleep|fight|kill|die|grow|feed|lend|borrow|carry|follow|pass|cross|arrive|travel|visit|enter|win|lose',
    words: `
go | идти, ехать | Go straight.
hurry | спешить | Don't hurry.
crawl | ползать | The baby can crawl.
slip | поскользнуться | Don't slip on the ice.
lean | облокачиваться, прислоняться | Lean on the wall.
bend | наклоняться, сгибать | Bend your knees.
kneel | вставать на колени | He kneeled down.
wave | махать (рукой) | Wave to grandma!
point | показывать пальцем | Don't point at people.
clap | хлопать (в ладоши) | Clap your hands.
shake | трясти; пожимать | Shake hands.
hug | обнимать | Hug me!
kiss | целовать | Kiss your mom.
grab | хватать | Grab your bag.
drop | ронять | Don't drop the cup.
lift | поднимать (тяжёлое) | Lift the box.
press | нажимать | Press the button.
squeeze | сжимать, выжимать | Squeeze the lemon.
tear | рвать | Don't tear the paper.
fold | складывать (сгибать) | Fold the shirt.
wrap | заворачивать | Wrap the gift.
tie | завязывать | Tie your shoes.
untie | развязывать | Untie the rope.
lock | запирать | Lock the door.
unlock | отпирать | Unlock the car.
shut | закрывать, захлопывать | Shut the window.
pour | наливать | Pour some water.
stir | мешать (ложкой) | Stir the tea.
spill | проливать | I spilled the milk.
scratch | чесать, царапать | Don't scratch it.
rub | тереть | Rub your hands.
wipe | вытирать | Wipe the table.
sweep | подметать | Sweep the floor.
dig | копать | Dig a hole.
plant | сажать (растение) | Plant a tree.
water | поливать | Water the flowers.
chase | гнаться | The dog chases the cat.
escape | убегать, сбегать | The bird escaped.
follow | следовать, идти за | Follow me.
lead | вести | Lead the way.
float | плавать (на поверхности) | The boat floats.
sink | тонуть | The stone sinks.
`,
  },
  {
    id: 'adj',
    name: '⭐ Прилагательные: самые нужные',
    old: 'good|bad|new|old|young|big|small|large|huge|tiny|little|long|short|tall|high|low|wide|deep|heavy|light|fast|quick|slow|easy|difficult|hard|simple|hot|cold|warm|cool|full|empty|clean|dirty|open|right|wrong|correct|true|real|same|different|similar|important|interesting|boring|beautiful|ugly|nice|pretty|great|amazing|awesome|perfect|terrible|cheap|expensive|rich|poor|strong|weak|safe|dangerous|loud|quiet|dark|bright|free|busy|ready|possible|impossible|special|main|modern|famous|popular|happy|sad|smart|stupid|funny|fun|kind|friendly|polite|best|better|worse|worst|last|next|early|late|round|straight|whole|own|alone|lonely|lucky|healthy|sick|ill|delicious|hungry|thirsty|tired|calm|proud|glad|afraid|scared|angry|bored|excited|interested|surprised|worried|nervous',
    words: `
soft | мягкий | A soft pillow.
hard-working | трудолюбивый | She is hard-working.
thin | тонкий; худой | A thin book.
thick | толстый (о предмете) | A thick wall.
fat | толстый (о человеке, животном) | A fat cat.
narrow | узкий | A narrow street.
sharp | острый | A sharp knife.
blunt | тупой (о ноже) | This knife is blunt.
wet | мокрый | Wet hair.
dry | сухой | Dry clothes.
smooth | гладкий | Smooth skin.
rough | шершавый, грубый | Rough hands.
fresh | свежий | Fresh bread.
quiet | тихий | A quiet street.
noisy | шумный | Noisy neighbors.
crowded | людный, переполненный | A crowded bus.
comfortable | удобный | A comfortable chair.
useful | полезный | A useful app.
useless | бесполезный | This is useless.
broken | сломанный | A broken phone.
fine | хороший; в порядке | I'm fine.
favorite | любимый | My favorite song.
next | следующий | Next week.
previous | предыдущий | The previous page.
own | собственный | My own room.
strange | странный | A strange noise.
normal | обычный, нормальный | A normal day.
usual | привычный, обычный | As usual.
clever | умный, сообразительный | A clever boy.
silly | глупый, глуповатый | A silly joke.
lazy | ленивый | A lazy cat.
brave | смелый | A brave man.
shy | застенчивый | A shy girl.
cute | милый | A cute puppy.
lovely | прекрасный, милый | A lovely day.
wonderful | чудесный | A wonderful idea.
awful | ужасный | Awful weather.
nasty | противный | A nasty smell.
clear | ясный, понятный; прозрачный | Is it clear?
`,
  },
  {
    id: 'colors',
    name: '🎨 Цвета, формы и размеры',
    old: 'color|black|white|red|blue|green|yellow|brown|gray|pink|orange|size|shape|line|side|edge|top|bottom|middle|corner|point',
    words: `
purple | фиолетовый | A purple dress.
violet | фиолетовый, сиреневый | Violet flowers.
light blue | голубой | A light blue sky.
dark blue | тёмно-синий | Dark blue jeans.
beige | бежевый | A beige coat.
golden | золотой, золотистый | Golden hair.
silver | серебряный | A silver ring.
colorful | разноцветный, яркий | Colorful balloons.
light | светлый (о цвете) | Light green.
dark | тёмный (о цвете) | Dark brown.
pale | бледный | You look pale.
circle | круг | Draw a circle.
square | квадрат; квадратный | A square table.
triangle | треугольник | A red triangle.
rectangle | прямоугольник | A rectangle on the screen.
oval | овал; овальный | An oval mirror.
heart shape | форма сердечка | A cookie in a heart shape.
star shape | форма звезды | A star-shaped cake.
dot | точка, кружок | A white dot.
stripe | полоска | Black and white stripes.
striped | полосатый | A striped shirt.
spotted | в горошек, пятнистый | A spotted dog.
plain | однотонный; простой | A plain T-shirt.
pattern | узор | A nice pattern.
length | длина | The length is two meters.
width | ширина | The width of the room.
height | высота; рост | What is your height?
weight | вес | My weight is 70 kilos.
centimeter | сантиметр | Ten centimeters long.
meter | метр | Two meters wide.
kilometer | километр | Five kilometers away.
kilogram | килограмм | A kilogram of apples.
gram | грамм | 200 grams of cheese.
liter | литр | A liter of milk.
medium | средний (размер) | A medium coffee.
`,
  },
  {
    id: 'grammar',
    name: '🔗 Предлоги и связки',
    old: 'a|an|the|and|or|but|so|because|if|than|as|then|when|where|what|who|why|how|which|while|until|unless|whether|though|although|however|despite|except|instead|so that|in|on|at|to|from|of|for|with|without|about|by|into|out|up|down|over|under|above|below|between|among|behind|front|next to|near|inside|outside|around|across|along|through|toward|against|after|before|during|since|off|away|back|here|there|far|also|too|either|nor|not|even|just|still|already|yet|again|always|never|often|sometimes|usually|ever|soon|now|then|later|today|tonight|really|very|quite|almost|nearly|exactly|especially|actually|probably|perhaps|maybe|suddenly|finally|quickly|slowly|easily|carefully|together|anyway|else|right now|at least|so|such|own',
    words: `
in front of | перед (местом) | The car is in front of the house.
opposite | напротив | The shop is opposite the bank.
beside | рядом с | Sit beside me.
on top of | на (сверху) | On top of the box.
at the bottom of | внизу, на дне | At the bottom of the bag.
out of | из (наружу) | Get out of the car.
up to | до (какого-то числа) | Up to ten people.
because of | из-за | Because of the rain.
thanks to | благодаря | Thanks to you!
according to | согласно, по словам | According to the map.
also | также | I also like tea.
too | тоже (в конце); слишком | Me too. / Too hot.
very much | очень (сильно) | Thank you very much.
a bit | немного, чуть-чуть | A bit cold.
so much | так сильно, так много | I love you so much.
of course | конечно | Of course I can.
then | затем, потом | Then I went home.
first of all | прежде всего | First of all, wash your hands.
after that | после этого | After that, we had lunch.
at last | наконец-то | At last, the bus!
at once | сразу, немедленно | Come here at once!
all the time | всё время | He talks all the time.
right away | сразу же | I'll do it right away.
for example | например | Fruit, for example apples.
in fact | на самом деле, фактически | In fact, it's easy.
by the way | кстати | By the way, where is Tom?
anyway | в любом случае, ну ладно | Anyway, let's go.
otherwise | иначе | Hurry, otherwise we'll be late.
so far | пока что | So far, so good.
almost never | почти никогда | I almost never cry.
rarely | редко | I rarely eat meat.
hardly | едва, почти не | I can hardly hear you.
once more | ещё раз | Say it once more.
abroad | за границей | They live abroad.
upstairs | наверху, наверх | My room is upstairs.
downstairs | внизу, вниз | Go downstairs.
`,
  },
  {
    id: 'time',
    name: '📅 Время и календарь',
    old: 'time|day|week|month|year|hour|minute|second|moment|morning|afternoon|evening|night|today|tomorrow|yesterday|weekend|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|spring|summer|autumn|winter|season|date|ago|past|future|clock|birthday|holiday|schedule|deadline|age|soon|early|late|later',
    words: `
noon | полдень | Lunch at noon.
midnight | полночь | It's midnight.
sunrise | рассвет | We got up at sunrise.
sunset | закат | A beautiful sunset.
dawn | рассвет, заря | At dawn.
tonight | сегодня вечером | See you tonight.
this morning | сегодня утром | I saw him this morning.
the day after tomorrow | послезавтра | The day after tomorrow is Friday.
the day before yesterday | позавчера | I met her the day before yesterday.
last week | на прошлой неделе | Last week I was sick.
next year | в следующем году | Next year I'll go to London.
every day | каждый день | I run every day.
daily | ежедневный | A daily walk.
weekly | еженедельный | A weekly meeting.
monthly | ежемесячный | A monthly payment.
calendar | календарь | Check the calendar.
o'clock | ровно (о часе) | It's five o'clock.
half past | половина (часа) | Half past six.
quarter past | четверть (после) | Quarter past two.
quarter to | без четверти | Quarter to nine.
a.m. | до полудня | 7 a.m.
p.m. | после полудня | 7 p.m.
fall | осень (амер.) | Leaves fall in fall.
century | век, столетие | The 21st century.
decade | десятилетие | A decade ago.
period | период | A long period.
from time to time | время от времени | I call him from time to time.
on time | вовремя | The train is on time.
in time | вовремя, успеть | We came in time.
late for | опоздать на | I'm late for work.
New Year | Новый год | Happy New Year!
Christmas | Рождество | Merry Christmas!
weekday | будний день | On weekdays I work.
day off | выходной | Tomorrow is my day off.
timer | таймер | Set a timer for ten minutes.
alarm | будильник; тревога | My alarm rings at seven.
hurry | спешка; спешить | I'm in a hurry.
`,
  },
  {
    id: 'feelings',
    name: '😊 Чувства и характер',
    old: 'feeling|fear|love|hate|hope|dream|worry|worry about|mind|luck|peace|silence|smile|joke|surprise|trust|cry|laugh|relax|miss|enjoy|wonder',
    words: `
love | любить; любовь | I love my family.
mood | настроение | I'm in a good mood.
joy | радость | Tears of joy.
anger | гнев, злость | Anger is bad for you.
sadness | грусть | Sadness passes.
upset | расстроенный | Don't be upset.
cheerful | весёлый, бодрый | A cheerful morning.
jealous | ревнивый, завистливый | He is jealous.
embarrassed | смущённый | I feel embarrassed.
ashamed | пристыженный | I'm ashamed of it.
confused | растерянный, сбитый с толку | I'm confused.
disappointed | разочарованный | I'm disappointed.
relaxed | расслабленный | I feel relaxed.
stressed | в стрессе | I'm so stressed.
sleepy | сонный | I'm sleepy.
satisfied | довольный | A satisfied customer.
grateful | благодарный | I'm grateful to you.
honest | честный | An honest answer.
generous | щедрый | A generous gift.
selfish | эгоистичный | Don't be selfish.
patient | терпеливый | Be patient.
rude | грубый | A rude man.
serious | серьёзный | A serious face.
confident | уверенный в себе | She is confident.
careful | осторожный | Be careful!
careless | небрежный | A careless mistake.
curious | любопытный | Cats are curious.
kind-hearted | добрый, отзывчивый | A kind-hearted woman.
mean | злой, вредный | Don't be mean.
smile at | улыбнуться кому-то | She smiled at me.
cry | плакать | The baby cries.
miss | скучать по | I miss you.
care | заботиться; переживать | I care about you.
`,
  },
  {
    id: 'abstract',
    name: '🧠 Важные слова: идеи и дела',
    old: 'change|idea|problem|question|reason|result|example|fact|truth|secret|story|thing|way|place|part|piece|kind|type|group|level|rule|law|chance|choice|decision|solution|difference|situation|experience|knowledge|memory|opinion|advice|plan|goal|success|mistake|power|energy|information|news|life|world|future|history|art|science|nature|peace|war|government|tax|business|industry|power|series|course|order|form|list|end|quest|hero|enemy|weapon|character|scene|race|score|winner|vote|support|provide|contain|cause|offer|suggest|compare|describe|explain|discuss|mention|agree|accept|allow|promise|protect|improve|develop|create|design|depend|expect|imagine|notice|receive|recommend|repeat|reply|report|solve|translate|complete|continue|prepare|practice|fail|deal|pass|set|spend|save|share|join|invite|thank|apologize|vote|count|order|check|plan|release|launch|run|update',
    words: `
thing | вещь, штука | What is this thing?
stuff | вещи, барахло (разг.) | Take your stuff.
matter | дело, вопрос; иметь значение | It doesn't matter.
purpose | цель, назначение | What is the purpose?
attention | внимание | Pay attention!
effort | усилие | It takes effort.
habit | привычка | A good habit.
change | изменение | A big change.
end | конец | The end of the film.
beginning | начало | The beginning of the story.
way | путь; способ | This way, please.
`,
  },
]
