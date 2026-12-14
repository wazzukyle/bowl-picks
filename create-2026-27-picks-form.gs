const GAME_COUNT = 44;
const PARTICIPANTS = [
  "Alice", "Asher", "Caleb", "David", "Ellen", "Jacqui", "Kelly", "Kyle",
  "Preston", "Rhys", "Rod", "Rudy", "Ryan", "Scot", "Shaye", "Zack", "Zale"
];
const LOCATIONS = [
  "Montgomery, AL", "Frisco, TX", "San Juan, PR", "Boca Raton, FL", "Tampa, FL",
  "Provo, UT", "Knoxville, TN", "Austin, TX", "Miami Gardens, FL", "Conway, SC",
  "Boise, ID", "Bayamón, PR", "Orlando, FL", "Shreveport, LA", "New Orleans, LA",
  "Fort Worth, TX", "San Diego, CA", "Frisco, TX", "Albuquerque, NM", "Honolulu, HI",
  "Bronx, NY", "Boston, MA", "Charlotte, NC", "Mobile, AL", "Tempe, AZ",
  "Annapolis, MD", "San Diego, CA", "Birmingham, AL", "Orlando, FL", "San Antonio, TX",
  "Jacksonville, FL", "Nashville, TN", "Glendale, AZ", "Tampa, FL", "El Paso, TX",
  "Las Vegas, NV", "Houston, TX", "Arlington, TX", "Atlanta, GA", "Pasadena, CA",
  "Orlando, FL", "Dallas, TX", "Tucson, AZ", "Memphis, TN"
];
const GAMES = [
  [1, "Salute to Veterans", "Tulsa Golden Hurricane", "Kennesaw State Owls"],
  [2, "Frisco Classic", "Buffalo Bulls", "North Texas Mean Green"],
  [3, "San Juan", "Fresno State Bulldogs", "South Alabama Jaguars"],
  [4, "Boca Raton", "Florida Atlantic Owls", "Connecticut Huskies"],
  [5, "Gasparilla", "Alabama Crimson Tide", "Cincinnati Bearcats"],
  [6, "CFP 1st Round", "Indiana Hoosiers", "Brigham Young Cougars"],
  [7, "CFP 1st Round", "Iowa Hawkeyes", "Tennessee Volunteers"],
  [8, "CFP 1st Round", "Boise State Broncos", "Texas Longhorns"],
  [9, "CFP 1st Round", "Texas Tech Red Raiders", "Miami (FL) Hurricanes"],
  [10, "Myrtle Beach", "Appalachian State Mountaineers", "Middle Tennessee Blue Raiders"],
  [11, "Potato", "Western Michigan Broncos", "Texas State Bobcats"],
  [12, "Puerto Rico", "Miami (OH) Redhawks", "Delaware Blue Hens"],
  [13, "Cure", "Toledo Rockets", "Georgia Southern Eagles"],
  [14, "Independence", "Washington Huskies", "Arizona State Sun Devils"],
  [15, "New Orleans", "Jacksonville State Gamecocks", "Louisiana Rajin' Cajuns"],
  [16, "Armed Forces", "Texas San Antonio Roadrunners", "Air Force Falcons"],
  [17, "Poinsettia", "Stanford Cardinal", "Oregon State Beavers"],
  [18, "Frisco", "New Mexico Lobos", "Liberty Flames"],
  [19, "New Mexico", "Wyoming Cowboys", "Tulane Green Wave"],
  [20, "Hawai'i", "Nevada Las Vegas Rebels", "San Diego State Aztecs"],
  [21, "Pinstripe", "Northwestern Wildcats", "Virginia Cavaliers"],
  [22, "Fenway", "James Madison Dukes", "Pittsburgh Panthers"],
  [23, "Mayo", "Illinois Fighting Illini", "North Carolina Tar Heels"],
  [24, "68 Ventures", "Marshall Thundering Herd", "Central Michigan Chippewas"],
  [25, "Cactus", "Minnesota Golden Gophers", "Central Florida Golden Knights"],
  [26, "Military", "Army Black Knights", "Virginia Tech Hokies"],
  [27, "Holiday", "Arizona Wildcats", "Duke Blue Devils"],
  [28, "Birmingham", "East Carolina Pirates", "South Carolina Gamecocks"],
  [29, "Pop-Tarts", "Oklahoma State Cowboys", "Clemson Tigers"],
  [30, "Alamo", "Houston Cougars", "Oregon Ducks"],
  [31, "Gator", "Louisville Cardinals", "Auburn Tigers"],
  [32, "Music City", "Kentucky Wildcats", "Penn State Nittany Lions"],
  [33, "Fiesta", "Texas Tech/Miami (FL)", "Utah Utes"],
  [34, "ReliaQuest", "Nebraska Cornhuskers", "Florida Gators"],
  [35, "Sun", "Southern Methodist Mustangs", "UCLA Bruins"],
  [36, "Las Vegas", "Southern California Trojans", "Mississippi Rebels"],
  [37, "Texas", "Missouri Tigers", "Baylor Bears"],
  [38, "Cotton", "Iowa/Tennessee", "Notre Dame Fighting Irish"],
  [39, "Peach", "Indiana/Brigham Young", "Georgia Bulldogs"],
  [40, "Rose", "Boise State/Texas", "Wake Forest Demon Deacons"],
  [41, "Citrus", "Oklahoma Sooners", "Wisconsin Badgers"],
  [42, "First Responder", "Louisiana Tech Bulldogs", "Memphis Tigers"],
  [43, "Arizona", "North Dakota State Bison", "Ohio Bobcats"],
  [44, "Liberty", "Louisiana State Tigers", "Iowa State Cyclones"]
];
const FORM_ID_TO_UPDATE = "REPLACE_WITH_FORM_ID_FROM_EDITOR_URL";

