import { code } from '@/lib/strings';

/**
 * Word lists for finding names and places. They hold common given names and surnames of several
 * origins, not every one: a list can only ever catch what is on it, which is why callers are also
 * given `leftovers` for a person to look through.
 */
const list = (words: string): ReadonlySet<string> => new Set(words.trim().split(/\s+/));

/** Given names that are hardly ever anything else at the start of a capitalised word. */
export const GIVEN = list(code`
aaliyah aaron abdul abdullah abigail abraham adam adele adrian adriana adrienne agnes ahmed aidan aiden aisha akira
alan alana albert alberto alejandra alejandro alex alexa alexander alexandra alexis alfred alfredo ali alice alicia
alina alisha alison allan allen allison alma alvin alyssa amanda amelia amina amir amit amy ana anastasia andre andrea
andreas andres andrew andy angela angelica angelina angie anita anjali ann anna anne annette annie anthony antoine
antonia antonio anya aria ariana arjun arlene armando arnold arthur arturo ashley ashok audrey aurora ava avery ayesha
barbara barry beatrice beatriz becky belinda ben benjamin bernadette bernard bernice bertha beth bethany betsy betty
beverly bianca billy blake bob bobby bonnie brad bradley brandon brenda brendan brent brett brian brianna bridget
brittany brooke bruce bryan bryce caitlin caleb calvin cameron camila candace carl carla carlos carmen carol caroline
carolyn carrie cassandra catherine cathy cecilia cedric celeste celia cesar chad chandra charlene charles charlie
chelsey chen cheryl chloe chris christina christine christopher christy cindy claire clara clarence claude claudia
clayton clement clifford clifton clinton clyde cody colin colleen connie connor conor consuelo corey corinne cory
courtney craig cristina curtis cynthia daisuke damian damien dan dana daniel daniela danielle danny daphne darlene
darrell darren darryl daryl dave david dean deanna debbie deborah debra deepak deirdre delia denise dennis derek
derrick desiree devin dewayne diana diane diego dimitri dina dmitri dolores dominic dominique don donald donna doreen
doris dorothy doug douglas duane dustin dwayne dwight dylan earl eddie edgar edith edna eduardo edward edwin eileen
elaine eleanor elena eli elias elijah elisa elisabeth elizabeth ella ellen ellie elsa elsie elvira emanuel emil emilia
emilio emily emma enrique eric erica erik erika erin ernest ernesto esmeralda esperanza esteban estelle esther ethan
ethel eugene eugenia eva evan evelyn fabian farah fatima felicia felipe felix fernando fiona flora frances francesca
francesco francine francis francisco frank franklin fred freddie frederick gabriel gabriela gabrielle gail gareth gary
gavin geoffrey george georgina gerald geraldine gerard german gertrude gilbert gina giovanni gladys glenda glenn
gloria gordon greg gregory greta gretchen guadalupe guillermo gustavo gwen gwendolyn hannah hans harold harriet harris
harrison harvey hassan heather hector heidi helen helena henry herbert herman hilda hiroshi holly howard hugh hugo
hussein ian ibrahim ida ignacio igor imani imran ingrid irene irma isaac isabel isabella ismael ivan jack jackie jacob
jacqueline jade jaime jake jamal james jamie jane janet janice janine jared jasmine jason javier jean jeanette
jeanne jeff jeffery jeffrey jenna jennifer jenny jeremiah jeremy jerome jerry jesse jessica jesus jill jim jimmy
joan joann joanna joanne joaquin jodi joe joel joey johanna john johnathan johnny jon jonah jonathan jorge jose joseph
josephine josh joshua josue joyce juan juana juanita judith judy julia julian juliana julie juliet julio julius justin
kaitlyn kara kareem karen karina karl karla kate katherine kathleen kathryn kathy katie katrina kayla keisha keith
kelley kelly kelvin ken kendra kenji kenneth kenny kevin khadija kim kimberly kirsten kofi krista kristen kristin
kristina kumar kurt kwame kyle lakshmi lamar lance larry latasha latoya laura lauren laurence laurie lawrence leah
leila lena leo leon leona leonard leonardo leroy leslie leticia levi liam lila lillian linda lindsay lindsey lisa
lloyd lois lola lorena lorenzo loretta lori lorraine louis louise lucas lucia lucille lucy luis luisa luke luz lydia
lyle lynette lynn mabel mackenzie maggie mahmoud malcolm malik mandy manuel marc marcel marcia marco marcos marcus
margaret margarita maria mariah marian mariana marianne marie marilyn mario marisa marisol marjorie marlene marsha
marta martha martin marvin mary maryam mason mateo mathew matt matthew maureen maurice maxine maya megan mehmet mei
melanie melinda melissa melvin mercedes meredith micah michael micheal michele michelle miguel mike mildred milton
mindy minerva miranda miriam misty mitchell mohamed mohammad mohammed moises molly mona monica monique morgan moses
muhammad myra myrna myrtle nadia nadine nancy naomi natalia natalie natasha nathan nathaniel neha neil nellie nelson
nicholas nicole nikhil nikita nina noah noel noelle nora norma norman nyla octavio olga oliver olivia omar oscar otis
owen pablo paige pam pamela patricia patrick patsy patti paul paula paulette pauline pedro peggy perla pete peter
phil philip phillip phoebe phyllis pierre pooja pradeep preston priscilla priya priyanka rachael rachel rafael rahul
raj rajesh ralph ramon ramona randall randy raquel rashid raul ravi raymond rebecca regina reginald renata rene renee
reynaldo rhonda ricardo richard rick ricky rita robert roberta roberto rochelle roderick rodney rodolfo rodrigo roger
rohan roland rolando roman ron ronald ronda ronnie rosa rosalie rosario rosemary ross roxanne roy ruben rudolph rudy
rufus russell ruth ryan sabrina sadie salma salvador sam samantha samuel sandra sanjay santiago sara sarah saul scott
sean sebastian selena serena sergei sergio seth shane shannon shari sharon shaun shawn sheila shelby sheldon shelly
sheri sherman sherri sherry shirley sidney silvia simon simone sofia sonia sonja sonya sophia sophie spencer stacey
stacy stanley stella stephanie stephen steve steven stewart stuart sunil suresh susan susana susie suzanne sylvia
tabitha takashi tamara tammy tanya tara tariq tasha tatiana ted terence teresa teri terrance terrence terri terry
thelma theodore theresa thomas tiffany tim timothy tina todd tom tomas tommy toni tony tonya tracey traci tracy travis
trevor tricia trisha troy tyler tyrone valeria valerie vanessa vera verna vernon veronica vicente vicki vickie vicky
victoria vijay vikram vincent viola vivian vladimir wallace walter wanda warren wayne wei wendell wendy wesley whitney
wilbur wilfred willard william willie willis wilma winifred xavier xiao yasmin yolanda yosef young-ho yuki yusuf
yvette yvonne zachary zainab zoe
`);

