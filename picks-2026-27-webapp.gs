const GAME_COUNT = 44;
const RESPONSE_SPREADSHEET_ID = "PASTE_RESPONSE_SPREADSHEET_ID_HERE";
const RESPONSE_SPREADSHEET_NAME = "Bowl Picks 2026–27 Responses";
const RESPONSE_SHEET_NAME = "Responses";
const PARTICIPANTS = [
  "Alice", "Asher", "Caleb", "David", "Ellen", "Jacqui", "Kelly", "Kyle",
  "Preston", "Rhys", "Rod", "Rudy", "Ryan", "Scot", "Shaye", "Zack", "Zale"
];
const GAMES = [
  { number: 1, bowl: "Salute to Veterans", location: "Montgomery, AL", teams: ["Tulsa Golden Hurricane", "Kennesaw State Owls"] },
  { number: 2, bowl: "Frisco Classic", location: "Frisco, TX", teams: ["Buffalo Bulls", "North Texas Mean Green"] },
  { number: 3, bowl: "San Juan", location: "San Juan, PR", teams: ["Fresno State Bulldogs", "South Alabama Jaguars"] },
  { number: 4, bowl: "Boca Raton", location: "Boca Raton, FL", teams: ["Florida Atlantic Owls", "Connecticut Huskies"] },
  { number: 5, bowl: "Gasparilla", location: "Tampa, FL", teams: ["Alabama Crimson Tide", "Cincinnati Bearcats"] },
  { number: 6, bowl: "CFP 1st Round", location: "Provo, UT", teams: ["Indiana Hoosiers", "Brigham Young Cougars"] },
  { number: 7, bowl: "CFP 1st Round", location: "Knoxville, TN", teams: ["Iowa Hawkeyes", "Tennessee Volunteers"] },
  { number: 8, bowl: "CFP 1st Round", location: "Austin, TX", teams: ["Boise State Broncos", "Texas Longhorns"] },
  { number: 9, bowl: "CFP 1st Round", location: "Miami Gardens, FL", teams: ["Texas Tech Red Raiders", "Miami (FL) Hurricanes"] },
  { number: 10, bowl: "Myrtle Beach", location: "Conway, SC", teams: ["Appalachian State Mountaineers", "Middle Tennessee Blue Raiders"] },
  { number: 11, bowl: "Potato", location: "Boise, ID", teams: ["Western Michigan Broncos", "Texas State Bobcats"] },
  { number: 12, bowl: "Puerto Rico", location: "Bayamón, PR", teams: ["Miami (OH) Redhawks", "Delaware Blue Hens"] },
  { number: 13, bowl: "Cure", location: "Orlando, FL", teams: ["Toledo Rockets", "Georgia Southern Eagles"] },
  { number: 14, bowl: "Independence", location: "Shreveport, LA", teams: ["Washington Huskies", "Arizona State Sun Devils"] },
  { number: 15, bowl: "New Orleans", location: "New Orleans, LA", teams: ["Jacksonville State Gamecocks", "Louisiana Rajin' Cajuns"] },
  { number: 16, bowl: "Armed Forces", location: "Fort Worth, TX", teams: ["Texas San Antonio Roadrunners", "Air Force Falcons"] },
  { number: 17, bowl: "Poinsettia", location: "San Diego, CA", teams: ["Stanford Cardinal", "Oregon State Beavers"] },
  { number: 18, bowl: "Frisco", location: "Frisco, TX", teams: ["New Mexico Lobos", "Liberty Flames"] },
  { number: 19, bowl: "New Mexico", location: "Albuquerque, NM", teams: ["Wyoming Cowboys", "Tulane Green Wave"] },
  { number: 20, bowl: "Hawai'i", location: "Honolulu, HI", teams: ["Nevada Las Vegas Rebels", "San Diego State Aztecs"] },
  { number: 21, bowl: "Pinstripe", location: "Bronx, NY", teams: ["Northwestern Wildcats", "Virginia Cavaliers"] },
  { number: 22, bowl: "Fenway", location: "Boston, MA", teams: ["James Madison Dukes", "Pittsburgh Panthers"] },
  { number: 23, bowl: "Mayo", location: "Charlotte, NC", teams: ["Illinois Fighting Illini", "North Carolina Tar Heels"] },
  { number: 24, bowl: "68 Ventures", location: "Mobile, AL", teams: ["Marshall Thundering Herd", "Central Michigan Chippewas"] },
  { number: 25, bowl: "Cactus", location: "Tempe, AZ", teams: ["Minnesota Golden Gophers", "Central Florida Golden Knights"] },
  { number: 26, bowl: "Military", location: "Annapolis, MD", teams: ["Army Black Knights", "Virginia Tech Hokies"] },
  { number: 27, bowl: "Holiday", location: "San Diego, CA", teams: ["Arizona Wildcats", "Duke Blue Devils"] },
  { number: 28, bowl: "Birmingham", location: "Birmingham, AL", teams: ["East Carolina Pirates", "South Carolina Gamecocks"] },
  { number: 29, bowl: "Pop-Tarts", location: "Orlando, FL", teams: ["Oklahoma State Cowboys", "Clemson Tigers"] },
  { number: 30, bowl: "Alamo", location: "San Antonio, TX", teams: ["Houston Cougars", "Oregon Ducks"] },
  { number: 31, bowl: "Gator", location: "Jacksonville, FL", teams: ["Louisville Cardinals", "Auburn Tigers"] },
  { number: 32, bowl: "Music City", location: "Nashville, TN", teams: ["Kentucky Wildcats", "Penn State Nittany Lions"] },
  { number: 33, bowl: "Fiesta", location: "Glendale, AZ", teams: ["Texas Tech/Miami (FL)", "Utah Utes"] },
  { number: 34, bowl: "ReliaQuest", location: "Tampa, FL", teams: ["Nebraska Cornhuskers", "Florida Gators"] },
  { number: 35, bowl: "Sun", location: "El Paso, TX", teams: ["Southern Methodist Mustangs", "UCLA Bruins"] },
  { number: 36, bowl: "Las Vegas", location: "Las Vegas, NV", teams: ["Southern California Trojans", "Mississippi Rebels"] },
  { number: 37, bowl: "Texas", location: "Houston, TX", teams: ["Missouri Tigers", "Baylor Bears"] },
  { number: 38, bowl: "Cotton", location: "Arlington, TX", teams: ["Iowa/Tennessee", "Notre Dame Fighting Irish"] },
  { number: 39, bowl: "Peach", location: "Atlanta, GA", teams: ["Indiana/Brigham Young", "Georgia Bulldogs"] },
  { number: 40, bowl: "Rose", location: "Pasadena, CA", teams: ["Boise State/Texas", "Wake Forest Demon Deacons"] },
  { number: 41, bowl: "Citrus", location: "Orlando, FL", teams: ["Oklahoma Sooners", "Wisconsin Badgers"] },
  { number: 42, bowl: "First Responder", location: "Dallas, TX", teams: ["Louisiana Tech Bulldogs", "Memphis Tigers"] },
  { number: 43, bowl: "Arizona", location: "Tucson, AZ", teams: ["North Dakota State Bison", "Ohio Bobcats"] },
  { number: 44, bowl: "Liberty", location: "Memphis, TN", teams: ["Louisiana State Tigers", "Iowa State Cyclones"] }
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Bowl Picks 2026–27")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getPicksFormData() {
  return { participants: PARTICIPANTS, games: GAMES };
}