function create2026_27PicksForm() {
  const games = get2026_27Games();
  const wagers = getWagers();

  const form = FormApp.create("Bowl Picks 2026–27", true);
  form.setDescription(
    "For each matchup, choose a team and assign a wager value from 1 to 44. " +
    "Please use each wager value exactly once; the dropdowns do not check for duplicate wagers, so review your picks before submitting. " +
    "Please submit one response and use its edit link if you need to make changes."
  );
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);
  form.setPublishingSummary(false);
  form.setProgressBar(true);
  form.setShuffleQuestions(false);
  form.setConfirmationMessage(
    "Your picks have been submitted. Save the response edit link if you need to make changes; " +
    "please edit your response rather than submitting another one."
  );

  form.addListItem()
    .setTitle("Participant")
    .setHelpText("Select your name.")
    .setChoiceValues(PARTICIPANTS)
    .setRequired(true);

  for (let start = 0; start < games.length; start += 11) {
    const sectionGames = games.slice(start, start + 11);
    addGameSection(form, sectionGames, wagers);
  }

  form.setAcceptingResponses(true);
  Logger.log(`Respondent URL: ${form.getPublishedUrl()}`);
  Logger.log(`Form editor URL: ${form.getEditUrl()}`);
}

function update2026_27PicksFormInPlace() {
  if (FORM_ID_TO_UPDATE === "REPLACE_WITH_FORM_ID_FROM_EDITOR_URL") {
    throw new Error("Set FORM_ID_TO_UPDATE to the ID from the existing form's editor URL.");
  }
  const games = get2026_27Games();
  const wagers = getWagers();
  const form = FormApp.openById(FORM_ID_TO_UPDATE);
  const items = form.getItems();
  const participant = items.find(item =>
    item.getType() === FormApp.ItemType.LIST && item.getTitle() === "Participant"
  );
  const teamSectionIndex = items.findIndex(item =>
    item.getType() === FormApp.ItemType.PAGE_BREAK && item.getTitle() === "Team picks"
  );
  const wagersSectionIndex = items.findIndex(item =>
    item.getType() === FormApp.ItemType.PAGE_BREAK && item.getTitle() === "Wagers"
  );

  if (!participant || teamSectionIndex < 0 || wagersSectionIndex <= teamSectionIndex ||
      items.length !== GAME_COUNT * 2 + 3) {
    throw new Error("The existing form does not match the expected original 2026–27 layout; no changes were made.");
  }

  const teamItems = items.slice(teamSectionIndex + 1, wagersSectionIndex);
  const wagerItems = items.slice(wagersSectionIndex + 1);
  if (teamItems.length !== GAME_COUNT || wagerItems.length !== GAME_COUNT) {
    throw new Error("The existing form must have 44 team questions and 44 wager questions; no changes were made.");
  }

  games.forEach((game, index) => {
    const oldTitle = `${game.number}. ${game.bowl}`;
    const teamItem = teamItems[index];
    const wagerItem = wagerItems[index];
    const teamChoices = teamItem.getType() === FormApp.ItemType.LIST
      ? teamItem.asListItem().getChoices().map(choice => choice.getValue())
      : [];
    const wagerChoices = wagerItem.getType() === FormApp.ItemType.LIST
      ? wagerItem.asListItem().getChoices().map(choice => choice.getValue())
      : [];
    if (teamItem.getTitle() !== oldTitle || wagerItem.getTitle() !== oldTitle ||
        teamChoices.length !== 2 ||
        teamChoices[0] !== game.firstTeam || teamChoices[1] !== game.secondTeam ||
        wagerChoices.length !== wagers.length ||
        wagerChoices.some((value, wagerIndex) => value !== wagers[wagerIndex])) {
      throw new Error(`The existing form's questions for game ${game.number} do not match the expected layout; no changes were made.`);
    }
  });

  const teamSection = items[teamSectionIndex].asPageBreakItem();
  const wagersSection = items[wagersSectionIndex].asPageBreakItem();
  const laterSections = [
    form.addPageBreakItem(),
    form.addPageBreakItem()
  ];
  const sections = [
    { item: teamSection, start: 0, end: 11 },
    { item: wagersSection, start: 11, end: 22 },
    { item: laterSections[0], start: 22, end: 33 },
    { item: laterSections[1], start: 33, end: 44 }
  ];
  const orderedItems = [participant];

  sections.forEach(section => {
    const firstGame = games[section.start].number;
    const lastGame = games[section.end - 1].number;
    section.item
      .setTitle(`Games ${firstGame}–${lastGame}`)
      .setHelpText("For each game, choose a team and assign its wager.");
    orderedItems.push(section.item);
    for (let index = section.start; index < section.end; index += 1) {
      const game = games[index];
      const bowlLabel = `${game.number}. ${game.bowl} — ${game.location}`;
      const teamItem = teamItems[index].asListItem();
      const wagerItem = wagerItems[index].asListItem();
      teamItem
        .setTitle(`${bowlLabel} — Team`)
        .setHelpText("Choose the team you think will win.");
      wagerItem
        .setTitle(`${bowlLabel} — Points`)
        .setHelpText("Choose a value from 1 to 44. Use each value once; duplicates are not checked automatically.");
      orderedItems.push(teamItem, wagerItem);
    }
  });

  orderedItems.forEach((item, index) => form.moveItem(item, index));
  form.setProgressBar(true);
  form.setShuffleQuestions(false);
  Logger.log(`Updated existing form. Respondent URL remains: ${form.getPublishedUrl()}`);
}