/** Given names that are ordinary words or places as well: taken as names only next to a surname. */
export const GIVEN_OR_WORD = list(code`
amber angel april art ashton august austin autumn bill brooklyn buck carolina carter chance charity charlotte chase
chelsea chip christian clay cliff cole crystal daisy dakota dale dawn destiny drew eden eve faith florence forest gene
georgia ginger glen grace grant guy harmony harry hazel heath heaven hope hunter iris israel ivy jackson jade jan jay
jewel jordan joy june kay kent lane lily logan london lee madison mark max may melody mercy miles milan nick olive
opal paris parker pat patience pearl penny phoenix piper pierce ray reed rex rich river rob robin rose ruby rusty
sandy savannah serenity sierra skip skye sky sky star sterling sue summer sydney taylor trinity trent tucker
tyson victor violet virginia wade ward will willow win
`);

/** Surnames that are hardly ever anything else. */
export const SURNAMES = list(code`
abbott abrams acosta adams agarwal aguilar aguirre ahmad alexander alvarado alvarez anderson andrews armstrong arnold
ayala bailey banerjee barnett barrera bauer becker beltran benitez bennett bhatt blackwell bowman boyd bradford
bradshaw brennan briggs browning bryant burgess burke burnett caldwell calderon callahan camacho campbell campos
cardenas carlson carpenter carr carrillo carroll castaneda castillo castro cervantes chan chang chaudhary chavez cheng
choi christensen chung clark clarke cohen coleman collins contreras cooper cortez cox crawford cruz cummings
cunningham daniels davidson davies davis delacruz deleon delgado desai diaz dixon doe dominguez donovan dougherty
douglas doyle duarte dubois duncan dunn duran edwards elliott ellis erickson escobar espinoza estrada evans ferguson
fernandez figueroa fischer fitzgerald fleming flores fowler franco fraser freeman friedman fuentes fuller gallagher
gallegos garcia gardner garrett garrison garza gibson gill goldberg goldstein gomez gonzales gonzalez goodman gordon
graham gray greene griffin gupta gutierrez guzman hamilton hansen hanson harper harrington harris harrison hawkins
hayes henderson hernandez herrera hoffman holland holmes hopkins horton huang hudson huerta hughes hussain iyer
jacobs jacobson jain jefferson jenkins jensen jimenez johansson johnson johnston jones joshi juarez kaplan kapoor kaur
keller kennedy khan kim klein kowalski kovacs krishnan kumar lambert larsen larson leblanc levine levy lewis lin
lindgren liu lopez lozano lucero lynch macdonald mahoney maldonado mann manning marquez marsh marshall martinez
mccarthy mccoy mcdonald mcgee mckenzie mckinney medina mehta mejia melendez mendez mendoza meyer meyers miller mills
miranda mitchell mohr molina montgomery montoya moore morales moran moreno morris morrison mueller muller munoz murphy
murray myers naidu nakamura navarro nguyen nichols nielsen novak nowak nunez obrien ochoa oconnor odonnell okafor
olsen olson oneal oneill orozco ortega ortiz osborne pacheco padilla palmer papadopoulos park parsons patel patterson
paulson peck pena perez perkins peters petersen peterson petrov pham phillips popov porter powell pruitt quinn ramirez
ramos randolph rao reddy reyes reynolds richards richardson rios rivas rivera robbins roberts robertson robinson
robles rodgers rodriguez roe rogers rojas romero rosales rosario rosenberg rossi rowe rubio ruiz salas salazar
salinas sanchez sanders sandoval santos sato saunders schmidt schneider schroeder schultz schwartz serrano shah
shapiro sharma shelton silva simmons simon simpson singh smith snyder solis soto spencer stephens stevens stevenson
stewart sullivan suzuki tanaka thompson torres tran trujillo turner valdez valencia valenzuela vargas vasquez vaughn
vazquez vega velasquez velazquez villa villanueva villarreal wagner walsh wang washington watkins watson weber
webster weiss whitaker williams williamson willis wilson wong wu xu yamamoto yang yilmaz yoder zamora zhang zhao
zimmerman zuniga
`);

