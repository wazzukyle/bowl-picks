const GAME_COUNT = 44;
const PARTICIPANTS = [
  "Alice", "Asher", "Caleb", "David", "Ellen", "Jacqui", "Kelly", "Kyle",
  "Preston", "Rhys", "Rod", "Rudy", "Ryan", "Scot", "Shaye", "Zack", "Zale"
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

function create2026_27PicksForm() {
  if (GAMES.length !== GAME_COUNT || PARTICIPANTS.length === 0) {
    throw new Error("The participant and game lists are incomplete.");
  }
  const games = GAMES.map(([number, bowl, firstTeam, secondTeam], index) => {
    if (number !== index + 1 || !firstTeam || !secondTeam) {
      throw new Error(`Game ${index + 1} is missing a sequential number or two teams.`);
    }
    return { number, bowl, firstTeam, secondTeam };
  });
  const wagers = Array.from({ length: GAME_COUNT }, (_, index) => String(index + 1));

  const form = FormApp.create("Bowl Picks 2026–27", true);
  form.setDescription(
    "Choose one team for each matchup, then assign wager values from 1 to 44. " +
    "Please use each wager value exactly once; the dropdowns do not check for duplicate wagers, so review your picks before submitting. " +
    "Please submit one response and use its edit link if you need to make changes."
  );
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);
  form.setPublishingSummary(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    "Your picks have been submitted. Save the response edit link if you need to make changes; " +
    "please edit your response rather than submitting another one."
  );

  form.addListItem()
    .setTitle("Participant")
    .setHelpText("Select your name.")
    .setChoiceValues(PARTICIPANTS)
    .setRequired(true);

  form.addPageBreakItem()
    .setTitle("Team picks")
    .setHelpText("Choose one team from the dropdown for each matchup.");
  games.forEach(({ number, bowl, firstTeam, secondTeam }) => {
    form.addListItem()
      .setTitle(`${number}. ${bowl}`)
      .setHelpText("Choose the team you think will win.")
      .setChoiceValues([firstTeam, secondTeam])
      .setRequired(true);
  });

  form.addPageBreakItem()
    .setTitle("Wagers")
    .setHelpText("Assign a value from 1 to 44 to each matchup. Use each value once; duplicates are not checked automatically.");
  games.forEach(({ number, bowl, firstTeam, secondTeam }) => {
    form.addListItem()
      .setTitle(`${number}. ${bowl}`)
      .setHelpText(`${firstTeam} vs ${secondTeam}`)
      .setChoiceValues(wagers)
      .setRequired(true);
  });

  form.setAcceptingResponses(true);
  Logger.log(`Respondent URL: ${form.getPublishedUrl()}`);
  Logger.log(`Form editor URL: ${form.getEditUrl()}`);
}
