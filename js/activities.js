// name|minutes|energy 1-4|i/o/e|types p f r c e o s|moods B T C M S R Q X|materials ($=may cost)|description|steps
const RAW = `
#Everyday
Deep clean one room|45|4|i|p|BMX|Cleaning supplies|Put some energy into it.|Put on music;Clear the floor and surfaces;Wipe, sweep and reset
Reorganize your closet|40|3|i|pc|BMX|Your clothes|Find what you forgot you had.|Take out one section;Sort keep, donate and toss;Put it back neatly
Wash the car|30|4|o|fp|BMX|Bucket, soap and sponge|Move and see results.|Rinse;Scrub top to bottom;Rinse and dry
Vacuum the whole house|25|3|i|p|BMX|Vacuum|One loud, fast win.|Pick up things on the floor;Vacuum room by room;Put the vacuum away
Rearrange your room|45|4|i|pc|CBMX||A fresh layout feels new.|Pick one change;Clear the path;Move things and tidy
Pull weeds or water the garden|25|3|o|p|BMXS|Gloves or a hose|Fresh air and a useful job.|Pick one area;Work until it is done;Put tools back
#Health & fitness
Go for a run|25|4|o|o|BXMS|Running shoes|Burn off the restlessness.|Warm up by walking;Run at a pace you can talk at;Cool down
Do a 15-minute circuit workout|15|4|e|r|BXMS||Quick and sweaty.|Warm up;Do squats, lunges and planks in rounds;Stretch
Jump rope|10|4|e|f|BXS|Jump rope|Short and tough.|Warm up;Jump 30 seconds and rest 30;Repeat
Dance workout|20|4|i|f|BXS|Music or a video|Exercise that feels like fun.|Pick a playlist;Move the whole time;Cool down
Shoot hoops|30|4|o|f|BXMS|Basketball and hoop|Practice while you move.|Warm up;Shoot from five spots;Finish with ten free throws
Sprint intervals|15|4|o|o|XMB|Running shoes|Fast bursts, big effort.|Warm up well;Sprint 20 seconds and walk 60;Repeat six times
Tennis footwork drills|20|4|e|o|BXMQ|A little space|Get quicker on court.|Warm up;Side shuffles and split steps;Rest and repeat
Swim some laps|40|4|e|f|XBSQ|Pool and swimsuit$|A full body reset.|Warm up;Swim steady laps;Cool down
Do a yoga flow|20|3|e|r|TSMQ|Mat or towel|Move and breathe.|Warm up;Flow through a few poses;Rest for a minute
Power walk somewhere new|30|3|o|ro|BXSTR|Comfortable shoes|Faster than a stroll.|Pick a route;Walk briskly;Stretch after
#Outdoors
Go on a hike|60|4|o|fo|BXQC|Water and good shoes|A real adventure.|Tell someone where you are going;Bring water;Enjoy the view
Play frisbee or catch|30|3|o|sf|BXS|Frisbee or ball|Easy fun with someone.|Find a person;Find open space;Play
Play soccer in the yard|30|4|o|sf|BXS|Soccer ball|Run around and laugh.|Find players;Set two goals;Play
Try a photo scavenger hunt|30|3|o|fc|BCXQ|Phone camera|Walk with a mission.|Write five things to find;Go look;Pick your best shot
#Creativity
Learn a dance routine|30|3|i|fc|BCXQ|Music and a video|Something to show off.|Pick a short routine;Learn it in parts;Run it all the way through
Film a short video|40|3|e|cf|BCXQ|Phone|Direct your own mini movie.|Plan three shots;Film them;Put them together
Build something from cardboard|45|3|i|cf|BCX|Cardboard, tape and scissors|Big and hands-on.|Decide what to make;Cut and tape;Decorate it
#Social
Play an active game with family|30|3|e|sf|BXSR|People at home|Get everyone moving.|Pick a game;Explain the rules;Play a few rounds
Help someone with a big chore|30|3|e|sp|BMSX||Energy well spent.|Ask who needs help;Do it together;Tidy up
Walk the dog the long way|30|3|o|ro|BSRX|Dog and leash|Both of you will be happier.|Bring water;Take a new route;Play a little
#School
Study while pacing with flashcards|20|3|e|e|MXQ|Flashcards|Move and memorize.|Pick one deck;Walk as you quiz yourself;Redo the misses
Take a timed practice test|45|4|i|e|MQ|A practice test|Use your sharpest energy.|Set a timer;Work without your phone;Check the answers
Teach a topic out loud|20|3|i|ep|MQC|Your notes|If you can teach it, you know it.|Pick a topic;Explain it standing up;Note what was shaky
#Games & challenges
Do a 100-rep challenge|15|4|e|f|BXM||Split it up and finish it.|Pick four moves;Do 25 of each;Rest when you need
Make an obstacle course|30|4|e|fc|BXC|Chairs, pillows and tape|Build it, then beat it.|Set it up safely;Time yourself;Try to beat your time
Ten-minute speed clean race|10|4|i|fp|BXMR|A timer|Beat the clock.|Set ten minutes;Clean as fast as you can;Count what you finished
#Everyday
Clean your room|20|2|i|p|BMXS||A fresh room feels good.|Pick up things on the floor;Put dirty clothes in the hamper;Put five things back where they live
Clear off a table|10|1|i|p|BTMX||One clean surface.|Throw away trash;Put things back;Wipe it down
Clean your desk|15|1|i|p|BMSX||Make space to think.|Clear everything off;Wipe it;Put back only what you use
Make your bed|5|1|i|p|BTMX||A quick win.|Straighten the sheet;Pull up the blanket;Fix your pillows
Put away your laundry|15|2|i|p|BMX||Clothes off the chair.|Fold;Hang up;Put them away
Organize your backpack|10|1|i|p|BMS||Ready for school.|Empty it;Toss old papers;Pack what you need
Do your homework|30|3|i|pe|BM|Your school work|Get one thing off your list.|Pick one assignment;Put your phone away;Work until it is done or the time is up
Work on Sci Oly|30|3|i|pe|BMCQ|Your event notes|Move your event forward.|Pick one topic or build task;Work on only that;Write down what to do next time
Work on DECA|30|3|i|pe|BMQ|Your DECA materials|Get competition ready.|Pick a role play or some indicators;Practice out loud;Note what to improve
Study for your next test|25|3|i|pe|BM|Your notes|Future you will be glad.|Pick one chapter;Quiz yourself;Review what you missed
Make flashcards|15|2|i|pe|BMQ|Cards or an app|Turn notes into a quiz.|Pick one topic;Write ten cards;Test yourself once
Read a book|20|1|e|re|BTRSQ|A book|A few quiet pages.|Get comfy;Put your phone away;Read one chapter
Make a book nook|45|2|i|cf|BCR|Cushion, blanket, books|A cozy corner just for reading.|Pick a corner;Add a cushion, blanket and light;Stack your favorite books there
Build a morning routine|20|2|i|p|MCSB|Paper|Make mornings easier.|Write when you wake up;Pick three things to do each morning;Put the list where you will see it
Make tomorrow's lunch|15|2|i|p|BMS|Lunch food|One less thing in the morning.|Pick a main thing, a fruit and a snack;Pack it;Put it in the fridge
Plan tomorrow's outfit|10|1|i|pc|BTCR|Your clothes|Wake up ready.|Check tomorrow's weather;Pick the outfit and shoes;Lay it out
Play tennis|45|3|o|fo|BXMS|Racket and balls|Get outside and hit.|Ask someone to play or find a wall;Warm up;Play
Take a walk|20|2|o|ro|BSTRX||Fresh air resets your head.|Put on shoes;Walk with no scrolling;Notice three things
Ride your bike|30|3|o|fo|BXM|Bike and helmet|A little adventure.|Check your tires;Wear your helmet;Take a route you like
Stretch for a bit|10|1|e|r|TSRB||Loosen up.|Neck and shoulders;Back and legs;Breathe slowly
Dance to three songs|10|3|i|f|BXS|Music|Shake off the boredom.|Pick three songs;Turn it up;Dance
Bake something sweet|45|2|i|fc|BCM|Ingredients$|Treat yourself and share.|Pick an easy recipe;Check with whoever is home about the oven;Bake and clean up
Make a fun snack or drink|15|1|i|fc|BTCR|Ingredients$|Something tasty.|See what you have;Make it look nice;Enjoy it without your phone
Draw something near you|20|1|e|cr|BRCS|Paper and pencil|No need to be perfect.|Pick an object;Sketch it;Add shading
Paint a small picture|30|2|i|cr|BCR|Paint and paper|Play with color.|Pick three colors;Paint anything;Let it dry
Make a bracelet|30|1|i|cf|BCR|String or beads|Something you can wear or give.|Choose colors;Make the pattern;Tie it off
Try a new hairstyle|15|1|i|cf|BCX|Brush and hair ties|Switch it up.|Pick a style;Try it;Keep it for tomorrow if you like it
Take five pretty photos|15|2|e|co|BCXQ|Phone camera|Look for nice light and color.|Pick a theme;Take five;Keep your favorite
Write in a journal|10|1|i|rc|STRB|Notebook|Get thoughts out of your head.|Write how your day is going;Name one good thing;Name one thing you want
Make a playlist|15|1|e|fc|BTCR|Music app|For studying or relaxing.|Pick a mood;Add ten songs;Name it
Call a family member|15|1|e|s|BSTR|Phone|Someone will be happy to hear from you.|Pick who;Call;Ask about their day
#Faith
Read one page of Quran with meaning|10|1|e|re|TRSQC|Quran with translation|Slow reading that you actually understand.|Make wudu if you can;Read one page;Read its translation and note one lesson
Memorize a short surah|20|2|e|ep|MQC|Quran|Add one surah, or a few verses, to your memory.|Listen to a correct recitation;Repeat one verse until smooth;Recite what you learned in your next prayer
Revise what you memorized|15|2|e|p|MRBX|Quran|Keep old surahs strong.|Recite from memory;Check each mistake;Repeat the weak verses five times
Morning or evening adhkar|10|1|e|r|STRM|An adhkar book or app|Start or close the day with remembrance.|Sit somewhere quiet;Read them slowly;Think about what one of them means
Dhikr break|5|1|e|r|STXBRM||A few calm minutes of remembrance instead of a scroll.|Put the phone down;Say SubhanAllah, Alhamdulillah and Allahu Akbar;Finish with istighfar
Pray two voluntary rakahs|10|1|e|rp|STMR|Wudu and a clean space|A quiet prayer, outside the times when voluntary prayer is disliked.|Make wudu carefully;Pray without rushing;Stay a moment to make dua
Write your dua list|15|1|e|pr|SMRC|Paper|Know what you are asking Allah for.|List needs, hopes and people;Add the next life as well as this one;Keep it by your prayer mat
Learn one dua from the Quran|10|1|e|e|QMS|Quran|Memorize a dua you can use every day.|Choose one that begins with Rabbana;Learn its meaning;Use it after your next prayer
Learn one of Allah's names|10|1|e|e|QRS|A reliable book or site|Know your Lord a little better.|Choose one name;Read its meaning from a trusted source;Make a dua using it
Read a chapter of the Seerah|25|2|e|er|QRTM|A book on the Prophet's life|Learn from the life of the Prophet, peace be upon him.|Read one chapter;Note one quality to copy;Try it today
Story of a prophet|20|1|e|er|QTBR|A trusted book|A true story with lessons.|Choose a prophet;Read the account;Tell someone the main lesson
Improve your tajweed|20|2|e|e|MQ|Quran and a tajweed lesson|Work on one recitation rule.|Pick one rule;Find five examples;Recite them aloud carefully
Check how you pray|20|2|i|ep|MQS|A trusted guide|Review one part of salah properly.|Choose wudu or one pillar;Read how it is done;Ask someone knowledgeable about doubts
Prepare for the next prayer|10|1|i|p|XBTM|Wudu and clean clothes|Be ready before the adhan.|Check the prayer time;Make wudu;Sit and make dhikr until it starts
Visit the masjid|30|3|o|so|XBSM||Pray in congregation or sit a while.|Check the jamaah time;Walk if you can;Greet someone there
Give a little sadaqah|10|1|e|ps|MSR|$Anything you can spare|Small and regular counts.|Choose money, food or useful items;Give it quietly;Plan when you will give again
Tidy your prayer space|10|2|i|p|MRTB|Prayer mat|A clean, calm corner invites you to pray.|Clear the area;Shake out the mat;Keep your Quran somewhere respectful
Gratitude in sujud and on paper|10|1|i|r|SRTM|Paper|Turn blessings into thanks.|List five blessings from today;Say Alhamdulillah for each;Make one shukr dua
Make dua for five people|5|1|e|rs|SRCT||Ask good for others without telling them.|Think of five people;Name what each needs;Ask Allah for it
Night review before sleep|10|1|i|pr|TSRM|Paper|Take account of your day gently.|What went well;What to repent from and fix;Set your intention for Fajr
Listen to a short Islamic lecture|20|1|e|e|TQRS|A trusted speaker|Learn something while you rest.|Choose one talk before opening anything;Listen without scrolling;Write one action
Last two verses of Al-Baqarah|10|1|e|re|TSRM|Quran|Learn and reflect on the closing verses of Surat Al-Baqarah.|Read verses 285 and 286;Read their meaning;Start memorizing one line
Reconcile or forgive|15|2|e|sp|SRM||Clear your heart toward someone.|Think of a grudge;Make dua for them;Take one kind step if it is safe
Plan a voluntary fast|10|1|i|p|MS|Calendar|Prepare for a sunnah fast if you are able.|Check which days suit you;Plan suhoor;Add a reminder
Teach a child a short dua|10|1|e|se|RCM|A willing child|Pass on something that lasts.|Choose a short dua;Say it together slowly;Praise their effort
#Learning
Learn ten words in a new language|15|2|e|e|QMBC|Paper|Start a language with words you'd really use.|Choose a language;Write ten everyday words;Label objects and say them aloud
Teach it in two minutes|10|2|e|ep|QM||Explain something you know as if to a child.|Pick a topic;Explain it aloud without notes;Look up the bit you stumbled on
Memorize a world region map|30|2|i|e|QMB|Paper and an atlas or saved map|Learn every country in one region.|Study the map for five minutes;Draw it from memory;Fix mistakes in another color
Read a chapter of nonfiction|20|2|e|ep|QMRS|A nonfiction book|Deep reading beats scrolling headlines.|Put your phone elsewhere;Read one chapter;Write two takeaways
Constellation study|20|1|e|eo|QRC|A star chart or book|Learn three constellations to find tonight.|Choose three for this season;Draw their shapes;Look for them after dark
Learn a knot|10|1|e|ep|QBXR|A cord or shoelace|Add one practical knot to your hands.|Choose the bowline or reef knot;Follow a diagram slowly;Tie it five times without looking
History of an object|20|2|i|e|QB|Internet or a book|Trace how an everyday thing was invented.|Pick something within reach;Find its origin and one surprise;Tell someone
Sign language alphabet|20|2|e|e|QMB|A reference chart|Learn to fingerspell.|Study A to M;Practice your name;Finish N to Z
Speed math warm-up|10|2|e|ep|MXQ|Paper|Sharpen mental arithmetic.|Write twenty sums;Solve against a timer;Check and note your weak spot
Poem by heart|20|2|e|er|RQCS|A poetry book|Memorize a short poem you like.|Pick one under twelve lines;Learn two lines at a time;Recite it while walking
First aid refresher|30|2|e|ep|QM|A first aid guide|Know what to do before you need to.|Read about burns, choking and bleeding;Note your local emergency number;Check where the home kit is
How does it work sketch|25|2|i|ec|QC|Paper and internet or a book|Diagram the inside of a machine.|Pick a fridge, zipper or lock;Guess and draw how it works;Check and correct your drawing
Learn about your family tree|45|2|i|es|QRM|Paper and a relative|Map three generations of your family.|Write what you know;Ask a relative to fill gaps;Record one story
Touch typing drill|15|2|i|ep|MQ|Keyboard|Type faster without looking.|Rest fingers on the home row;Type a paragraph without peeking;Repeat and compare
Nature field guide entry|30|2|o|eo|QR|Notebook|Study one plant or bird closely.|Choose something outside;Sketch and describe it;Identify it later from a guide
Origin of ten words|20|1|i|e|QTR|A dictionary|Discover where words came from.|Pick words you use daily;Look up each origin;Share the strangest
Free course lesson|45|3|i|ep|MQ|Internet or downloaded lesson|Do one full lesson of something you want to learn.|Choose the lesson before browsing;Take short notes;Try one exercise
Watch one lesson and write a summary|30|2|i|ep|QM|A lesson video without music|Learn on purpose instead of scrolling.|Choose the topic first;Take five notes;Close the app and summarize
Learn a science idea|20|2|e|e|QB|Book or one good article|Understand one thing properly.|Pick a question you have wondered about;Read one explanation;Explain it back
Learn about a scholar from Muslim history|20|1|e|e|QBR|A reliable book or site|Discover who shaped knowledge.|Choose someone like Ibn al-Haytham;Read about their work;Note one habit they had
#School
Flashcard builder|20|2|e|pe|MQ|Cards or paper|Turn notes into questions.|Pick one topic;Write question fronts;Quiz yourself once
Blurting recall|15|3|e|pe|MX|Paper and your notes|Write all you remember, then check.|Close the notes;Write for eight minutes;Add gaps in another color
Pomodoro study block|25|3|e|p|MS|Study materials|One focused block then rest.|Pick one goal;Silence your phone;Stand up when it ends
Assignment breakdown|15|2|e|p|SM|Task sheet|Turn a big assignment into steps.|Read the brief;List steps;Date each one
Mind map a chapter|25|2|e|pec|MCQ|Large paper|See how ideas connect.|Put the topic in the middle;Branch key ideas;Link related ones
Tidy your class notes|30|2|i|p|MTR|Notes|Make notes usable.|Add headings;Highlight sparingly;Note questions
Practice exam question|30|3|e|pe|M|Past questions|Rehearse the real thing.|Choose one question;Answer timed;Mark it honestly
Explain to an empty chair|10|2|e|pe|MQ||Find gaps by teaching.|Choose a concept;Explain it aloud;Review what you fumbled
Formula sheet|20|2|e|pe|MQ|Paper|Gather key facts on one page.|List formulas or dates;Add a tiny example;Read it tonight
Read ahead ten pages|20|2|e|pe|QM|Textbook|Arrive prepared.|Skim headings;Read;Write one question
Email a teacher a question|10|2|e|p|SM|Email or note|Get unstuck.|Name the topic;Say what you tried;Ask clearly
Due date calendar|15|1|e|p|SM|Course info|Every deadline in one place.|Find all dates;Add them as tasks;Set early reminders
Study group session|60|3|e|ps|MS|Friends and notes|Learn together.|Agree a topic;Teach each other a part;End with a quiz
Spaced review of old material|15|2|e|pe|MB|Old notes|Keep last month's learning.|Pick an older topic;Self-test first;Reread only misses
Essay outline|20|2|e|pc|MC|Paper|Structure before writing.|Write your argument in a sentence;Add three points;Attach evidence
Proofread aloud|15|2|e|p|M|A draft|Catch errors by ear.|Print or enlarge it;Read aloud slowly;Fix as you go
Pack your school bag|5|1|i|p|TS|Bag|No morning panic.|Check the timetable;Pack and charge;Put it by the door
Vocabulary builder|10|1|e|pe|QTB|Notebook|Collect words from class.|Note five terms;Define them your way;Use each in a sentence
Reorganize study space|20|2|i|p|MBS|Desk|Set up to concentrate.|Remove distractions;Set out materials;Check your light
Summarize in five sentences|15|2|e|pe|MQ|Lesson or chapter|Keep only what matters.|Read once;Write five sentences;Compare with the headings
Project research hunt|30|3|i|pe|QM|Library or internet|Find three reliable sources.|Write your question;Check who wrote each source;Record details for citing
Teach a younger sibling one thing|20|2|i|se|MBS|What the lesson needs|Helping them helps you.|Ask what they find hard;Show one example;Let them try
Fix one wrong answer|15|2|e|pe|MQ|Marked work|Learn from a mistake.|Find an error;Work out why;Solve a similar question
Make a practice quiz|20|2|e|pe|MQ|Paper and notes|Test yourself before the teacher does.|Write ten questions;Wait a few minutes;Answer and mark them
Plan an exam countdown|20|2|e|p|SM|Calendar|Spread revision so nothing is crammed.|List exam dates;Split topics by day;Add the first session
#Health & fitness
Brisk fifteen-minute walk|15|3|o|po|BXSM|Shoes|Move your body and clear your head.|Set off at a steady pace;Swing your arms;Cool down near home
Full-body warm-up|5|2|e|p|XTBM||Wake yourself up quickly.|Circle joints from neck to ankles;March in place;Reach and bend
Push-up progression|10|3|i|p|XM|Floor or wall|Build strength from your current level.|Choose wall, knee or full;Do three sets;Record your total
Squat practice|10|3|e|p|XM||Strong legs with good form.|Feet shoulder width;Sit back slowly;Do three sets of ten
Meal and water check|10|1|e|p|MT|Paper|Plan better food for tomorrow.|Note what you ate today;Add one fruit or vegetable;Fill a bottle for tomorrow
Screen-free eye rest|5|1|e|r|TS|A window|Give your eyes a break.|Look far away for a minute;Blink slowly;Close your eyes and breathe
Archery-style focus or target toss|20|2|o|fp|BXM|Ball or soft object and a target|Practice aim and patience.|Set a safe target;Take ten throws;Move back and repeat
Swimming or water session|60|4|e|pf|XMB|Access to a suitable modest pool|A full workout.|Check times and rules;Warm up;Swim steady lengths with a lifeguard present
Posture reset for studying|10|1|i|p|TM|Chair and desk|Set up to sit comfortably.|Feet flat;Screen at eye level;Stretch your chest
Evening family walk|30|2|o|so|SRBX|Someone to join|Exercise and company.|Invite a family member;Leave phones away;Ask about their day
Neck and wrist relief|5|1|e|pr|TSBX||Undo phone and desk strain.|Tilt your neck gently;Circle wrists;Stretch fingers wide
Plan a week of walks|10|1|e|p|M|Calendar|Make movement automatic.|Choose three days;Pick a time after a prayer;Add reminders
Core strength starter|10|3|i|p|XM|Floor|Short and steady.|Dead bugs;Glute bridges;A short plank
Healthy snack prep|15|2|i|pc|MB|$Fruit, vegetables, nuts|Make the better choice easy.|Wash and cut;Portion into boxes;Put at the front of the fridge
#Skills for life
Make a simple budget|30|2|e|p|MSQ|Paper or spreadsheet|Tell your money where to go.|List money coming in;List needs, giving and saving;Set one limit
Learn how riba-free saving works|25|2|e|e|QM|A trusted source|Understand money the halal way.|Read what riba is;List the accounts you use;Ask a knowledgeable person about doubts
Write a simple CV|45|2|i|p|MS|Computer or paper|Be ready for opportunities.|List school, skills and help you gave;Keep it to one page;Proofread
Practice a polite email|15|2|e|p|MS|Phone or computer|A skill you will use forever.|Choose a real request;Greet, explain, ask and thank;Read it aloud
Learn to read a map route|20|2|e|e|QM|A map|Find your way without turn-by-turn.|Choose a familiar destination;Trace two routes;Describe one from memory
Cook rice well|30|2|i|ep|MQ|$Rice, water, salt|A basic everyone should master.|Rinse the rice;Measure water and cover;Rest before fluffing
Iron one outfit|15|2|i|p|MT|Iron and board|Look neat tomorrow.|Check the label;Iron flat parts first;Hang it up and unplug
Basic sewing hem|30|2|i|pc|MCR|Needle, thread, garment|Fix length yourself.|Fold and pin;Use small stitches;Knot firmly
Read a product label|10|1|e|e|QM|Food packets|Check ingredients and halal status.|Pick three items;Look up unfamiliar ingredients;Note which to avoid or ask about
Learn home safety basics|20|2|e|ep|MQ||Know what to do in a fire or power cut.|Find exits;Check smoke alarms with an adult;Agree a meeting point
Basic bike or tool check|15|2|o|ep|MQ|A bike or toolbox|Know your equipment.|Look for loose parts;Learn one tool name;Ask an adult before repairs
Plan a small halal business idea|30|2|e|pc|CMQ|Paper|Turn a skill into something useful.|Name a problem you can solve;List costs;Ask two people what they think
Practice introducing yourself|10|2|e|p|MS|A mirror|Feel ready to meet people.|Say your name and one interest;Ask a good question;Repeat with a smile
Learn what to do if lost or stranded|15|1|e|ep|QS||A calm plan for emergencies.|List who to call;Memorize one phone number;Agree a safe place with family
#Personal growth
Write tomorrow's top three|10|1|e|p|MSXT|Paper|Decide what matters before the day decides.|List everything on your mind;Pick three;Note when you'll start the first
Values ranking|20|2|e|pe|QMR|Paper|Work out what you care about most.|List ten values;Cut to five;Write one action for the top one
Screen time audit|15|2|e|p|MSQ|Phone settings and paper|See where your hours go and set one boundary.|Check your phone's screen time page;Write the top three apps;Choose one limit to try
Phone-free zone plan|10|1|i|p|MSX|Paper|Give your phone a home away from your bed.|Choose a parking spot;Move the charger there;Tell someone your rule
Skill ladder|20|2|e|pe|MQ|Paper|Break a skill into small climbable steps.|Name the skill;List six steps from easy to hard;Do a bit of step one today
Weekly review|30|2|e|p|MSR|Calendar and notes|Look back, then aim forward.|List wins;Note what got stuck;Choose next week's focus
Kind self-talk rewrite|10|1|e|pr|STR|Paper|Answer a harsh thought the way a friend would.|Write the thought;Ask what a friend would say;Write that reply
Morning routine design|20|2|i|p|MQ|Paper|Plan a start you'd actually enjoy.|List what you do now;Add one good thing;Set out what it needs tonight
Money snapshot|30|2|i|p|MSQ|Your records|Get a clear picture of spending.|List recent spending;Group it;Pick one change
Practice saying no|10|2|e|p|MS||Rehearse a polite boundary.|Think of a likely request;Say a short kind refusal aloud;Repeat without apologizing twice
Fear setting|25|2|e|p|SM|Paper|Make a worry concrete so it shrinks.|Name the thing you avoid;List what could happen and how you'd cope;Choose a tiny trial
Posture and breath check|5|1|e|p|TMS||Reset how you sit and stand.|Plant both feet;Lift through the crown;Take five full breaths
Focus sprint|25|3|e|p|MX|One chosen task|One task, no switching.|Silence your phone;Work until the timer ends;Note where you got to
Two-minute task blitz|10|2|i|p|MXB|A list|Clear tiny things that keep nagging.|List small chores and replies;Do each if under two minutes;Cross them off
Sleep wind-down plan|15|1|i|pr|TS|Paper|Set up a calmer night.|Choose a screens-off time;Prepare the room;Pick a quiet activity to replace scrolling
Public speaking rehearsal|20|3|i|p|MX|A mirror or recorder|Practice a one-minute talk.|Choose a topic;Record once;Fix one thing and record again
Strength basics circuit|20|4|i|p|MXS|Floor space|Squats, wall push-ups and bridges.|Warm up;Do three gentle rounds;Stop if anything hurts
Celebrate a win list|10|1|e|pr|TSR|Paper|Proof that you do get things done.|Look back over a month;Write ten wins, however small;Keep the page
#Home
Water and check plants|10|2|e|pr|TRSM|Water|Tend your green things.|Feel the soil first;Water only if dry;Remove dead leaves
Change your bedding|15|3|i|p|MXT|Clean sheets|Instant fresh-bed reward.|Strip the bed;Put on clean sheets;Start the wash
Clean one mirror and window|15|3|i|p|BXM|Cloth and cleaner|Brighter room, quick.|Dust the frame;Wipe top to bottom;Buff dry
Rearrange one corner|30|3|i|pc|BXC|Your furniture|A new view without buying.|Sketch an idea;Lift carefully, don't drag;Live with it a day
Load of laundry start to finish|60|3|i|p|M|Washing supplies|Include the folding.|Start the wash;Set a reminder;Fold and put away immediately
Dishes while you do dhikr|10|2|i|pr|BSMT|Sink|Clear the sink and keep your tongue busy with remembrance.|Fill the sink or load the washer;Repeat a dhikr as you work;Wipe the counter
Fix a small annoyance|20|2|i|p|MQX|Basic tools|That squeak or loose handle.|Pick one;Gather the tool;Stop if it involves wiring or gas
Fridge clean-out|20|3|i|p|MB|Cloth|Fresh shelves.|Bin spoiled food;Wipe one shelf at a time;Put older items forward
Vacuum or sweep one zone|10|3|i|p|XSM|Broom or vacuum|A quick visible win.|Pick up items first;Work from far end;Empty the dustpan
Bathroom five-minute shine|5|3|i|p|MX|Cloth|Sink, tap and mirror.|Clear the counter;Wipe the sink;Polish the tap
Make your room smell fresh|10|1|i|pr|TRS|Window|Air it out.|Open windows;Remove trash and laundry;Make the bed
Recycling run|10|2|e|p|XM|Recycling|Get it out of the house.|Rinse containers;Flatten boxes;Take it to the bin
Dust the forgotten places|20|3|i|p|BX|Cloth|Frames, shelves and fan tops.|Work high to low;Use a damp cloth;Shake it outside
Seasonal swap|45|3|i|p|M|Storage box|Put away off-season things.|Choose one category;Clean before storing;Label the box
Hang something up|20|2|i|pc|CM|Art and removable hooks|Finally put up that picture.|Choose a spot;Check level;Stand back and adjust
Shoe and entry mat clean|15|2|e|p|XT|Brush|Keep dirt out.|Shake mats outside;Sweep the entry;Line up shoes
Sharpen and restock your supplies|15|1|i|p|TBR|Pens and pencils|Ready for next time.|Test every pen;Sharpen pencils;Bin the dead ones
Create a reading nook lamp spot|15|2|i|pc|CRT|Lamp, chair|Good light invites reading.|Move a chair near light;Add a book;Keep cords out of walkways
Clean your phone and glasses|5|1|e|p|TBM|Microfiber cloth|Clearer everything.|Power off if wiping well;Wipe gently;Clean the case
Prepare tomorrow's outfit|5|1|i|p|TSM|Clothes|One less morning decision.|Check the weather;Lay it out;Add shoes and bag
Sort things to donate|20|2|i|p|MBXS|A bag|Let what you don't use help someone.|Pick one area;Choose clean usable items;Put the bag by the door
Family room reset|15|2|e|p|XBM||A quick gift to everyone at home.|Put items back;Fold blankets;Wipe the table
#Organization
One drawer rescue|15|2|i|p|MXBS|A drawer and a bag|Sort a single drawer completely.|Empty it;Bin, donate or keep;Return only what belongs
Photo cleanup sprint|15|1|e|p|BTX|Your phone|Delete clutter from one month of pictures.|Pick a month;Remove blurry and duplicate shots;Favorite five
Inbox triage|20|2|e|p|MS|Email|Get your inbox under control.|Unsubscribe from three senders;Delete old promotions;Flag what needs a reply
Bag or backpack reset|10|1|i|p|TBM|Your bag|Empty, clean and repack.|Tip everything out;Throw away rubbish;Repack tomorrow's needs
Wardrobe edit|45|3|i|p|MXB|Wardrobe and two bags|Let go of clothes you don't wear.|Choose one section;Try doubtful items;Bag donations
Desk reset|15|2|i|p|MSX|Cloth|A clear surface for a clear head.|Remove everything;Wipe it;Put back only daily items
Make a home inventory of one shelf|20|2|i|p|MR|Paper|Know what you own.|Choose a shelf;List items;Mark what to use up
Cable and charger sort|15|2|i|p|BM|Ties or tape|Untangle and label your cords.|Gather them all;Test and match to devices;Coil and label
Plan your week on paper|20|2|e|p|MS|Calendar|See the week in one view.|Add fixed events;Slot your tasks;Leave space for rest
Desktop and downloads tidy|20|2|i|p|MBT|Computer|Clear a chaotic downloads folder.|Sort by size;Delete what you don't need;File the rest into three folders
Bookshelf rearrange|30|2|i|pc|BCR|Books|Reorder by color, genre or mood.|Take down one shelf;Dust it;Arrange your new way
Medicine cabinet check|15|2|i|p|M|Cabinet|Find expired items.|Check dates;Set aside expired ones for pharmacy disposal;Note what to replace
Pantry date check|20|2|i|p|MB|Kitchen cupboard|Use food before it's wasted.|Move oldest items forward;Note what expires soon;Plan one meal with it
Password checkup|30|2|i|p|MS|Devices|Strengthen your most important accounts.|Start with email;Set unique long passwords in a manager;Turn on two-step login
Paper pile processing|30|2|i|p|MS|Papers and folders|Decide the fate of every sheet.|Make act, file and recycle piles;Shred private items;Do one action now
Shoe lineup|10|2|i|p|TX|Shoes and a cloth|Match, wipe and store.|Pair them up;Wipe dirt off;Keep daily pairs by the door
Gift and card planner|20|1|e|ps|RM|Calendar|Never forget a birthday.|List people and dates;Add them to reminders;Jot gift ideas
Unfollow spree|10|1|e|p|SBX|Your social apps|Make your feeds smaller and kinder.|Open the following list;Unfollow twenty that drain you;Close the app straight away
Under-the-bed excavation|30|3|i|p|XM|A bag|Reclaim forgotten space.|Pull everything out;Sweep;Store only what earns its place
Create a launch pad|20|2|i|p|MS|A basket or hook|One spot for keys, wallet and bag.|Choose a place by the door;Clear it;Set up homes for essentials
Sort a memory box|40|2|i|pr|RTQ|Box of keepsakes|Keep what matters, label it.|Spread things out;Note dates on the back;Let duplicates go
Make a study and prayer timetable|25|2|e|p|MSX|Paper|Arrange your day around salah.|Write prayer times;Place study blocks between them;Leave rest time
Clear app clutter|15|1|e|p|BXSM|Phone|Remove apps that pull you in.|List the biggest time takers;Delete or log out of one;Put a useful app in its spot
#Cooking & baking
Mug cake|10|2|i|fc|BRTC|$Flour, sugar, egg, milk, oil|A single-serve cake in the microwave.|Whisk ingredients in a large mug;Microwave in short bursts until set;Cool a minute before eating
Overnight oats|10|2|i|p|TM|$Oats, milk, fruit|Make tomorrow's breakfast now.|Mix oats and milk in a jar;Add toppings;Refrigerate overnight
Homemade flatbread|45|2|i|ce|CBQ|$Flour, water or yogurt, salt|Soft bread from three ingredients.|Mix a soft dough and rest it;Roll thin rounds;Cook in a hot pan until spotted
Banana cookies|30|2|i|fc|BCR|$Ripe banana, oats|Use up browning bananas.|Mash and mix with oats;Scoop onto a tray;Bake until golden
Build-a-salad challenge|15|2|i|cp|CM|$Fresh vegetables|Use five colors in one bowl.|Pick five colors;Chop and toss;Shake up a dressing
Invent a dressing|10|2|i|ce|CQ|$Oil, acid, seasonings|Learn flavor balance by tasting.|Mix three parts oil to one acid;Add one seasoning at a time;Taste and write the ratio
Cook a dish from another country|60|3|i|ce|CQM|$Recipe ingredients|Travel through dinner.|Pick a country and simple recipe;Prep everything first;Cook and note changes for next time
No-bake energy bites|20|2|i|c|MBC|$Oats, nut or seed butter, honey|Rollable snacks.|Mix the ingredients;Chill briefly;Roll into balls
Perfect the omelette|15|2|i|e|QMB|$Eggs, butter|Practice one core technique.|Beat eggs well;Cook gently while stirring;Fold and judge your texture
Meal prep three lunches|60|3|i|p|MS|$Grain, protein, vegetables|Future you says thanks.|Cook a base;Roast or chop vegetables;Portion and refrigerate
Bake simple muffins|45|2|i|fc|CBR|$Flour, egg, milk, sugar|A batch to share.|Mix dry and wet separately;Combine lightly;Bake and test with a toothpick
Soup from leftovers|40|2|i|pc|CMR|$Leftover vegetables, stock|Rescue the fridge.|Soften onion;Add vegetables and stock;Simmer and season
Learn knife basics|20|2|i|ep|QM|$An onion, knife, board|Safer and faster chopping.|Curl your fingertips in;Practice slices slowly;Dice the onion and use it
Smoothie experiment|10|2|i|fc|BCT|$Fruit, liquid, blender|Invent and name a blend.|Choose three ingredients;Blend;Rate and name it
Quick pickles|20|2|i|ce|QC|$Cucumber, vinegar, sugar, salt|Tangy crunch for later.|Slice vegetables into a clean jar;Pour over warm brine;Cool and refrigerate
Set the family table|15|2|i|ps|CSR|Plates|Make an ordinary meal feel special for your family.|Lay the table properly;Pour water for everyone;Call them and say Bismillah together
Stuffed date treats|10|2|i|cf|BRC|$Dates, nuts or cheese|A simple sweet to share.|Open and pit the dates;Fill them;Serve to your family
Cook for your family|60|3|i|ps|MCS|$Recipe ingredients|Give the cook a night off.|Choose a simple halal meal;Cook it;Clean up afterwards too
Soup for a neighbor|60|3|i|ps|MSC|$Vegetables, stock|Share food with someone nearby.|Make a simple soup;Pack it neatly;Deliver it with a family member if needed
#Outdoors
Color hunt walk|20|2|o|ofc|BXQC||Find things in rainbow order on a walk.|Step outside;Spot red, then orange, and so on;Head home after violet
Ten-minute fresh air reset|10|1|o|or|STRX||Stand outside and let your senses catch up.|Leave the phone inside;Name five things you hear;Take five slow breaths
New street exploration|30|2|o|oe|BQX|Shoes|Walk somewhere you usually skip.|Choose a safe unfamiliar turn;Notice three details;Loop back a different way
Bike ride loop|45|4|o|of|XMB|Bike and helmet|A relaxed ride on a familiar safe route.|Check tyres and brakes;Ride a simple loop;Stretch when you're back
Interval walk-jog|20|4|o|op|MXS|Comfortable shoes|Alternate easy jogging and walking.|Walk five minutes to warm up;Jog one minute, walk two;Cool down slowly
Litter pick patrol|20|3|o|ops|MX|Gloves and a bag|Leave your block better than you found it.|Wear gloves;Skip anything sharp or unsafe;Fill one bag and bin it
Sunset appointment|20|1|o|or|RSTC||Watch the whole sunset, start to finish.|Check roughly when it is;Find a western view;Stay until colors fade
Sidewalk chalk mural|45|2|o|oc|CBXR|Chalk|Draw something large where you're allowed to.|Pick your own path or patio;Sketch a big outline;Fill it with color
Plant a seed or cutting|30|2|o|op|RCM|Pot, soil, seed or cutting|Start something you can watch grow.|Fill the pot;Plant at the right depth;Water and note the date
Weed one patch|20|3|o|opr|SXMT|Gloves|Clear a small square and enjoy the result.|Mark a small area;Pull weeds by the root;Admire the before and after
Stair climb challenge|10|4|e|op|XM|Stairs|A short burst to shake off restlessness.|Warm up with one easy flight;Climb several at a steady pace;Walk until breathing settles
Bird count|20|1|o|oe|RQT|Notebook|Count how many kinds of bird you can spot.|Sit still somewhere green;Tally each type;Describe any you don't know
Frisbee or ball toss|30|3|o|ofs|XBM|Ball or frisbee|Play catch with someone or against a wall.|Find open space;Count catches in a row;Try your other hand
Park bench sketching|30|2|o|ocr|CRS|Sketchbook|Draw what's in front of you outdoors.|Sit with a view;Block in big shapes first;Add one detailed area
Barefoot grass minute|5|1|o|or|STR|Clean safe grass|Ground yourself on a mild day.|Check the ground is safe;Stand barefoot;Notice temperature and texture
Scavenger list walk|25|2|o|of|BXQ|A short list|Find a feather, a round stone, something yellow and more.|Write eight things to find;Walk and tick them off;Leave nature where it is
Visit a library on foot|60|3|o|oe|BQMR|Library card if you have one|A free outing with a purpose.|Walk or ride there;Browse a shelf you never visit;Borrow one thing
Jump rope session|10|4|o|of|XMB|Jump rope|Quick energy release.|Clear a space;Do thirty-second rounds;Log your best streak
Wash a bike or outdoor gear|30|3|o|op|XMT|Bucket, cloth|Satisfying care for things that get dirty.|Gather water and cloth;Wash top to bottom;Dry and check for damage
Night sky five minutes|5|1|o|or|RSQT|A safe spot|Look up before bed.|Turn off nearby lights if you can;Let your eyes adjust;Find the brightest point
Water the garden|15|2|o|pr|RTSB|Water|Care for plants and get fresh air.|Water at the soil;Remove weeds you see;Notice what grew
Reflect on creation walk|20|2|o|re|SRQT||Walk slowly and notice what Allah made.|Look at sky, plants and birds;Say SubhanAllah;Write one thing that amazed you
#Social
Call someone you miss|20|2|e|s|BSRT|Phone|A voice beats a like.|Choose one person;Call without multitasking;Set a next catch-up
Send a voice note|5|1|e|s|TRBS|Phone|A quick warm hello.|Think of a memory;Record it;Put the phone down after
Write a thank-you|10|1|e|sr|RSM|Paper or message|Tell someone what they did for you.|Pick a person;Name the specific thing;Send it
Cook or snack with someone|45|2|i|sf|BSR|$Ingredients|Make food together.|Invite them;Split the jobs;Eat without screens
Ask a great question|15|1|e|se|QSR|A family member or friend|Learn something new about someone close.|Ask about their first job or favorite year;Listen;Ask one follow-up
Plan a friend outing|15|2|e|sp|MBS|Calendar|Turn "sometime" into a date.|Pick a free or cheap idea;Offer two dates;Add it to reminders
Help a neighbor or housemate|20|2|e|sp|MSX||Offer one practical favor.|Ask what would help;Do it well;Expect nothing back
Compliment round|5|1|e|s|SRB||Give three sincere compliments.|Notice something real;Say it plainly;Enjoy the reaction
Join a local free event|120|3|o|so|BXQM|An event listing|Be somewhere with people.|Check a library or community board;Choose a public event;Tell someone where you're going
Walk and talk|30|2|o|so|SRBX|A walking partner|Conversation flows outdoors.|Invite someone;Pick an easy loop;Phones in pockets
Teach someone a skill|30|3|e|se|MQS|What the skill needs|Share what you know.|Ask what they'd like;Demonstrate then let them try;Praise progress
Postcard to future friends|15|1|i|sc|RCS|Card or paper|Write something to hand over later.|Choose a friend;Write a current memory;Keep it for their birthday
Volunteer research|20|2|e|sp|MQ|Internet or notice board|Find a way to give time.|List causes you care about;Find one nearby group;Note how to sign up
Check on someone quiet|10|1|e|s|RSM|Phone|Reach out to a friend who's gone silent.|Send a no-pressure hello;Say you don't need a quick reply;Follow up kindly
Picnic invitation|60|2|o|sof|BRS|$Food, blanket|A shared outdoor meal.|Invite someone;Pack simple food;Leave no trace
Help your parents with one job|20|2|e|sp|MBSX||Honour them with real help before being asked.|Ask what they need;Do it completely;Thank them
Sit with your parents|20|1|e|s|SRTB||Give them your full attention.|Leave the phone elsewhere;Ask about their childhood or day;Listen
Call a grandparent or relative|15|1|e|s|BSRT|Phone|Keep family ties.|Choose a relative;Ask how they are;Ask them to make dua for you
Visit someone unwell|45|2|o|so|SRM|A family member if needed|Bring comfort.|Ask if a visit suits them;Keep it short;Make dua for them
Offer to help an elderly neighbor|30|3|o|so|MXS|Permission from family|Carry, sweep or fetch.|Ask a parent first;Offer one clear job;Do it well
Plan a family gathering|20|2|e|sp|MBS|Calendar|Bring people together.|Suggest a day;Plan simple food;Send the message
#Creativity
Design a dream room|30|2|i|c|CRQ|Paper and pencil|Sketch a floor plan of your ideal room.|Draw the walls and window;Place furniture to scale;Label colors and materials
Poster design challenge|20|2|i|cpe|CMQB|Paper or a free design app|Graphic design practice: a poster for an imaginary event.|Invent the event;Use one huge headline and two colors;Check it reads from across the room
Redesign a logo|30|2|i|cpe|CMQ|Paper and pens|Graphic design drill: rework a logo from something you own.|Note what works in the original;Sketch ten tiny alternatives;Refine the best one
Three-font typography study|20|2|i|ce|CQM|Any text editor or design app|Graphic design practice in type hierarchy.|Pick a short quote;Lay it out three different ways;Compare which is easiest to read
Build a color palette from your room|10|1|i|cr|CRBQ|Pens or a notes app|Train your eye by matching colors around you.|Pick an object you like;List five colors around it;Name each and plan where you'd use them
Map an imaginary island|30|2|i|cr|CRBS|Paper and pencil|Draw a world with places and secrets.|Draw a coastline in one line;Add five landmarks with names;Write one legend about it
Ten uses brainstorm|5|1|e|cp|CBQM||Stretch your thinking with one boring item.|Choose a paperclip, sock or cup;Name ten other uses;Make the last three absurd
Zine in one sheet|45|2|i|c|CMBQ|Paper, pen, scissors|Fold a tiny eight-page magazine.|Fold the sheet into eight and cut the middle;Choose a theme;Fill every page
Creative project kickoff|45|3|i|cp|CM|Notebook|Take one idea from your head to a first draft.|Pick the idea that keeps returning;Define a tiny first version;Make it, however rough
Arabic calligraphy practice|20|1|i|cr|CRSQ|Pen and paper|Practice beautiful letters.|Choose three letters;Copy a good model slowly;Write one short word
Islamic geometric pattern|30|2|i|ce|CRQ|Compass, ruler, paper|Build a star pattern from circles.|Draw a base circle;Divide into six;Connect points and shade
Thumbnail design challenge|20|2|i|cpe|CMQ|Paper or a design app|Graphic design drill with shapes and type only.|Pick a topic;Draw eight small layouts;Develop the best one
Social post redesign|30|2|i|cpe|CMB|A free design app|Graphic design practice on a real message.|Pick an announcement;Use a grid and two fonts;Leave out people and music
Study planner design|30|2|i|cp|CM|Paper|Design a page you will really use.|List what you track;Sketch the layout;Make a clean copy
Nature sketch of a leaf|15|2|e|cr|CRSTB|Pencil, a leaf|Draw plants and see detail.|Outline the shape;Add veins;Shade one side
Write a short reflection|15|1|e|cr|CRSQ|Notebook|Turn a lesson into your own words.|Choose something you learned;Write one page;Underline one action
#Arts & crafts
Watercolor gradients|25|1|i|cr|CRS|Watercolors, paper|Smooth skies of color.|Wet the paper;Drag color from one edge;Try two-color blends
Friendship bracelet|40|2|i|cs|CRS|Thread or yarn|Knot a gift.|Cut even strands;Tape the top;Repeat a simple knot pattern
Hand-lettered quote|20|1|i|cr|CRM|Pens|Make words beautiful.|Pencil guidelines;Sketch the big words first;Ink and erase
Sew a button|10|1|i|pe|QM|Needle, thread, button|A lifelong repair skill.|Knot the thread;Stitch through holes six times;Wrap and tie off underneath
Mend or patch clothing|30|2|i|pc|MR|Needle, thread, fabric|Save something you love.|Turn it inside out;Use small close stitches;Tie off firmly
Pressed leaf art|20|1|e|co|RCQ|Fallen leaves, heavy book|Preserve a season.|Gather dry fallen leaves;Press between paper;Check in a week
Homemade greeting card|25|2|i|cs|CSR|Card, pens|Better than anything bought.|Fold the card;Draw something personal;Write a real message
Bookmark making|15|1|i|cr|CRBT|Card, pens|Mark your place in style.|Cut a strip;Decorate both sides;Put it in your current book
Upcycle a jar|20|2|i|cp|CRM|Empty jar, paint or string|Make useful storage.|Soak off the label;Decorate;Fill it with something
#Technology
Make a simple web page|45|3|i|ecp|QMC|Computer and text editor|Your first hand-written page.|Create an .html file;Add a heading, list and image;Open it in a browser
Learn five keyboard shortcuts|10|1|i|ep|QMB|Computer|Small habits that save time.|Pick five you don't use;Write them on a note;Use each three times
Back up your photos|30|1|i|p|MS|Drive or cloud space you have|Protect your memories.|Choose a destination;Copy the newest year;Open a few to check
Phone storage cleanup|15|1|e|p|BSX|Phone|Free space and speed things up.|Check storage settings;Remove unused apps;Clear big downloads
Code a guessing game|60|3|i|ec|QMC|Computer|A classic first program.|Pick a random number;Loop over guesses;Say higher or lower
Organize your home screen|15|1|e|p|BMS|Phone|Make distracting apps harder to reach.|Move social apps off page one;Put useful tools up front;Try grayscale if you like
Learn spreadsheet basics|30|2|i|ep|MQ|Spreadsheet app|Totals and simple formulas.|Enter a small list;Use SUM and AVERAGE;Sort it
Turn on accessibility helpers|10|1|e|ep|QT|Phone|Discover useful built-in features.|Open accessibility settings;Try one feature;Keep it if it helps
Privacy permission review|20|2|e|p|MS|Phone|Check what apps can access.|Open permission manager;Review camera and location;Revoke what's unneeded
Record a short audio story|20|2|i|c|CBQ|Phone recorder|Your own mini podcast.|Choose a true story;Record in a quiet room;Listen once and trim
Explore a command line|30|3|i|e|QM|Computer|Meet the terminal safely.|Open it;Try listing and changing folders;Avoid commands you don't understand
Design an app screen|30|2|i|cpe|CMQ|Paper|User interface and design practice.|Pick a problem;Sketch three screens;Ask someone to use it on paper
Update your devices|20|1|i|p|MT|Devices|Security fixes matter.|Plug in and join Wi-Fi;Check for updates;Restart
Repair or clean a keyboard|20|2|i|p|BX|Cloth, soft brush|Get the crumbs out.|Power it off;Brush between keys;Wipe the surface dry
Learn how Wi-Fi works|20|1|i|e|QT|A book or one good article|Understand the invisible.|Find how routers send data;Sketch it;Check your router is password protected
Make a QR-free contact sheet|15|1|i|p|MS|Paper|Emergency numbers not stored only on a phone.|List key contacts;Include local emergency number;Put it somewhere visible
Automate one small thing|30|2|i|p|MQ|Phone routines feature|Let your phone do a chore.|Choose a repeated action;Build a routine;Test it
Digital sunset setup|10|1|e|p|TSM|Phone|Schedule quiet evenings.|Open digital wellbeing;Set bedtime or focus mode;Choose allowed contacts
#Relaxation
Box breathing|5|1|e|r|STX||A calm counted breathing rhythm.|Inhale for four;Hold four, exhale four, hold four;Repeat for a few minutes, stopping if dizzy
Progressive muscle release|15|1|i|r|STX||Tense and relax from toes to face.|Lie down;Tense one area for five seconds;Release and move upward
Legs up the wall|10|1|i|r|TSR|A wall|A restful pose for tired legs.|Lie near a wall;Rest your legs up it;Breathe slowly and come out gently
Body scan lie-down|10|1|i|r|TSR||Notice each part of you without fixing anything.|Close your eyes;Move attention from head to feet;Rest there a moment
Gentle full-body stretch|15|2|e|rp|TSXR||Undo hours of hunching.|Roll neck and shoulders;Reach up and side to side;Hold each stretch without bouncing
Warm shower or bath ritual|30|1|i|r|TSR|Towel|Make washing a proper break.|Set out comfortable clothes;Leave your phone outside;Stay in the moment with the warmth
Quiet tea break|10|1|i|r|TSRB|$Tea or cocoa|Drink something warm with nothing else going on.|Make it slowly;Sit by a window;Phone stays away until the cup's empty
Brain dump page|10|1|e|rp|SXT|Paper|Empty every thought onto paper.|Write without editing;Circle what you can act on;Choose one tiny next step
Five senses grounding|5|1|e|r|SX||Bring a racing mind back to the room.|Name five things you see;Four you feel, three you hear;Two you smell, one you taste
Gratitude three|5|1|e|r|STRM|Paper|Record three good specifics from today.|Think of small moments;Write why each mattered;Read them back
Reread a comfort book|30|1|e|rf|TSRB|A favorite book|Return to pages that feel like home.|Open to a favorite part;Read slowly;Stop at a chapter end
Hand and foot care|20|1|i|r|TSR|Lotion, nail file|A small kindness to your body.|Wash and dry;File and moisturize;Massage each hand slowly
#Photography
Ten textures|15|2|e|co|CQBX|Camera|Close-ups that make ordinary surfaces strange.|Find rough, smooth and shiny things;Fill the whole frame;Pick your best three
Golden hour walk|30|2|o|co|CRM|Camera|Shoot in the low warm light.|Go out an hour before sunset;Put the light behind or beside subjects;Choose one keeper
Rule of thirds drill|15|1|e|ce|QM|Camera with grid on|Practice placing subjects off-center.|Turn on the grid;Put subjects on the lines;Compare with centered versions
Tiny world macro|20|2|e|co|CQ|Camera|Explore what's smaller than your thumb.|Find moss, seeds or crumbs;Get close and hold still;Tap to focus
Day in five photos|15|1|e|c|CRB|Camera|A tiny photo essay.|Choose five moments;Include one wide and one close;Order them
Leading lines walk|25|2|o|co|CMQ|Camera|Use paths and fences to guide the eye.|Spot strong lines;Stand where they lead inward;Shoot low too
Edit one photo three ways|20|1|e|ce|CRQ|Photo editor|Learn what editing changes.|Pick an unedited shot;Make warm, cool and monochrome versions;Keep your favorite
Frame within a frame|15|2|e|c|CQ|Camera|Shoot through doorways and branches.|Find a natural frame;Place the subject inside;Try two distances
Document a process|30|2|i|cp|CM|Camera|Record making something step by step.|Choose what you're making;Shoot each stage from one spot;Assemble a sequence
Print or frame a favorite|20|1|i|cp|RM|A photo and frame|Get one picture off your phone.|Choose a meaningful shot;Print or sketch a copy;Display it
#Games & challenges
Category sprint|10|2|e|fe|BXQ|Paper, timer|Name things for a random letter.|Pick a letter;Choose six categories;Fill them in two minutes
Balance on one foot|5|2|e|f|XBM|Wall nearby|Beat your own time.|Stand near support;Time each side;Try eyes closed carefully
Memory tray game|10|1|i|f|BQ|Tray and fifteen objects|How many can you recall?|Study for one minute;Cover;List them all
Plank personal best|5|4|i|fp|XM|Floor|A short strength test.|Warm up;Hold with good form;Stop when form slips
Word ladder|10|1|e|fe|BQT|Paper|Change one letter at a time.|Pick two words of equal length;Make a real word each step;Use the fewest steps
Trivia card writing|25|2|i|fes|QBS|Paper|Make a quiz on things worth knowing for your family.|Write fifteen questions on history, science or the seerah;Check every answer;Host a round
Twenty-questions marathon|15|1|e|fs|BRT|Another person|Guess the secret thing.|One person thinks of something;Ask yes or no questions;Swap roles
Speed tidy game|10|3|i|fp|XBM|Timer|Score a point for every item put away.|Pick a room;Race the clock;Record your score
No-phone hour challenge|60|1|e|p|MXBS||Prove you can leave it alone.|Put the phone in another room;Do anything real;Note how you feel after
Memorize ten items in order|10|1|e|f|BQ|Ten objects|Train recall with a story.|Line up the objects;Link them in a story;Cover and recite
Geography quiz round|15|1|e|fe|BQ|Atlas and a partner|Capitals and countries.|Take turns asking;Check the atlas;Keep score
Family riddle time|15|1|e|fs|BRT|Another person|Clean, clever riddles.|Think of three riddles;Take turns;Give hints kindly
#Relaxation
Look through old photos|15|1|e|rf|BTRS|Photos on your phone or an album|Revisit good memories.|Pick one year or album;Scroll or turn slowly;Favorite three that make you smile
Read a few pages of a book|10|1|e|re|BTRSQ|A book|A small, calm dose of reading.|Pick up the nearest book you like;Read three to five pages;Mark your place
Listen to a podcast or audiobook|20|1|e|re|TBRQ|A spoken episode without music|Rest your eyes and learn or enjoy a story.|Choose one episode before you start;Lie back or sit comfortably;Remember one thing from it
Make a wishlist|10|1|e|f|BTRC|Paper or a notes app|Collect things you hope for, without buying now.|Write whatever comes to mind;Mark the top three;Note which you could save for
Browse a recipe book|15|1|e|fr|BTQR|A cookbook or saved recipes|Find something you would like to make.|Flip through slowly;Bookmark two recipes;Check which ingredients you have
Watch the clouds|10|1|e|r|TSRB|A window or a safe spot outside|Do nothing on purpose.|Sit or lie comfortably;Watch shapes move;Leave your phone face down
#Creativity
Sketch a room layout|20|2|i|cp|BCQ|Paper and pencil|Plan how a room could work better.|Draw the walls, door and window;Add the big furniture;Try one new arrangement
Simple drawing challenge|10|2|e|cf|BCX|Paper and pencil|Draw everyday objects against the clock.|Choose three objects;Give each three minutes;Circle the one you like best
Write a short journal entry|10|2|e|rc|SRCT|Notebook|Put today into words.|Write what happened;Write how it felt;End with one thing for tomorrow
Write a six-line story|15|2|e|cf|BCQ|Paper|A whole story in a tiny space.|Pick a character and a problem;Write six lines;Change one word to make it sharper
#Organization
Plan a future project|20|2|e|pc|CMQ|Paper|Turn an idea into first steps.|Describe the finished result;List what you need;Choose the first small step
Organize one large area|90|4|i|p|MX|Bags or boxes|A bigger clear-out with a visible result.|Choose one area only;Work in thirty-minute rounds;Take donations out of the room
#Learning
Read about an interesting topic|15|2|e|e|QB|A book or one good article|Follow your curiosity on purpose.|Choose the question first;Read one source fully;Tell someone one fact
Map your country from memory|15|2|e|ef|QXB|Paper|See how much you know.|Draw the outline;Add cities and rivers;Check against a map
#School
Work on homework|45|3|e|p|MS|Your assignment|Move one assignment forward.|Choose the one due first;Put your phone in another room;Finish one section before a break
#Health & fitness
Practice gymnastics basics|30|3|e|fp|MX|A mat and clear space|Work on flexibility, balance and control.|Warm up for five minutes;Practice only skills you already know safely;Cool down and stretch
Gymnastics workout|45|4|i|p|MX|A mat and clear space|A full strength and flexibility session.|Warm up well;Do three rounds of holds, leg raises and bridges;Stretch and drink water
Play tennis|60|4|o|fos|XMB|$Racket, balls and a court|Rally, serve and move.|Warm up your shoulders;Practice forehands and backhands;Play a short set
Play basketball|45|4|o|fos|XMB|$A ball and a hoop|Shoot, dribble and play.|Warm up with layups;Shoot from five spots;Play a short game
Table tennis rally|20|3|i|fs|XBS|$Paddles, ball and a table|Quick reflexes and friendly competition.|Find a partner;Rally to warm up;Play first to eleven
Throw and catch skills|15|3|o|fs|XB|A ball|Simple and surprisingly fun.|Stand close and start easy;Step back after ten catches;Count your longest run
Football juggling practice|20|3|o|f|XMB|A football|Improve your touch.|Start with drop and catch;Count touches;Try to beat your record
#Outdoors
Photography walk|30|3|o|co|CBQR|Camera or phone|Walk with a theme and notice more.|Pick a theme such as doors or shadows;Walk a safe route;Keep your best five
Picnic breakfast outdoors|30|2|o|rfo|RBS|$Simple food|Change where you eat.|Pack something easy;Find a calm spot;Take your litter home
#Cooking & baking
Try a new recipe|45|3|i|cp|CMQB|$Recipe ingredients|Make something you have never made.|Read the whole recipe first;Lay out ingredients;Cook, taste and note changes
Decorate a plate of fruit|10|2|i|cf|CB|$Fruit|Make a snack look good.|Wash the fruit;Cut safely;Arrange a pattern and share it
#Games & challenges
Solve a crossword or number puzzle|20|1|e|ef|BTQR|A puzzle book or printed puzzle|Quiet brain work.|Choose a level that fits;Fill the easy ones first;Come back to the hard ones
Jigsaw progress|30|2|i|fr|BTRS|A jigsaw puzzle|Slow, satisfying progress.|Sort the edges;Build the frame;Work on one color area
Learn a paper folding model|20|2|i|cf|BCQ|Square paper|Fold something from one sheet.|Choose a simple box or boat;Follow each fold carefully;Make a second one from memory
#Skills for life
Learn to sew a pocket|40|2|i|pc|CM|Fabric, needle and thread|A practical sewing skill.|Cut two pieces;Pin them;Stitch three sides and turn it out
Practice making a phone call politely|10|2|e|p|MS|Paper for notes|Get comfortable calling about appointments.|Write what you need to ask;Practice aloud;Make the real call if you are ready
#Health & fitness
Cartwheel practice|15|3|e|fp|XMB|Clear space and a mat|Work on a clean, straight cartwheel.|Warm up wrists and shoulders;Practice along a line;Film one and compare
Handstand against a wall|10|3|i|p|XM|A clear wall and a mat|Only if you already know how to come down safely.|Warm up your wrists;Kick up gently and hold;Rest between tries
Bridge and back flexibility|15|2|i|p|MR|A mat|Gentle steps toward a deeper bridge.|Warm up your back and shoulders;Hold a low bridge;Stop if anything hurts
Splits stretching routine|20|2|i|pr|MR|A mat|Slow, patient flexibility work.|Warm up first;Hold each stretch without bouncing;Finish with slow breathing
Balance beam on a floor line|15|2|e|fp|XMB|Tape or a line on the floor|Practice walks, turns and poses.|Make a straight line;Walk forward and back;Add a half turn
Make your own floor routine|30|3|e|cp|CXB||Link moves you already do safely.|Pick five moves;Join them smoothly;Perform it for family
Basketball free throws|20|3|o|fs|XMB|$A ball and a hoop|Count how many you can make.|Shoot ten;Fix one thing about your form;Shoot ten more
Tennis wall practice|20|3|o|fp|XMB|$Racket, ball and a wall|Rally on your own.|Warm up your arm;Forehands first;Count your longest rally
Hula hoop challenge|10|2|e|f|XB|A hoop|Fun movement in a few minutes.|Start slowly;Time your longest spin;Try the other direction
Obstacle course at home|25|4|e|cf|XBC|Cushions and tape|Design it, then race yourself.|Lay out safe stations;Time one run;Try to beat it
Skipping tricks|15|4|o|fp|XB|A jump rope|Learn one new footwork trick.|Warm up with plain skipping;Practice one trick;String five in a row
#Arts & crafts
Draw a room you would love|30|2|i|c|CRQ|Paper and pencils|Design the space of your dreams.|Sketch the outline;Add furniture;Color your favorite corner
Make a vision board|30|2|i|cr|CMRQ|Paper and old magazines|Collect the things you are working toward.|Choose three goals;Add words and drawings;Put it where you will see it
Design a sticker sheet|25|2|i|c|CB|Paper and markers|Small drawings you will enjoy making.|Pick a theme;Draw eight tiny designs;Outline and color them
Decorate a journal page|20|1|i|cr|CRQ|Notebook and pens|Make one page you love to look at.|Choose colors;Add a title;Write three lines inside
Paint a small canvas|45|2|i|c|CR|$Paint and a canvas|One small picture, start to finish.|Sketch lightly;Paint the background;Add details last
Make a gift for someone|40|2|i|cs|CSM|Craft supplies you have|Something made by hand.|Think about what they like;Make it;Add a kind note
Origami bouquet|30|2|i|cf|CBR|Colored paper|Fold flowers that never wilt.|Learn one flower;Make five;Tie them together
#Creativity
Plan a themed day|20|1|i|c|CBQ|Paper|Invent a fun day to try later.|Choose a theme;List food, activities and outfit;Pick a date
Write a letter to future you|20|1|i|cr|RQMS|Paper|Say what you hope for.|Write about today;Add three hopes;Seal it and set a date
Design your dream planner|30|2|i|cp|CMQ|Paper and ruler|A page layout that suits you.|Decide what you track;Draw the boxes;Use it tomorrow
Outfit ideas from your wardrobe|25|2|i|cf|CB|Your clothes|New combinations without buying anything.|Pick one item;Style it three ways;Photograph your favorite
#Cooking & baking
Make pancakes from scratch|30|2|i|pf|CBS|$Flour, egg and milk|A warm, simple treat.|Ask before using the stove;Mix the batter;Cook and add fruit
Decorate cupcakes|35|2|i|cf|CB|$Cupcakes and icing|Practice swirls and patterns.|Let them cool;Try three designs;Share them
Make a fruit and yogurt parfait|10|1|i|fp|BRS|$Fruit and yogurt|Layered and quick.|Wash and cut fruit;Layer it in a glass;Add something crunchy
#Outdoors
Nature collection walk|25|2|o|fr|BRCQ|A small bag|Notice leaves, stones and shapes.|Walk a safe route;Collect only fallen things;Arrange them at home
Fly a kite|40|3|o|fs|XBR|$A kite and an open space|Best on a windy day.|Find open space away from wires;Launch with a helper;Reel in slowly
Outdoor reading spot|30|1|o|r|RTQ|A book|Read somewhere with fresh air.|Choose a comfortable place;Put your phone away;Read one chapter
#Skills for life
French braid practice|20|1|i|pf|CBMR|A brush and hair ties|Practice on yourself or a doll.|Brush out knots;Start with three small sections;Add hair a little at a time
Nail care at home|20|1|i|r|RB|A nail file|Neat, simple self-care.|Clean and file;Moisturize hands;Tidy your tools
Plan and cook one family dinner|60|3|i|cs|MSC|$Ingredients|Take charge of a meal with an adult nearby.|Choose a recipe;Check what you have;Cook and serve
Learn to tie a neat bow and wrap a gift|15|1|i|p|CMS|Paper and ribbon|Make any present look special.|Measure the paper;Fold the corners sharply;Tie the ribbon
#Games & challenges
Make a quiz for your family|25|2|e|cs|CSBQ|Paper|Write questions, then host it.|Write ten questions;Include easy ones;Keep score
Card tower challenge|15|1|i|f|BTQ|A deck of cards|Steady hands needed.|Find a flat table;Build two levels;Try for three
Sixty-second challenges|15|2|e|fs|BXS|Household items|Quick games to play with someone.|Pick three safe challenges;Time each one;Keep score
#Relaxation
Make a cozy corner|20|2|i|cr|RCTS|Cushions and a blanket|A calm place that is yours.|Clear a small space;Add soft things;Sit there for five minutes
Slow evening routine|20|1|i|r|RTS||Wind down without a screen.|Wash up;Lay out tomorrow's clothes;Read or make dua
#Social
Teach a family member a game|25|2|e|sf|SBX||Share something you enjoy.|Choose a game;Explain the rules;Play two rounds
Make a family recipe card|20|1|i|sc|SCQ|Paper and pen|Keep a favorite dish written down.|Ask how it is made;Write the steps;Decorate the card
#Learning
Learn twenty words of Arabic|20|2|e|e|MQ|Paper or flashcards|Useful words you will meet in the Quran.|Choose twenty words;Say each aloud;Test yourself tonight
Learn how to take better notes|20|2|i|ep|MQT|Notebook|Try the two-column method.|Draw a margin;Write notes then key questions;Cover and recall
`;