/** Surnames that are ordinary words: only taken as names after a given name. */
export const SURNAME_OR_WORD = list(code`
baker banks barber bell berry best bird bishop black blue bond brooks brown burns bush butler chambers church cook
cross curry day dean dyer farmer field fields fisher ford forest foster fox francis french frost glass gold good
grant green hall hart hill hood house howard hunt hunter james john jordan joseph joyce king knight lane law lee
little long love mason may moss nash neal noble page parks paul payne pearson perry pierce poole pope potter powers
price ray reed reese rice rich rivers rose ross rush russell sharp shepherd short singer snow stone strong swan taylor
terry thomas todd tyler underwood vance walker wall wallace walters walton ward warner warren waters weaver webb
welch wells west wheeler white wise wolf wood woods wright yates york young
`);

/**
 * Capitalised words that are not part of a name: sentence openers, form labels, titles of
 * sections, months and days, and the clinical words that notes capitalise.
 */
export const NOT_NAMES = list(code`
a about above abdomen abdominal account acct active activity acute additional address admission admit admitted adult
advised after afternoon age aged agreement alert all allergies allergy also although am amount an and another any
apartment appears application appointment april are area around as assessed assessment at attachment attending attn
august back balance because bed been before began being below best between bilateral billing birth blood both box bp
brief but by call called can cancer cardiac cardiology care case cc cell center certificate change chart check chest
chief child chronic city claim client clinic clinical code comments company complains complaint complete condition
confidential confirmed consult contact continue continued copy could county court critical current currently customer
daily data date dated day days dear december deceased denied denies department description details diabetes diagnosed
diagnosis did died diet discharge discharged discussed disease dob doctor document does dose dr drug due during each
ear ed email emergency employee employer encounter er error evaluation evening ever every exam examination except exp
eye face facility false family father fax february female few file final findings first floor follow following followup
for form found friday from full further gender general get given go good got group had has have he head health heart
hello her here hers hey hi him hip his history home hospital hour hours how however i icu id if image imaging impression
in inc include includes indication info information initial injury inpatient insurance internal international into
invoice is issue issued it item its january july june just kidney know lab labs last lateral left let letter level
license like liver llc location log lower ltd lung male management manager march marital mbi md me medicaid medical
medicare medication medications member mental message mg middle minor miss monday month months more morning most mother
mr mri mrn mrs ms my name nausea neck need needs neuro never new next night nkda no none nor normal not note notes
nothing notice november now number nurse objective occupation october of office ok old on once one only onset or order
orders other our out outpatient over oxygen pain past patient patients pending per personal phone physical physician
place plan please pm po policy positive possible post presented presents prescription present previous primary prior
private procedure progress provider psychiatric pt pulse question race radiology rate re reason received recent
recently record records recommend ref refer reference referral referred refill refund regards regarding registration
regular related relationship relevant remarks removed renal reply report reported reports request requested resident
respiratory response result results return returned review reviewed right risk rn room routine rx same saturday saw
scan schedule scheduled section see seen self sent september service services severe sex she should sick side signature
signed since sincerely site skin small so social some son spine ssn stable staff start started state status still
stop street subject subjective subscriber such sunday surgery surgical symptoms take taking team telephone temp test
tests thank thanks that the their them then there therapy these they this those though three through thursday time to
today told tomorrow total transfer treatment tuesday two type ultrasound under unit united unknown until up upon upper
urgent urine us use user usually value very via visit vital vitals was we wednesday week weeks weight well went were
what when where which while who whose why wife will with within without work would x-ray year years yes yesterday yet
you your zip
african american arab asian black british canadian catholic caucasian chinese christian cuban dutch english filipino
french german greek haitian hispanic indian irish italian japanese jewish korean latina latino mexican muslim polish
portuguese russian spanish vietnamese white
`);