function setupResponseSheet() {
  const spreadsheet = getResponseSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(RESPONSE_SHEET_NAME);
  }
  const headers = [
    "Submission ID", "Submitted At", "Participant", "Game", "Bowl", "Location",
    "Matchup", "Team Pick", "Points"
  ];
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight("bold")
      .setBackground("#101a2d")
      .setFontColor("#ffffff");
  } else {
    const existingHeaders = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    if (headers.some((header, index) => existingHeaders[index] !== header)) {
      throw new Error("The Responses tab contains unexpected data; it was not changed.");
    }
  }
  spreadsheet.setSpreadsheetTimeZone(Session.getScriptTimeZone());
  Logger.log(`Response spreadsheet: ${spreadsheet.getUrl()}`);
}

function submitPicks(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("The submitted picks were not in the expected format.");
  }
  if (!PARTICIPANTS.includes(payload.participant)) {
    throw new Error("Choose your name from the participant list.");
  }
  if (!Array.isArray(payload.picks) || payload.picks.length !== GAME_COUNT) {
    throw new Error(`Submit exactly ${GAME_COUNT} game picks.`);
  }

  const picks = payload.picks.map((entry, index) => {
    const game = GAMES[index];
    if (!entry || entry.gameNumber !== game.number) {
      throw new Error(`The submitted game order is invalid at game ${game.number}.`);
    }
    if (!game.teams.includes(entry.team)) {
      throw new Error(`Choose one of the listed teams for game ${game.number}.`);
    }
    if (!Number.isInteger(entry.points) || entry.points < 1 || entry.points > GAME_COUNT) {
      throw new Error(`Choose a whole number from 1 to ${GAME_COUNT} for game ${game.number}.`);
    }
    return { team: entry.team, points: entry.points };
  });

  if (new Set(picks.map(pick => pick.points)).size !== GAME_COUNT) {
    throw new Error(`Use each points value from 1 to ${GAME_COUNT} exactly once.`);
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error("Another submission is being saved. Please try again in a moment.");
  }

  try {
    const sheet = getResponseSheet_();
    const submissionId = Utilities.getUuid();
    const submittedAt = new Date();
    const rows = picks.map((pick, index) => {
      const game = GAMES[index];
      return [
        submissionId,
        submittedAt,
        payload.participant,
        game.number,
        game.bowl,
        game.location,
        game.teams.join(" vs "),
        pick.team,
        pick.points
      ];
    });
    const firstRow = sheet.getLastRow() + 1;
    sheet.getRange(firstRow, 1, rows.length, rows[0].length).setValues(rows);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  return { message: "Your picks have been saved. The public standings are updated separately." };
}

function getResponseSpreadsheet_() {
  if (RESPONSE_SPREADSHEET_ID === "PASTE_RESPONSE_SPREADSHEET_ID_HERE") {
    throw new Error("Set RESPONSE_SPREADSHEET_ID to the ID of the dedicated response spreadsheet.");
  }

  const spreadsheet = SpreadsheetApp.openById(RESPONSE_SPREADSHEET_ID);
  if (spreadsheet.getName() !== RESPONSE_SPREADSHEET_NAME) {
    throw new Error(`The configured spreadsheet must be named "${RESPONSE_SPREADSHEET_NAME}".`);
  }

  return spreadsheet;
}

function getResponseSheet_() {
  const sheet = getResponseSpreadsheet_().getSheetByName(RESPONSE_SHEET_NAME);
  if (!sheet || sheet.getLastRow() === 0) {
    throw new Error("The response sheet is not set up yet. Contact the pool organizer.");
  }
  return sheet;
}