function get2026_27Games() {
  if (GAMES.length !== GAME_COUNT || LOCATIONS.length !== GAME_COUNT || PARTICIPANTS.length === 0) {
    throw new Error("The participant, game, or location lists are incomplete.");
  }
  return GAMES.map(([number, bowl, firstTeam, secondTeam], index) => {
    if (number !== index + 1 || !bowl || !LOCATIONS[index] || !firstTeam || !secondTeam) {
      throw new Error(`Game ${index + 1} is missing a sequential number, location, or two teams.`);
    }
    return { number, bowl, location: LOCATIONS[index], firstTeam, secondTeam };
  });
}

function getWagers() {
  return Array.from({ length: GAME_COUNT }, (_, index) => String(index + 1));
}

function addGameSection(form, games, wagers) {
  const firstGame = games[0].number;
  const lastGame = games[games.length - 1].number;
  form.addPageBreakItem()
    .setTitle(`Games ${firstGame}–${lastGame}`)
    .setHelpText("For each game, choose a team and assign its wager.");

  games.forEach(({ number, bowl, location, firstTeam, secondTeam }) => {
    const bowlLabel = `${number}. ${bowl} — ${location}`;
    form.addListItem()
      .setTitle(`${bowlLabel} — Team`)
      .setHelpText("Choose the team you think will win.")
      .setChoiceValues([firstTeam, secondTeam])
      .setRequired(true);
    form.addListItem()
      .setTitle(`${bowlLabel} — Points`)
      .setHelpText("Choose a value from 1 to 44. Use each value once; duplicates are not checked automatically.")
      .setChoiceValues(wagers)
      .setRequired(true);
  });
}