/** After one of these words a name is the name of a condition, a sign or a device. */
export const EPONYM_NEXT =
  /^(?:['’]s)?[ -](?:agar|angle|block|bodies|body|catheter|cell|chorea|classification|criteria|cyst|disease|disorder|duct|fever|fracture|index|law|line|lymphoma|maneuver|method|node|palsy|phenomenon|position|procedure|pouch|reflex|ring|rule|sarcoma|scale|score|sign|solution|stain|syndrome|test|thyroiditis|tube|tumou?r|ulcer)\b/i;

const entries = (text: string): string[] => text.trim().split(/\s*\|\s*/);

export const US_STATES: Readonly<Record<string, string>> = Object.fromEntries(
  entries(code`
AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|
DE Delaware|DC District of Columbia|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|
IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|
MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|
NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|
OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|PR Puerto Rico|RI Rhode Island|SC South Carolina|
SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|
WV West Virginia|WI Wisconsin|WY Wyoming
`).map((entry) => [entry.slice(0, 2), entry.slice(3)]),
);

/** Large or often named cities whose name on its own is rarely anything else. */
export const CITIES: readonly string[] = entries(code`
Albuquerque|Anaheim|Anchorage|Atlanta|Bakersfield|Baltimore|Baton Rouge|Birmingham|Boise|Boston|
Bronx|Brooklyn|Charlotte|Chattanooga|Chicago|Cincinnati|Cleveland|Colorado Springs|Columbus|
Corpus Christi|Dallas|Denver|Des Moines|Detroit|El Paso|Fort Worth|Fresno|Greensboro|Honolulu|
Houston|Indianapolis|Jacksonville|Jersey City|Kansas City|Knoxville|Las Vegas|Little Rock|
Long Beach|Los Angeles|Louisville|Lubbock|Manhattan|Memphis|Miami|Milwaukee|Minneapolis|
Nashville|New Orleans|New York City|Newark|Oakland|Oklahoma City|Omaha|Orlando|Philadelphia|
Pittsburgh|Plano|Raleigh|Reno|Riverside|Sacramento|Salt Lake City|San Antonio|San Bernardino|
San Diego|San Francisco|San Jose|Santa Ana|Santa Barbara|Santa Cruz|Santa Monica|Scottsdale|
Seattle|Shreveport|Spokane|St. Louis|St. Paul|Staten Island|Stockton|Tacoma|Tallahassee|Tampa|
Toledo|Tucson|Tulsa|Virginia Beach|Wichita|Worcester
`);
